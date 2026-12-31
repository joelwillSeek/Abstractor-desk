import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type UpdatesApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const updatesApi: UpdatesApi = {
  state: () => ipcRenderer.invoke(TO_SYSTEM.updatesState),
  check: () => ipcRenderer.invoke(TO_SYSTEM.updatesCheck),
  openRelease: () => ipcRenderer.invoke(TO_SYSTEM.updatesOpen),
  install: () => ipcRenderer.invoke(TO_SYSTEM.updatesInstall),
  onChanged: (callback) => subscribe(TO_RENDERER.updatesChanged, callback)
}
