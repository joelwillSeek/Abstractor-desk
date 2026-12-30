import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type LockApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const lockApi: LockApi = {
  state: () => ipcRenderer.invoke(TO_SYSTEM.lockState),
  setPassword: (next, current) => ipcRenderer.invoke(TO_SYSTEM.lockSetPassword, next, current),
  disable: (current) => ipcRenderer.invoke(TO_SYSTEM.lockDisable, current),
  now: () => ipcRenderer.invoke(TO_SYSTEM.lockNow),
  unlock: (password) => ipcRenderer.invoke(TO_SYSTEM.lockUnlock, password),
  onChanged: (callback) => subscribe(TO_RENDERER.lockChanged, callback)
}
