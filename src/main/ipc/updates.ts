import { TO_SYSTEM } from '../../shared/ipc'
import type { UpdateChecker } from '../services/updates/updateChecker'
import type { Handle } from './handle'

export const registerUpdateHandlers = (handle: Handle, updates: UpdateChecker) => {
  handle(TO_SYSTEM.updatesState, () => updates.state())
  handle(TO_SYSTEM.updatesCheck, () => updates.check())
  handle(TO_SYSTEM.updatesOpen, () => updates.openRelease())
  handle(TO_SYSTEM.updatesInstall, () => updates.install())
}
