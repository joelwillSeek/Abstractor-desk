import type { ApiClient } from '../network/apiClient'
import type { SyncChoice, SyncState } from '../../../shared/types'
import { emptyToolData, parseToolData } from '../../validate'
import type { ToolStore } from '../tools/toolStore'
import { SignInExpired } from './auth'
import type { Choices } from './choices'
import { createDriveClient } from './driveClient'
import { mergeData } from './merge'
import type { Session } from './session'
import { choicesPart, mergePart, type SyncedPart } from './synced'

const EVERY_MS = 5 * 60_000
const DEBOUNCE_MS = 5_000

export const createSyncEngine = (
  http: ApiClient,
  session: Session,
  store: () => ToolStore,
  parts: SyncedPart[],
  choices: Choices,
  onState: (state: SyncState) => void
) => {
  const drive = createDriveClient(http, session.accessToken)
  let state: SyncState = {
    choices: choices.get(),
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
  let purge = false
  let debounce: NodeJS.Timeout | undefined

  const update = (patch: Partial<SyncState>) => {
    state = { ...state, ...patch, connected: session.isSignedIn() }
    onState(state)
  }

  const syncOnce = async () => {
    if (!state.account) update({ account: await drive.account() })
    const file = await drive.openFile()
    const remote = file.content === null ? null : parseToolData(file.content)
    const sections = (file.content ?? {}) as Record<string, unknown>

    const chosen = await mergePart(choicesPart(choices), sections.choices)
    const on = choices.get()
    update({ choices: on })

    // Read local data after the download, so edits made meanwhile are kept.
    let tools = emptyToolData()
    if (on.tools) {
      const local = store().snapshot()
      tools = remote ? mergeData(local, remote) : local
      store().replace(tools)
    }

    const before: Record<string, unknown> = { ...remote }
    const after: Record<string, unknown> = { ...tools }
    if (chosen.remote) before.choices = chosen.remote
    after.choices = chosen.merged
    // True when Drive still holds something that was turned off.
    let removing = !on.tools && Boolean(remote?.items.length)

    for (const part of parts) {
      if (part.key !== 'choices' && !on[part.key]) {
        removing ||= sections[part.key] !== undefined
        continue
      }
      const result = await mergePart(part, sections[part.key])
      if (result.remote) before[part.key] = result.remote
      if (result.merged) after[part.key] = result.merged
    }

    if (!remote || removing || JSON.stringify(after) !== JSON.stringify(before)) {
      await drive.write(file.id, after)
    }
    // Kept until it works, in case the connection drops in between.
    purge ||= removing
    if (purge) {
      await drive.deleteHistory(file.id)
      purge = false
    }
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
    async setChoice(choice: SyncChoice, on: boolean) {
      await choices.set(choice, on)
      update({ choices: choices.get() })
      void now()
    },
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
