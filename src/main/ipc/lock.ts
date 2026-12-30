import { TO_SYSTEM } from '../../shared/ipc'
import type { AppLock } from '../services/lock/appLock'
import { parsePassword } from '../validate'
import type { Handle } from './handle'

export const registerLockHandlers = (handle: Handle, lock: AppLock) => {
  handle(TO_SYSTEM.lockState, () => lock.state())
  handle(TO_SYSTEM.lockSetPassword, (next, current) =>
    lock.setPassword(parsePassword(next), current === undefined ? '' : String(current))
  )
  handle(TO_SYSTEM.lockDisable, (current) => lock.disable(String(current)))
  handle(TO_SYSTEM.lockNow, () => lock.lock())
  handle(TO_SYSTEM.lockUnlock, (password) => lock.unlock(String(password)))
}
