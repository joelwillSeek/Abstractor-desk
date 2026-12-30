import { CHANNELS } from '../../shared/ipc'
import type { SettingsStore } from '../services/settingsStore'
import { parseSettings } from '../validate'
import type { Handle } from './handle'

export const registerSettingsHandlers = (handle: Handle, settings: SettingsStore) => {
  handle(CHANNELS.settingsGet, () => settings.get())
  handle(CHANNELS.settingsSet, (value) => settings.set(parseSettings(value)))
}
