import { TO_SYSTEM } from '../../shared/ipc'
import type { SettingsStore } from '../services/storage/settingsStore'
import { parseSettings } from '../validate'
import type { Handle } from './handle'

export const registerSettingsHandlers = (handle: Handle, settings: SettingsStore) => {
  handle(TO_SYSTEM.settingsGet, () => settings.get())
  handle(TO_SYSTEM.settingsSet, (value) => settings.set(parseSettings(value)))
}
