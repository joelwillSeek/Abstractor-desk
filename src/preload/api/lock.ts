import { ipcRenderer } from 'electron'
import { CHANNELS, type LockApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const lockApi: LockApi = {
  state: () => ipcRenderer.invoke(CHANNELS.lockState),
  setPassword: (next, current) => ipcRenderer.invoke(CHANNELS.lockSetPassword, next, current),
  disable: (current) => ipcRenderer.invoke(CHANNELS.lockDisable, current),
  now: () => ipcRenderer.invoke(CHANNELS.lockNow),
  unlock: (password) => ipcRenderer.invoke(CHANNELS.lockUnlock, password),
  onChanged: (callback) => subscribe(CHANNELS.lockChanged, callback)
}
