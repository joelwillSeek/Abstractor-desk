import { app, shell } from 'electron'
import { TO_RENDERER } from '../../../shared/ipc'
import type { AppLock } from '../lock/appLock'
import type { ApiClient } from '../network/apiClient'
import type { PageSender } from '../pageSender'
import type { SettingsStore } from '../storage/settingsStore'
import { createInstaller } from './installer'
import { createUpdateChecker } from './updateChecker'

export const createUpdates = (
  http: ApiClient,
  page: PageSender,
  lock: AppLock,
  settings: SettingsStore
) =>
  createUpdateChecker(
    http,
    app.getVersion(),
    () => settings.get().updateRepo,
    (url) => shell.openExternal(url),
    // A locked app sends no data to the page.
    (state) => !lock.isLocked() && page(TO_RENDERER.updatesChanged, state),
    createInstaller()
  )
