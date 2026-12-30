import { shell } from 'electron'
import { TO_RENDERER } from '../../../shared/ipc'
import { keychain } from '../lock/keychain'
import type { AppLock } from '../lock/appLock'
import type { ApiClient } from '../network/apiClient'
import type { PageSender } from '../pageSender'
import type { Storage } from '../storage/storage'
import type { ToolStore } from '../tools/toolStore'
import { createSession } from './session'
import { createSyncEngine } from './syncEngine'
import { createTokenStore } from './tokenStore'

const googleClient = () => {
  const id = import.meta.env.MAIN_VITE_GOOGLE_CLIENT_ID
  const secret = import.meta.env.MAIN_VITE_GOOGLE_CLIENT_SECRET
  return id && secret ? { id, secret } : null
}

/** Sync needs the tools and the tools tell sync about changes, so the store is attached later. */
export const createDrive = (storage: Storage, page: PageSender, lock: AppLock, http: ApiClient) => {
  let store: ToolStore
  const session = createSession(
    http,
    googleClient(),
    createTokenStore(storage.googleToken, keychain),
    (url) => shell.openExternal(url)
  )
  const sync = createSyncEngine(
    http,
    session,
    () => store,
    // A locked app sends no data to the page.
    (state) => !lock.isLocked() && page(TO_RENDERER.syncChanged, state)
  )
  return {
    sync,
    attach: (tools: ToolStore) => {
      store = tools
    }
  }
}

export type Drive = ReturnType<typeof createDrive>
