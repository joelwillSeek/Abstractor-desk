import { safeStorage } from 'electron'

/** Encryption backed by the system keychain: Keychain, DPAPI, KWallet or libsecret. */
export const keychain = {
  async available() {
    // Without a system secret store, Linux only obfuscates.
    if (process.platform === 'linux' && safeStorage.getSelectedStorageBackend() === 'basic_text') {
      return false
    }
    return safeStorage.isAsyncEncryptionAvailable()
  },
  encrypt: (text: string) => safeStorage.encryptStringAsync(text),
  decrypt: async (data: Buffer) => (await safeStorage.decryptStringAsync(data)).result
}

export type Keychain = typeof keychain
