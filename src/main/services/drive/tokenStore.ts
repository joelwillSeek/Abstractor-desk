import { readFile, rm, writeFile } from 'node:fs/promises'
import type { Keychain } from '../keychain'

/** Keeps the refresh token encrypted. Without a system secret store it is not saved. */
export const createTokenStore = (path: string, keychain: Keychain) => ({
  async save(refreshToken: string): Promise<boolean> {
    if (!(await keychain.available())) return false
    await writeFile(path, await keychain.encrypt(refreshToken), { mode: 0o600 })
    return true
  },
  async load(): Promise<string | null> {
    try {
      return await keychain.decrypt(await readFile(path))
    } catch {
      return null
    }
  },
  clear: () => rm(path, { force: true })
})
