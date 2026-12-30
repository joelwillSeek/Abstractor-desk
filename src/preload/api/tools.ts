import { ipcRenderer } from 'electron'
import { CHANNELS, type ToolsApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const toolsApi: ToolsApi = {
  list: () => ipcRenderer.invoke(CHANNELS.toolsList),
  save: (input, id) => ipcRenderer.invoke(CHANNELS.toolsSave, input, id),
  remove: (id) => ipcRenderer.invoke(CHANNELS.toolsRemove, id),
  reorder: (ids) => ipcRenderer.invoke(CHANNELS.toolsReorder, ids),
  approve: (id, updatedAt) => ipcRenderer.invoke(CHANNELS.toolsApprove, id, updatedAt),
  start: (id) => ipcRenderer.invoke(CHANNELS.toolsStart, id),
  stop: (id) => ipcRenderer.invoke(CHANNELS.toolsStop, id),
  stopAll: () => ipcRenderer.invoke(CHANNELS.toolsStopAll),
  startQueue: () => ipcRenderer.invoke(CHANNELS.toolsStartQueue),
  statuses: () => ipcRenderer.invoke(CHANNELS.toolsStatuses),
  openPort: (id) => ipcRenderer.invoke(CHANNELS.toolsOpenPort, id),
  onChanged: (callback) => subscribe(CHANNELS.toolsChanged, callback),
  onStatus: (callback) => subscribe(CHANNELS.toolsStatus, callback)
}
