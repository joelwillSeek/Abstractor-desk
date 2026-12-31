import { TO_SYSTEM } from '../../shared/ipc'
import type { Sudo } from '../services/sudo'
import type { Handle } from './handle'

export const registerSudoHandlers = (handle: Handle, sudo: Sudo) => {
  handle(TO_SYSTEM.sudoState, () => sudo.has())
  handle(TO_SYSTEM.sudoForget, () => sudo.forget())
  handle(TO_SYSTEM.sudoUnlock, (password) => {
    if (typeof password !== 'string' || !password || password.length > 1000) return false
    return sudo.unlock(password)
  })
}
