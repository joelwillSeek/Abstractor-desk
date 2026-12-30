import type { Settings } from '../../shared/types'
import { DEFAULT_SETTINGS } from '../../shared/types'
import { parseSettings } from '../validate'
import { createJsonFile } from './jsonFile'

export const createSettingsStore = async (path: string, onChange: (settings: Settings) => void) => {
  const file = createJsonFile(path, parseSettings)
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
