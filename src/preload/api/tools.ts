import { ipcRenderer } from 'electron'
import { TO_RENDERER, TO_SYSTEM, type ToolsApi } from '../../shared/ipc'
import { subscribe } from './subscribe'

export const toolsApi: ToolsApi = {
  list: () => ipcRenderer.invoke(TO_SYSTEM.toolsList),
  save: (input, id) => ipcRenderer.invoke(TO_SYSTEM.toolsSave, input, id),
  remove: (id) => ipcRenderer.invoke(TO_SYSTEM.toolsRemove, id),
  reorder: (ids) => ipcRenderer.invoke(TO_SYSTEM.toolsReorder, ids),
  approve: (id, updatedAt) => ipcRenderer.invoke(TO_SYSTEM.toolsApprove, id, updatedAt),
  start: (id) => ipcRenderer.invoke(TO_SYSTEM.toolsStart, id),
  stop: (id) => ipcRenderer.invoke(TO_SYSTEM.toolsStop, id),
  stopAll: () => ipcRenderer.invoke(TO_SYSTEM.toolsStopAll),
  startQueue: () => ipcRenderer.invoke(TO_SYSTEM.toolsStartQueue),
  statuses: () => ipcRenderer.invoke(TO_SYSTEM.toolsStatuses),
  openPort: (id) => ipcRenderer.invoke(TO_SYSTEM.toolsOpenPort, id),
  onChanged: (callback) => subscribe(TO_RENDERER.toolsChanged, callback),
  onStatus: (callback) => subscribe(TO_RENDERER.toolsStatus, callback)
}
