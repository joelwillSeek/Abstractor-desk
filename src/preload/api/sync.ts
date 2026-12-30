import { ipcRenderer } from 'electron'
import { CHANNELS, type SyncApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const syncApi: SyncApi = {
  state: () => ipcRenderer.invoke(CHANNELS.syncState),
  connect: () => ipcRenderer.invoke(CHANNELS.syncConnect),
  disconnect: () => ipcRenderer.invoke(CHANNELS.syncDisconnect),
  now: () => ipcRenderer.invoke(CHANNELS.syncNow),
  onChanged: (callback) => subscribe(CHANNELS.syncChanged, callback)
}
