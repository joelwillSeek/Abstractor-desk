// Lets commands use sudo without a terminal. The administrator password is typed into the app once
// and kept in memory only: never written to disk, never synced, gone when the app quits or locks.
import { execFile } from 'node:child_process'
import { createHelper } from './helper'

/** A wrong password must not be tried over and over. */
const MAX_ANSWERS = 5

/** `sudo` as a word of its own, so `sudoku` does not count. */
const USES_SUDO = /(^|[\s;&|(])sudo\s/

/** A command that is run as it is. */
const unchanged = (command: string) => ({ command, env: {}, done: () => undefined })

/** Turns every `sudo` in the command into one that asks our helper. */
const askingSudo = (command: string, id: string) =>
  `sudo() { command sudo -A -p ${id} "$@"; }\n${command}`

export const createSudo = async () => {
  let password: string | null = null
  // Windows has no sudo of this kind.
  const helper = process.platform === 'win32' ? null : await createHelper()

  /** Tries a password on a command that does nothing. */
  const isCorrect = async (candidate: string) => {
    if (!helper) return false
    let answered = false
    const run = helper.open(() => {
      // Only once: if sudo asks again, the password was wrong.
      if (answered) return ''
      answered = true
      return candidate
    })
    // -k ignores a password sudo still remembers, so this one is really checked.
    const args = ['-k', '-A', '-p', run.id, 'true']
    const options = { env: { ...process.env, ...run.env }, timeout: 20_000 }
    return new Promise<boolean>((resolve) =>
      execFile('sudo', args, options, (error) => resolve(!error))
    ).finally(run.done)
  }

  return {
    has: () => password !== null,
    forget() {
      password = null
    },

    /** False when the password is wrong. */
    async unlock(candidate: string) {
      if (!(await isCorrect(candidate))) return false
      password = candidate
      return true
    },

    /**
     * Gets a command ready to run. `allowed` is false when the user has not confirmed this run,
     * for example when an agent asked for it. `onNeeded` is called when sudo asks for the password
     * and does not get it.
     */
    prepare(command: string, allowed: boolean, onNeeded: () => void) {
      if (!helper || !USES_SUDO.test(command)) return unchanged(command)

      let answers = 0
      let refused = false
      const refuse = () => {
        // sudo asks up to three times: open the dialog only for the first.
        if (!refused) onNeeded()
        refused = true
        return ''
      }
      const run = helper.open(() => {
        if (!allowed || password === null) return refuse()
        if (answers === MAX_ANSWERS) return ''
        answers += 1
        return password
      })

      return { command: askingSudo(command, run.id), env: run.env, done: run.done }
    },

    async stop() {
      password = null
      await helper?.close()
    }
  }
}

export type Sudo = Awaited<ReturnType<typeof createSudo>>
