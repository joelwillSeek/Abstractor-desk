import { BrowserWindow, shell } from 'electron'
import { TO_RENDERER } from '../../../shared/ipc'
import { keychain } from '../lock/keychain'
import type { AppLock } from '../lock/appLock'
import type { ApiClient } from '../network/apiClient'
import type { PageSender } from '../pageSender'
import type { SettingsStore } from '../storage/settingsStore'
import type { Storage } from '../storage/storage'
import type { ToolStore } from '../tools/toolStore'
import { createChoices } from './choices'
import { createSession } from './session'
import { createSyncEngine } from './syncEngine'
import { syncedParts } from './synced'
import { createTokenStore } from './tokenStore'

const googleClient = () => {
  const id = import.meta.env.MAIN_VITE_GOOGLE_CLIENT_ID
  const secret = import.meta.env.MAIN_VITE_GOOGLE_CLIENT_SECRET
  return id && secret ? { id, secret } : null
}

/** Brings the window forward once the browser part is done. */
const returnToApp = () => {
  const [win] = BrowserWindow.getAllWindows()
  win?.show()
  win?.focus()
}

/** Sync needs the tools and the tools tell sync about changes, so the store is attached later. */
export const createDrive = async (
  storage: Storage,
  page: PageSender,
  lock: AppLock,
  settings: SettingsStore,
  http: ApiClient
) => {
  let store: ToolStore
  const choices = await createChoices(storage.syncChoices)
  const session = createSession(
    http,
    googleClient(),
    createTokenStore(storage.googleToken, keychain),
    (url) => shell.openExternal(url),
    returnToApp
  )
  const sync = createSyncEngine(
    http,
    session,
    () => store,
    syncedParts(settings, lock, () => page(TO_RENDERER.settingsChanged)),
    choices,
    // A locked app sends no data to the page.
    (state) => !lock.isLocked() && page(TO_RENDERER.syncChanged, state)
  )
  settings.onLocalChange(() => sync.scheduleSoon())
  lock.onLocalChange(() => sync.scheduleSoon())

  return {
    sync,
    attach: (tools: ToolStore) => {
      store = tools
    }
  }
}

export type Drive = Awaited<ReturnType<typeof createDrive>>
