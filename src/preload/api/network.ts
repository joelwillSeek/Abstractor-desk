import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type NetworkApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const networkApi: NetworkApi = {
  list: () => ipcRenderer.invoke(TO_SYSTEM.networkList),
  clear: () => ipcRenderer.invoke(TO_SYSTEM.networkClear),
  onAdded: (callback) => subscribe(TO_RENDERER.networkAdded, callback)
}
