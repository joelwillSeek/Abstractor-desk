import type { Keychain } from '../lock/keychain'
import type { Storage } from '../storage/storage'

/** Keeps the refresh token encrypted. Without a system secret store it is not saved. */
export const createTokenStore = (file: Storage['googleToken'], keychain: Keychain) => ({
  async save(refreshToken: string): Promise<boolean> {
    if (!(await keychain.available())) return false
    await file.write(await keychain.encrypt(refreshToken))
    return true
  },
  async load(): Promise<string | null> {
    try {
      const encrypted = await file.read()
      return encrypted ? await keychain.decrypt(encrypted) : null
    } catch {
      return null
    }
  },
  clear: () => file.remove()
})
