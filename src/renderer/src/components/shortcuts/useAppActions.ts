import type { ShortcutId } from '../../../../shared/shortcuts'
import { useDrive } from '../../queries/drive'
import { useLock } from '../../queries/lock'
import { useSettings } from '../../queries/settings'
import { useTools } from '../../queries/tools'
import { useUiStore } from '../../stores/ui'

/** What each shortcut and menu entry does. */
export const useAppActions = (): Record<ShortcutId, () => void> => {
  const { openDialog, setPage, setSidebarOpen } = useUiStore.getState()
  const { startQueue, stopAll } = useTools()
  const { sync, syncNow } = useDrive()
  const { dark, update } = useSettings()
  const { state: lock, lockNow } = useLock()

  return {
    addTool: () => openDialog({ type: 'add-tool' }),
    addMcp: () => openDialog({ type: 'add-mcp' }),
    showShortcuts: () => openDialog({ type: 'shortcuts' }),
    startQueue: () => startQueue.mutate(),
    stopAll: () => stopAll.mutate(),
    toggleSidebar: () => setSidebarOpen(!useUiStore.getState().sidebarOpen),
    openSettings: () => setPage('settings'),
    openQuickLaunch: () => setPage('quick-launch'),
    openAutoRun: () => setPage('auto-run'),
    openMcp: () => setPage('mcp'),
    openDrive: () => setPage('drive'),
    syncNow: () => (sync?.connected ? syncNow.mutate() : setPage('drive')),
    toggleTheme: () => update({ theme: dark ? 'light' : 'dark' }),
    lockNow: () => (lock?.enabled ? lockNow.mutate() : setPage('settings')),
    hideWindow: () => void window.api.window.close()
  }
}
