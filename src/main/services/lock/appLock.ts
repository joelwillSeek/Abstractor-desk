import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { LockState } from '../../../shared/types'
import type { Keychain } from './keychain'
import type { Storage } from '../storage/storage'

const WRONG_DELAY_MS = 1000

interface Stored {
  encrypted: boolean
  data: string
}

const hash = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 32, (error, key) => (error ? reject(error) : resolve(key)))
  )

/** Only a salted hash of the password is stored, encrypted by the keychain when there is one. */
export const createAppLock = async (
  file: Storage['lock'],
  keychain: Keychain,
  onChange: (state: LockState) => void
) => {
  const saved = await file.read()
  let stored: Stored | null = saved ? (JSON.parse(saved.toString('utf8')) as Stored) : null
  const secureStore = await keychain.available()
  let locked = stored !== null
  let checking = false

  const state = (): LockState => ({ enabled: stored !== null, locked, secureStore })
  const changed = () => onChange(state())

  /** One attempt at a time, and wrong ones are slow, to hold back guessing. */
  const verify = async (password: string) => {
    if (checking) throw new Error('Still checking the last attempt')
    checking = true
    try {
      if (!stored) return
      const raw = Buffer.from(stored.data, 'base64')
      const text = stored.encrypted ? await keychain.decrypt(raw) : raw.toString('utf8')
      const { salt, key } = JSON.parse(text) as { salt: string; key: string }
      const attempt = await hash(password, Buffer.from(salt, 'base64'))
      if (!timingSafeEqual(attempt, Buffer.from(key, 'base64'))) {
        await new Promise((resolve) => setTimeout(resolve, WRONG_DELAY_MS))
        throw new Error('Wrong password')
      }
    } finally {
      checking = false
    }
  }

  return {
    state,
    isLocked: () => locked,

    async setPassword(next: string, current = '') {
      await verify(current)
      const salt = randomBytes(16)
      const text = JSON.stringify({
        salt: salt.toString('base64'),
        key: (await hash(next, salt)).toString('base64')
      })
      const encrypted = await keychain.available()
      const data = encrypted ? await keychain.encrypt(text) : Buffer.from(text)
      const value = { encrypted, data: data.toString('base64') }
      await file.write(JSON.stringify(value))
      stored = value
      changed()
    },

    async disable(current: string) {
      await verify(current)
      await file.remove()
      stored = null
      changed()
    },

    lock() {
      if (!stored || locked) return
      locked = true
      changed()
    },

    async unlock(password: string) {
      await verify(password)
      locked = false
      changed()
    }
  }
}

export type AppLock = Awaited<ReturnType<typeof createAppLock>>
