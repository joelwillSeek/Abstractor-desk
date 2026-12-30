import { useLock } from '../../queries/lock'
import { useSettings } from '../../queries/settings'
import { useTools } from '../../queries/tools'
import { useUiStore } from '../../stores/ui'
import { Menu, type MenuItem } from '../ui/Menu'

export const WindowMenus = () => {
  const openDialog = useUiStore((state) => state.openDialog)
  const sidebarOpen = useUiStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen)
  const { startQueue, stopAll } = useTools()
  const { update } = useSettings()
  const { state: lock, lockNow } = useLock()
  const setPage = useUiStore((state) => state.setPage)

  const menus: Record<string, MenuItem[]> = {
    File: [
      { label: 'Add Tool', icon: 'add', onSelect: () => openDialog({ type: 'add-tool' }) },
      { label: 'Add MCP Server', icon: 'hub', onSelect: () => openDialog({ type: 'add-mcp' }) },
      { label: 'Settings', icon: 'settings', onSelect: () => setPage('settings') },
      ...(lock?.enabled
        ? [{ label: 'Lock now', icon: 'lock', onSelect: () => lockNow.mutate() }]
        : []),
      { label: 'Hide to tray', icon: 'close', onSelect: () => void window.api.window.close() },
      { label: 'Quit', icon: 'power_settings_new', onSelect: () => void window.api.window.quit() }
    ],
    Tools: [
      { label: 'Start Auto-Run Queue', icon: 'bolt', onSelect: () => startQueue.mutate() },
      { label: 'Stop All', icon: 'stop', onSelect: () => stopAll.mutate() }
    ],
    View: [
      { label: 'Toggle sidebar', icon: 'dock_to_left', onSelect: () => setSidebarOpen(!sidebarOpen) },
      { label: 'Light theme', icon: 'light_mode', onSelect: () => update({ theme: 'light' }) },
      { label: 'Dark theme', icon: 'dark_mode', onSelect: () => update({ theme: 'dark' }) },
      { label: 'System theme', icon: 'computer', onSelect: () => update({ theme: 'system' }) }
    ],
    Help: [{ label: 'Open log folder', icon: 'folder_open', onSelect: () => void window.api.logs.openFolder() }]
  }

  return (
    <nav aria-label="Window menu" className="flex items-center gap-1">
      {Object.entries(menus).map(([name, items]) => (
        <Menu
          key={name}
          items={items}
          trigger={(props) => (
            <button
              type="button"
              className="rounded-sm px-2 py-1 text-label-sm text-on-surface-variant hover:bg-hover hover:text-on-surface"
              {...props}
            >
              {name}
            </button>
          )}
        />
      ))}
    </nav>
  )
}
