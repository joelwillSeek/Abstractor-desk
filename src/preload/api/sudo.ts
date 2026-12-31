import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type SudoApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const sudoApi: SudoApi = {
  remembered: () => ipcRenderer.invoke(TO_SYSTEM.sudoState),
  unlock: (password) => ipcRenderer.invoke(TO_SYSTEM.sudoUnlock, password),
  forget: () => ipcRenderer.invoke(TO_SYSTEM.sudoForget),
  onNeeded: (callback) => subscribe(TO_RENDERER.sudoNeeded, callback)
}
