import { TO_RENDERER } from '../../../shared/ipc'
import type { AppLock } from '../lock/appLock'
import type { PageSender } from '../pageSender'
import { createApiClient } from './apiClient'
import { createNetworkLog } from './networkLog'

export const createNetwork = (page: PageSender, lock: AppLock) => {
  const log = createNetworkLog((entry) => {
    if (!lock.isLocked()) page(TO_RENDERER.networkAdded, entry)
  })
  // Calls are only recorded under `pnpm dev`.
  const http = createApiClient(import.meta.env.DEV ? log.record : undefined)
  return { http, networkLog: log }
}
