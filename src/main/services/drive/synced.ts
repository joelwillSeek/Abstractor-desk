// What syncs besides the tools. Each part is one section of the Drive file; the newest copy wins.
import { isDeepStrictEqual } from 'node:util'
import { parseSyncChoices, parseSyncedLock, parseSyncedSettings } from '../../validate'
import type { AppLock } from '../lock/appLock'
import type { SettingsStore } from '../storage/settingsStore'
import type { Choices } from './choices'

interface Stamped {
  updatedAt: string
}

export interface SyncedPart<T extends Stamped = Stamped> {
  key: 'choices' | 'settings' | 'lock'
  read(): Promise<T | null>
  parse(value: unknown): T
  apply(value: T): Promise<void>
}

const part = <T extends Stamped>(definition: SyncedPart<T>) => definition as unknown as SyncedPart

export const syncedParts = (
  settings: SettingsStore,
  lock: AppLock,
  onSettings: () => void
): SyncedPart[] => [
  part({
    key: 'settings',
    read: async () => settings.snapshot(),
    parse: parseSyncedSettings,
    async apply(value) {
      await settings.replace(value)
      onSettings()
    }
  }),
  part({
    key: 'lock',
    read: () => lock.snapshot(),
    parse: parseSyncedLock,
    apply: (value) => lock.replace(value)
  })
]

/** The choices themselves. They always sync, and are merged before everything they control. */
export const choicesPart = (choices: Choices) =>
  part({
    key: 'choices',
    read: async () => choices.get(),
    parse: parseSyncChoices,
    apply: (value) => choices.replace(value)
  })

/** The newer copy of one part. A tie goes to Drive, so a new device follows the others. */
export const mergePart = async (part: SyncedPart, remoteValue: unknown) => {
  const local = await part.read()
  const remote = remoteValue === undefined ? null : part.parse(remoteValue)
  const useLocal = local && (!remote || local.updatedAt > remote.updatedAt)
  const merged = useLocal ? local : remote
  const changed = Boolean(merged && !useLocal && !isDeepStrictEqual(merged, local))
  if (changed) await part.apply(merged!)
  return { remote, merged, changed }
}
