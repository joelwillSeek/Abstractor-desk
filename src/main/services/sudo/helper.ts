// How sudo reaches the app. sudo cannot call a function: it can only run a program and read what
// that program prints. So we write a small one, which asks the app over a private socket.
import { randomUUID } from 'node:crypto'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/** What to send back to sudo. An empty string means "no password". */
type Answer = () => string

/** The program itself. It runs outside the app, and `prompt` carries the id of the run. */
const script = (socket: string) => `
const net = require('node:net')

const prompt = process.argv[2]
let password = ''

const app = net.connect(${JSON.stringify(socket)}, () => app.write(prompt + '\\n'))
app.on('data', (chunk) => (password += chunk))
app.on('end', () => {
  if (!password) process.exit(1)
  process.stdout.write(password)
})
`

/** sudo needs a file it can execute: this starts the script with the app's own Node. */
const launcher = (scriptPath: string) => `#!/bin/sh
ELECTRON_RUN_AS_NODE=1 exec '${process.execPath}' '${scriptPath}' "$1"
`

export const createHelper = async () => {
  // A new folder only this user can open, so no one else reaches the socket.
  const folder = await mkdtemp(join(tmpdir(), 'abstractor-sudo-'))
  const socket = join(folder, 'socket')
  const scriptPath = join(folder, 'askpass.js')
  const launcherPath = join(folder, 'askpass')
  await writeFile(scriptPath, script(socket), { mode: 0o600 })
  await writeFile(launcherPath, launcher(scriptPath), { mode: 0o700 })

  /** For each run that may ask, how to answer it. */
  const runs = new Map<string, Answer>()

  const answerFor = (prompt: string) => {
    const run = [...runs].find(([id]) => prompt.includes(id))
    if (!run) return ''
    const [, answer] = run
    return answer()
  }

  const server = createServer((connection) => {
    connection.on('error', () => undefined)
    connection.once('data', (data) => connection.end(answerFor(data.toString())))
  })
  await new Promise<void>((resolve) => server.listen(socket, resolve))

  return {
    /**
     * Gets ready for one run. Give sudo the `env` and use `id` as its prompt, then call `done`
     * when the run ends.
     */
    open(answer: Answer) {
      const id = `abstractor-${randomUUID()}`
      runs.set(id, answer)
      return {
        id,
        env: { SUDO_ASKPASS: launcherPath },
        done: () => void runs.delete(id)
      }
    },
    async close() {
      server.close()
      await rm(folder, { recursive: true, force: true })
    }
  }
}
