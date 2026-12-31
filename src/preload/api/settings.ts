import { ipcRenderer } from 'electron'
import { subscribe } from './subscribe'
import { TO_RENDERER, TO_SYSTEM, type SettingsApi } from '../../shared/ipc'

export const settingsApi: SettingsApi = {
  onChanged: (callback) => subscribe(TO_RENDERER.settingsChanged, callback),
  get: () => ipcRenderer.invoke(TO_SYSTEM.settingsGet),
  set: (settings) => ipcRenderer.invoke(TO_SYSTEM.settingsSet, settings)
}
