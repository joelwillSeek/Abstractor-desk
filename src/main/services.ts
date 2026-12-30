// Builds the services and connects them to each other and to the window.
import { join } from 'node:path'
import { app, nativeTheme, shell, type BrowserWindow } from 'electron'
import { CHANNELS } from '../shared/ipc'
import { toPlatform } from '../shared/platform'
import { createActivityLog } from './services/activityLog'
import { createAppLock } from './services/appLock'
import { startAutoLock } from './services/autoLock'
import { createSession } from './services/drive/session'
import { createSyncEngine } from './services/drive/syncEngine'
import { createTokenStore } from './services/drive/tokenStore'
import { keychain } from './services/keychain'
import { createProcessRunner } from './services/processRunner'
import { startScheduler } from './services/scheduler'
import { createSettingsStore } from './services/settingsStore'
import { createToolActions } from './services/toolActions'
import { createToolStore, type ToolStore } from './services/toolStore'

const googleClient = () => {
  const id = import.meta.env.MAIN_VITE_GOOGLE_CLIENT_ID
  const secret = import.meta.env.MAIN_VITE_GOOGLE_CLIENT_SECRET
  return id && secret ? { id, secret } : null
}

export const createServices = async (win: () => BrowserWindow) => {
  const folder = app.getPath('userData')
  const push = (channel: string, ...args: unknown[]) => {
    const target = win()
    if (target && !target.isDestroyed()) target.webContents.send(channel, ...args)
  }
  const lock = await createAppLock(join(folder, 'lock.json'), keychain, (state) =>
    push(CHANNELS.lockChanged, state)
  )
  // A locked app sends no data to the page.
  const send = (channel: string, ...args: unknown[]) => {
    if (!lock.isLocked()) push(channel, ...args)
  }
  // The renderer follows the theme through the prefers-color-scheme media query.
  const settings = await createSettingsStore(join(folder, 'settings.json'), ({ theme }) => {
    nativeTheme.themeSource = theme
  })

  const log = createActivityLog(join(folder, 'logs'), (toolId, records) =>
    send(CHANNELS.logsAppended, toolId, records)
  )
  const session = createSession(
    googleClient(),
    createTokenStore(join(folder, 'google-token'), keychain),
    (url) => shell.openExternal(url)
  )
  let store!: ToolStore
  const sync = createSyncEngine(
    session,
    () => store,
    (state) => send(CHANNELS.syncChanged, state)
  )
  store = await createToolStore(folder, {
    onChange: () => {
      send(CHANNELS.toolsChanged)
      void runner.probe()
    },
    onLocalChange: () => sync.scheduleSoon()
  })
  const runner = createProcessRunner({
    platform: toPlatform(process.platform),
    log,
    tools: () => store.list(),
    isApproved: (tool) => !store.needsApproval(tool),
    onStatus: (statuses) => send(CHANNELS.toolsStatus, statuses)
  })
  const actions = createToolActions(store, runner, log)

  let stopScheduler = () => {}
  let stopAutoLock = () => {}

  /** Begins the background work: schedules, auto-run and sync. */
  const start = async () => {
    stopScheduler = startScheduler(
      () => store.list(),
      (id) => void actions.autoStart(id, 'schedule')
    )
    stopAutoLock = startAutoLock(lock, () => settings.get().autoLockMinutes)
    await runner.probe()
    actions.startQueue('launch')
    void sync.start()
  }

  /** Ends the background work and every process we started. */
  const stop = async () => {
    stopScheduler()
    stopAutoLock()
    sync.dispose()
    await runner.dispose()
  }

  return { log, sync, store, runner, actions, settings, lock, start, stop }
}

export type Services = Awaited<ReturnType<typeof createServices>>
