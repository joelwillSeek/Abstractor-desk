import { TO_SYSTEM } from '../../shared/ipc'
import type { SyncEngine } from '../services/drive/syncEngine'
import { parseSyncChoice } from '../validate'
import type { Handle } from './handle'

export const registerSyncHandlers = (handle: Handle, sync: SyncEngine) => {
  handle(TO_SYSTEM.syncState, () => sync.state())
  handle(TO_SYSTEM.syncConnect, () => sync.connect())
  handle(TO_SYSTEM.syncDisconnect, () => sync.disconnect())
  handle(TO_SYSTEM.syncNow, () => sync.now())
  handle(TO_SYSTEM.syncSetChoice, (choice, on) =>
    sync.setChoice(parseSyncChoice(choice), on === true)
  )
}
