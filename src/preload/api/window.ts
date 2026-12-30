import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type WindowApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const windowApi: WindowApi = {
  os: process.platform,
  minimize: () => ipcRenderer.invoke(TO_SYSTEM.windowMinimize),
  toggleMaximize: () => ipcRenderer.invoke(TO_SYSTEM.windowToggleMaximize),
  close: () => ipcRenderer.invoke(TO_SYSTEM.windowClose),
  quit: () => ipcRenderer.invoke(TO_SYSTEM.windowQuit),
  isMaximized: () => ipcRenderer.invoke(TO_SYSTEM.windowIsMaximized),
  onMaximizedChange: (callback) => subscribe(TO_RENDERER.windowMaximized, callback)
}
