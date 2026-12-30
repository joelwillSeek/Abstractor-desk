import type { ApiClient } from '../network/apiClient'
import type { SyncState } from '../../../shared/types'
import { parseToolData } from '../../validate'
import type { ToolStore } from '../tools/toolStore'
import { SignInExpired } from './auth'
import { createDriveClient } from './driveClient'
import { mergeData } from './merge'
import type { Session } from './session'

const EVERY_MS = 5 * 60_000
const DEBOUNCE_MS = 5_000

export const createSyncEngine = (
  http: ApiClient,
  session: Session,
  store: () => ToolStore,
  onState: (state: SyncState) => void
) => {
  const drive = createDriveClient(http, session.accessToken)
  let state: SyncState = {
    configured: session.configured,
    connected: false,
    account: null,
    syncing: false,
    lastSyncedAt: null,
    error: null,
    remembered: true
  }
  let running: Promise<void> | null = null
  let again = false
  let debounce: NodeJS.Timeout | undefined

  const update = (patch: Partial<SyncState>) => {
    state = { ...state, ...patch, connected: session.isSignedIn() }
    onState(state)
  }

  const syncOnce = async () => {
    if (!state.account) update({ account: await drive.account() })
    const file = await drive.openFile()
    const remote = file.content === null ? null : parseToolData(file.content)
    // Read local data after the download, so edits made meanwhile are kept.
    const local = store().snapshot()
    const merged = remote ? mergeData(local, remote) : local
    store().replace(merged)
    if (JSON.stringify(merged) !== JSON.stringify(remote)) await drive.write(file.id, merged)
  }

  const run = async () => {
    update({ syncing: true, error: null })
    try {
      do {
        again = false
        await syncOnce()
      } while (again)
      update({ lastSyncedAt: new Date().toISOString() })
    } catch (error) {
      if (error instanceof SignInExpired) await session.clear()
      update({
        error: (error as Error).message,
        account: session.isSignedIn() ? state.account : null
      })
    } finally {
      running = null
      update({ syncing: false })
    }
  }

  const now = (): Promise<void> => {
    if (!session.isSignedIn()) return Promise.resolve()
    if (running) {
      again = true
      return running
    }
    running = run()
    return running
  }

  const timer = setInterval(() => void now(), EVERY_MS)

  return {
    state: () => state,
    now,
    scheduleSoon() {
      clearTimeout(debounce)
      debounce = setTimeout(() => void now(), DEBOUNCE_MS)
    },
    async start() {
      await session.restore()
      update({})
      await now()
    },
    async connect() {
      const remembered = await session.connect()
      update({ remembered, error: null, account: null })
      await now()
    },
    /** Local data stays; only the link to Drive is removed. */
    async disconnect() {
      await session.disconnect()
      update({ account: null, lastSyncedAt: null, error: null })
    },
    dispose() {
      clearInterval(timer)
      clearTimeout(debounce)
    }
  }
}

export type SyncEngine = ReturnType<typeof createSyncEngine>
