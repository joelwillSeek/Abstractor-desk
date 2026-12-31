import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { LockState, SyncedLock } from '../../../shared/types'
import { NEVER } from '../../validate'
import type { Keychain } from './keychain'
import type { Storage } from '../storage/storage'

const WRONG_DELAY_MS = 1000

interface Stored {
  encrypted: boolean
  /** Null once the lock is turned off, so other devices learn about it. */
  data: string | null
  updatedAt?: string
}

const hash = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 32, (error, key) => (error ? reject(error) : resolve(key)))
  )

/** On disk the salted hash is encrypted by the keychain when there is one. */
export const createAppLock = async (
  file: Storage['lock'],
  keychain: Keychain,
  onChange: (state: LockState) => void,
  /** False only under `pnpm dev`, so each restart does not ask for the password. */
  startLocked = true
) => {
  const saved = await file.read()
  let stored: Stored | null = saved ? (JSON.parse(saved.toString('utf8')) as Stored) : null
  const secureStore = await keychain.available()
  const enabled = () => typeof stored?.data === 'string'
  let locked = startLocked && enabled()
  let checking = false
  let onLocalChange = () => {}

  const state = (): LockState => ({ enabled: enabled(), locked, secureStore })
  const changed = () => onChange(state())
  const lockListeners: (() => void)[] = []

  /** The stored salt and hash, or null when there is no password. */
  const readPassword = async (): Promise<SyncedLock['password']> => {
    if (typeof stored?.data !== 'string') return null
    const raw = Buffer.from(stored.data, 'base64')
    const text = stored.encrypted ? await keychain.decrypt(raw) : raw.toString('utf8')
    const { salt, key } = JSON.parse(text) as { salt: string; key: string }
    return { passwordSalt: salt, passwordHash: key }
  }

  const write = async (password: SyncedLock['password'], updatedAt: string) => {
    let next: Stored = { encrypted: false, data: null, updatedAt }
    if (password) {
      const text = JSON.stringify({ salt: password.passwordSalt, key: password.passwordHash })
      const encrypted = await keychain.available()
      const data = encrypted ? await keychain.encrypt(text) : Buffer.from(text)
      next = { encrypted, data: data.toString('base64'), updatedAt }
    }
    await file.write(JSON.stringify(next))
    stored = next
    changed()
  }

  /** One attempt at a time, and wrong ones are slow, to hold back guessing. */
  const verify = async (password: string) => {
    if (checking) throw new Error('Still checking the last attempt')
    checking = true
    try {
      const saved = await readPassword()
      if (!saved) return
      const attempt = await hash(password, Buffer.from(saved.passwordSalt, 'base64'))
      if (!timingSafeEqual(attempt, Buffer.from(saved.passwordHash, 'base64'))) {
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

    onLocalChange(listener: () => void) {
      onLocalChange = listener
    },

    async setPassword(next: string, current = '') {
      await verify(current)
      const salt = randomBytes(16)
      const password = {
        passwordSalt: salt.toString('base64'),
        passwordHash: (await hash(next, salt)).toString('base64')
      }
      await write(password, new Date().toISOString())
      onLocalChange()
    },

    async disable(current: string) {
      await verify(current)
      await write(null, new Date().toISOString())
      onLocalChange()
    },

    /** For sync. Null when a password was never set here. */
    async snapshot(): Promise<SyncedLock | null> {
      if (!stored) return null
      return { updatedAt: stored.updatedAt ?? NEVER, password: await readPassword() }
    },

    /** A password from another device. It waits while this one is locked. */
    async replace(next: SyncedLock) {
      if (locked || next.updatedAt < (stored?.updatedAt ?? NEVER)) return
      await write(next.password, next.updatedAt)
    },

    onLock: (listener: () => void) => void lockListeners.push(listener),
    lock() {
      if (!enabled() || locked) return
      locked = true
      lockListeners.forEach((listener) => listener())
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
