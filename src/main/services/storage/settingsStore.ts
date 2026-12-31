import { nativeTheme } from 'electron'
import type { Settings, StampedSettings, SyncedSettings } from '../../../shared/types'
import { DEFAULT_SETTINGS } from '../../../shared/types'
import { NEVER, parseSyncedSettings } from '../../validate'
import type { Storage } from './storage'

export const createSettingsStore = async (
  file: Storage['settings'],
  onChange: (settings: Settings) => void
) => {
  let saved: StampedSettings = await file.read({ ...DEFAULT_SETTINGS, updatedAt: NEVER })
  let onLocalChange = () => {}
  const settings = (): Settings => {
    const { updatedAt: _date, ...rest } = saved
    return rest
  }
  const snapshot = (): SyncedSettings => parseSyncedSettings(saved)

  const apply = (next: StampedSettings) => {
    saved = next
    onChange(settings())
    return file.write(saved)
  }
  onChange(settings())

  return {
    get: settings,
    snapshot,
    onLocalChange(listener: () => void) {
      onLocalChange = listener
    },
    /** A change made on this device. */
    async set(next: Settings) {
      const stamped = { ...next, updatedAt: saved.updatedAt }
      const shared = JSON.stringify(parseSyncedSettings(stamped)) !== JSON.stringify(snapshot())
      if (shared) stamped.updatedAt = new Date().toISOString()
      await apply(stamped)
      if (shared) onLocalChange()
    },
    /** Settings from another device, unless they were changed here in the meantime. */
    async replace(next: SyncedSettings) {
      if (next.updatedAt < saved.updatedAt) return
      await apply({ ...next, seenShortcuts: saved.seenShortcuts })
    }
  }
}

export type SettingsStore = Awaited<ReturnType<typeof createSettingsStore>>

/** The settings, with the theme applied as soon as it changes. */
export const createSettings = (storage: Storage) =>
  // The page follows nativeTheme through the prefers-color-scheme media query.
  createSettingsStore(storage.settings, ({ theme }) => {
    nativeTheme.themeSource = theme
  })
