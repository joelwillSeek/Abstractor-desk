import { ipcRenderer } from 'electron'
import { CHANNELS, type LogsApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const logsApi: LogsApi = {
  read: (toolId) => ipcRenderer.invoke(CHANNELS.logsRead, toolId),
  clear: (toolId) => ipcRenderer.invoke(CHANNELS.logsClear, toolId),
  openFolder: () => ipcRenderer.invoke(CHANNELS.logsOpenFolder),
  copy: (text) => ipcRenderer.invoke(CHANNELS.logsCopy, text),
  onAppended: (callback) => subscribe(CHANNELS.logsAppended, callback)
}
