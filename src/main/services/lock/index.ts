import { TO_RENDERER } from '../../../shared/ipc'
import type { PageSender } from '../pageSender'
import type { Storage } from '../storage/storage'
import { createAppLock } from './appLock'
import { keychain } from './keychain'

export const createLock = (storage: Storage, page: PageSender) =>
  createAppLock(
    storage.lock,
    keychain,
    (state) => page(TO_RENDERER.lockChanged, state),
    !import.meta.env.DEV
  )
