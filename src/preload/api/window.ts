import { ipcRenderer } from 'electron'
import { CHANNELS, type WindowApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const windowApi: WindowApi = {
  os: process.platform,
  minimize: () => ipcRenderer.invoke(CHANNELS.windowMinimize),
  toggleMaximize: () => ipcRenderer.invoke(CHANNELS.windowToggleMaximize),
  close: () => ipcRenderer.invoke(CHANNELS.windowClose),
  quit: () => ipcRenderer.invoke(CHANNELS.windowQuit),
  isMaximized: () => ipcRenderer.invoke(CHANNELS.windowIsMaximized),
  onMaximizedChange: (callback) => subscribe(CHANNELS.windowMaximized, callback)
}
