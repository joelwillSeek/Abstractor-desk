import { CHANNELS } from '../../shared/ipc'
import type { SyncEngine } from '../services/drive/syncEngine'
import type { Handle } from './handle'

export const registerSyncHandlers = (handle: Handle, sync: SyncEngine) => {
  handle(CHANNELS.syncState, () => sync.state())
  handle(CHANNELS.syncConnect, () => sync.connect())
  handle(CHANNELS.syncDisconnect, () => sync.disconnect())
  handle(CHANNELS.syncNow, () => sync.now())
}
