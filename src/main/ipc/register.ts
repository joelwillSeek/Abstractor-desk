import { registerAgentHandlers } from './agent'
import { registerSudoHandlers } from './sudo'
import type { BrowserWindow } from 'electron'
import type { Services } from '../services'
import { createHandle } from './handle'
import { registerLockHandlers } from './lock'
import { registerLogHandlers } from './logs'
import { registerNetworkHandlers } from './network'
import { registerSettingsHandlers } from './settings'
import { registerSyncHandlers } from './sync'
import { registerToolHandlers } from './tools'
import { registerUpdateHandlers } from './updates'
import { registerWindowHandlers } from './window'

/** Connects every request from the page to the service that answers it. */
export const registerIpc = (win: () => BrowserWindow, services: Services) => {
  const { log, sync, store, runner, actions, settings, lock, networkLog, updates, agent, sudo } = services
  const handle = createHandle(win, lock.isLocked)

  registerWindowHandlers(handle, win)
  registerToolHandlers(handle, store, runner, actions)
  registerAgentHandlers(handle, agent)
  registerSudoHandlers(handle, sudo)
  registerSyncHandlers(handle, sync)
  registerLogHandlers(handle, log)
  registerSettingsHandlers(handle, settings)
  registerLockHandlers(handle, lock)
  registerUpdateHandlers(handle, updates)
  if (import.meta.env.DEV) registerNetworkHandlers(handle, networkLog)
}
