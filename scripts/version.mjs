// Raises the version in package.json. Run on its own, or by dist.mjs and the Build workflow.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** Patch and minor count up to this, then carry over. Major has no limit. */
const CAP = 12
const FILE = new URL('../package.json', import.meta.url)

export function nextVersion(version) {
  let [major, minor, patch] = version.split('.').map(Number)
  if (![major, minor, patch].every(Number.isInteger)) throw new Error(`Bad version: ${version}`)
  if (patch < CAP) patch += 1
  else if (minor < CAP) [minor, patch] = [minor + 1, 0]
  else [major, minor, patch] = [major + 1, 0, 0]
  return `${major}.${minor}.${patch}`
}

/** The highest of versions like 1.2.3 or v1.2.3. Other names are ignored. */
export function highestVersion(names) {
  const versions = names.map((name) => name.replace(/^v/, '')).filter((v) => /^\d+\.\d+\.\d+$/.test(v))
  return versions.sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1)
}

/** The tags on GitHub: every release has one. */
function releasedTags() {
  try {
    const output = execFileSync('git', ['ls-remote', '--tags', '--refs', 'origin'], {
      encoding: 'utf8',
      timeout: 20_000
    })
    return output.split('\n').flatMap((line) => line.split('refs/tags/')[1] ?? [])
  } catch {
    console.error('Could not ask GitHub for releases. Counting from package.json.')
    return []
  }
}

/** Writes the next version. `undo` puts the old one back, for a build that failed. */
export function bumpVersion() {
  const before = readFileSync(FILE, 'utf8')
  // Count from whichever is ahead, so a released number is never used twice.
  const version = nextVersion(highestVersion([JSON.parse(before).version, ...releasedTags()]))
  writeFileSync(FILE, before.replace(/("version":\s*)"[^"]*"/, `$1"${version}"`))
  return { version, undo: () => writeFileSync(FILE, before) }
}

// Run directly: node scripts/version.mjs
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(bumpVersion().version)
