import { ipcRenderer } from 'electron'
import { TO_SYSTEM, type SettingsApi } from '../../shared/ipc'

export const settingsApi: SettingsApi = {
  get: () => ipcRenderer.invoke(TO_SYSTEM.settingsGet),
  set: (settings) => ipcRenderer.invoke(TO_SYSTEM.settingsSet, settings)
}
