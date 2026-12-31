import type { SyncChoice, SyncChoices } from '../../../shared/types'
import { DEFAULT_CHOICES } from '../../validate'
import type { Storage } from '../storage/storage'

export const createChoices = async (file: Storage['syncChoices']) => {
  let choices = await file.read(DEFAULT_CHOICES)
  const save = (next: SyncChoices) => {
    choices = next
    return file.write(next)
  }

  return {
    get: () => choices,
    /** A change made on this device. */
    set: (choice: SyncChoice, on: boolean) =>
      save({ ...choices, [choice]: on, updatedAt: new Date().toISOString() }),
    /** Choices made on another device. */
    async replace(next: SyncChoices) {
      if (next.updatedAt >= choices.updatedAt) await save(next)
    }
  }
}

export type Choices = Awaited<ReturnType<typeof createChoices>>
