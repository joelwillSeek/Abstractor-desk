import type { Drive } from './drive'
import type { AppLock } from './lock/appLock'
import { startAutoLock } from './lock/autoLock'
import type { SettingsStore } from './storage/settingsStore'
import type { Tools } from './tools'
import { startScheduler } from './tools/scheduler'
import type { UpdateChecker } from './updates/updateChecker'

interface Parts {
  lock: AppLock
  settings: SettingsStore
  drive: Drive
  tools: Tools
  updates: UpdateChecker
}

/** The work that goes on while the app is open: schedules, auto-run, auto-lock, sync and updates. */
export const createBackground = ({ lock, settings, drive, tools, updates }: Parts) => {
  const { store, runner, actions } = tools
  let stopScheduler = () => {}
  let stopAutoLock = () => {}

  return {
    async start() {
      stopScheduler = startScheduler(
        () => store.list(),
        (id) => void actions.autoStart(id, 'schedule')
      )
      stopAutoLock = startAutoLock(lock, () => settings.get().autoLockMinutes)
      await runner.probe()
      actions.startQueue('launch')
      void drive.sync.start()
      if (settings.get().checkUpdates) void updates.check()
    },

    /** Also ends every process we started. */
    async stop() {
      stopScheduler()
      stopAutoLock()
      drive.sync.dispose()
      await runner.dispose()
    }
  }
}
