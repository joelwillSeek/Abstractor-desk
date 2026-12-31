// Packages the app. Asks for the OS and format, or takes them as arguments: pnpm dist linux deb
import { spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { bumpVersion } from './version.mjs'

const TARGETS = {
  linux: { label: 'Linux', formats: ['AppImage', 'deb', 'rpm', 'pacman', 'tar.gz'] },
  win: { label: 'Windows', formats: ['nsis', 'portable', 'zip'] },
  mac: { label: 'macOS', formats: ['dmg', 'zip'] }
}
const HOST = { linux: 'linux', win32: 'win', darwin: 'mac' }[process.platform]

let undoVersion = () => {}

await main()

/** The whole job, step by step. */
async function main() {
  const [os, format] = await chooseTarget(process.argv.slice(2))
  checkTarget(os, format)
  const { version, undo } = bumpVersion()
  undoVersion = undo
  console.log(`\nBuilding version ${version}`)
  pnpm('build')
  pnpm('exec', 'electron-builder', '--publish', 'never', `--${os}`, format)
}

/** Takes the OS and format from the command line, and asks for whatever is missing. */
async function chooseTarget([os, format]) {
  if (os && format) return [os, format]
  if (!process.stdin.isTTY) fail('Usage: pnpm dist <linux|win|mac> <format>')

  const terminal = createInterface({ input: process.stdin, output: process.stdout })
  terminal.on('SIGINT', () => process.exit(130))

  os ??= await ask(terminal, 'Which OS?', availableSystems())
  if (!TARGETS[os]) fail(`Unknown OS: ${os}`)
  format ??= await ask(terminal, `Which ${TARGETS[os].label} format?`, TARGETS[os].formats)

  terminal.close()
  return [os, format]
}

/** macOS installers can only be built on a Mac. This computer's OS is listed first. */
function availableSystems() {
  return Object.keys(TARGETS)
    .filter((os) => os !== 'mac' || HOST === 'mac')
    .sort((a, b) => Number(b === HOST) - Number(a === HOST))
}

/** Lists the choices and accepts a number or a name. Enter picks the first. */
async function ask(terminal, question, choices) {
  console.log(`\n${question}`)
  choices.forEach((choice, index) => console.log(`  ${index + 1}) ${choice}`))
  for (;;) {
    const answer = (await terminal.question('> ')).trim() || '1'
    const choice = choices[Number(answer) - 1] ?? choices.find((item) => item === answer)
    if (choice) return choice
    console.log(`Enter a number from 1 to ${choices.length}.`)
  }
}

function checkTarget(os, format) {
  if (!TARGETS[os]?.formats.includes(format)) fail(`Cannot build "${format}" for "${os}"`)
  if (os === 'mac' && HOST !== 'mac') fail('macOS installers can only be built on a Mac')
  if (os === 'win' && HOST !== 'win') console.log('\nBuilding for Windows here may need Wine.')
}

/** Runs a pnpm command and stops the script if it fails. */
function pnpm(...args) {
  // pnpm is a .cmd file on Windows, which needs a shell. The arguments are already checked.
  const result = spawnSync('pnpm', args, { stdio: 'inherit', shell: process.platform === 'win32' })
  if (result.status !== 0) {
    // A failed build does not use up a version number.
    undoVersion()
    process.exit(result.status ?? 1)
  }
}

function fail(message) {
  console.error(message)
  process.exit(1)
}
