import type { NetworkEntry } from '../../../shared/types'

const KEEP = 200

/** The latest calls, held in memory only. */
export const createNetworkLog = (onAdded: (entry: NetworkEntry) => void) => {
  let entries: NetworkEntry[] = []

  return {
    record(entry: NetworkEntry) {
      entries = [...entries, entry].slice(-KEEP)
      onAdded(entry)
    },
    list: () => entries,
    clear() {
      entries = []
    }
  }
}

export type NetworkLog = ReturnType<typeof createNetworkLog>
