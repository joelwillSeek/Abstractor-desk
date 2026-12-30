import { nativeTheme } from 'electron'
import type { Settings } from '../../../shared/types'
import { DEFAULT_SETTINGS } from '../../../shared/types'
import type { Storage } from './storage'

export const createSettingsStore = async (
  file: Storage['settings'],
  onChange: (settings: Settings) => void
) => {
  let settings = await file.read(DEFAULT_SETTINGS)
  onChange(settings)

  return {
    get: () => settings,
    set(next: Settings) {
      settings = next
      onChange(settings)
      return file.write(settings)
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
