import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type LogsApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const logsApi: LogsApi = {
  read: (toolId) => ipcRenderer.invoke(TO_SYSTEM.logsRead, toolId),
  clear: (toolId) => ipcRenderer.invoke(TO_SYSTEM.logsClear, toolId),
  openFolder: () => ipcRenderer.invoke(TO_SYSTEM.logsOpenFolder),
  copy: (text) => ipcRenderer.invoke(TO_SYSTEM.logsCopy, text),
  onAppended: (callback) => subscribe(TO_RENDERER.logsAppended, callback)
}
