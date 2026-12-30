import { CHANNELS } from '../../shared/ipc'
import type { AppLock } from '../services/appLock'
import { parsePassword } from '../validate'
import type { Handle } from './handle'

export const registerLockHandlers = (handle: Handle, lock: AppLock) => {
  handle(CHANNELS.lockState, () => lock.state())
  handle(CHANNELS.lockSetPassword, (next, current) =>
    lock.setPassword(parsePassword(next), current === undefined ? '' : String(current))
  )
  handle(CHANNELS.lockDisable, (current) => lock.disable(String(current)))
  handle(CHANNELS.lockNow, () => lock.lock())
  handle(CHANNELS.lockUnlock, (password) => lock.unlock(String(password)))
}
