import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type SyncApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const syncApi: SyncApi = {
  setChoice: (choice, on) => ipcRenderer.invoke(TO_SYSTEM.syncSetChoice, choice, on),
  state: () => ipcRenderer.invoke(TO_SYSTEM.syncState),
  connect: () => ipcRenderer.invoke(TO_SYSTEM.syncConnect),
  disconnect: () => ipcRenderer.invoke(TO_SYSTEM.syncDisconnect),
  now: () => ipcRenderer.invoke(TO_SYSTEM.syncNow),
  onChanged: (callback) => subscribe(TO_RENDERER.syncChanged, callback)
}
