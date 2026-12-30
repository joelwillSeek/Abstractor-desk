import { ipcRenderer } from 'electron'
import { CHANNELS, type SettingsApi } from '../../shared/ipc'

export const settingsApi: SettingsApi = {
  get: () => ipcRenderer.invoke(CHANNELS.settingsGet),
  set: (settings) => ipcRenderer.invoke(CHANNELS.settingsSet, settings)
}
