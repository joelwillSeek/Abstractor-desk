// Everything the app keeps on disk is declared here. No other file builds a data path.
import { readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  parseAgentSettings,
  parseApprovals,
  parseStampedSettings,
  parseSyncChoices,
  parseToolData
} from '../../validate'

/** A file that is replaced atomically, one write at a time. */
const createFile = (path: string) => {
  let queue: Promise<void> = Promise.resolve()
  const enqueue = (task: () => Promise<void>) => {
    queue = queue.catch(() => undefined).then(task)
    return queue
  }

  return {
    path,
    /** Null when the file does not exist yet. */
    async read(): Promise<Buffer | null> {
      try {
        return await readFile(path)
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
        throw error
      }
    },
    write: (data: string | Buffer) =>
      enqueue(async () => {
        await writeFile(`${path}.tmp`, data, { mode: 0o600 })
        await rename(`${path}.tmp`, path)
      }),
    remove: () => enqueue(() => rm(path, { force: true }))
  }
}

/** A file holding JSON that is checked when it is read. */
const createJsonFile = <T>(path: string, parse: (value: unknown) => T) => {
  const file = createFile(path)

  return {
    async read(fallback: T): Promise<T> {
      const content = await file.read()
      if (!content) return fallback
      try {
        return parse(JSON.parse(content.toString('utf8')))
      } catch (error) {
        // Keep the unreadable file for the user instead of overwriting it.
        console.error(`Could not read ${path}`, error)
        await rename(path, `${path}.corrupt-${Date.now()}`)
        return fallback
      }
    },
    write: (value: T) => file.write(JSON.stringify(value, null, 2))
  }
}

export const createStorage = (folder: string) => ({
  tools: createJsonFile(join(folder, 'tools.json'), parseToolData),
  /** Synced commands approved on this device. Never synced. */
  approvals: createJsonFile(join(folder, 'approvals.json'), parseApprovals),
  settings: createJsonFile(join(folder, 'settings.json'), parseStampedSettings),
  /** Whether agents may connect, and their token encrypted by the keychain. Never synced. */
  agent: createJsonFile(join(folder, 'agent.json'), parseAgentSettings),
  /** Which parts are kept on Drive. */
  syncChoices: createJsonFile(join(folder, 'sync.json'), parseSyncChoices),
  /** The password hash, encrypted by the keychain. */
  lock: createFile(join(folder, 'lock.json')),
  /** The Google refresh token, encrypted by the keychain. */
  googleToken: createFile(join(folder, 'google-token')),
  /** One log per tool, written by activityLog. */
  logsFolder: join(folder, 'logs')
})

export type Storage = ReturnType<typeof createStorage>
