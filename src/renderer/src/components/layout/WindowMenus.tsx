import { comboLabel, type ShortcutId } from '../../../../shared/shortcuts'
import { useLock } from '../../queries/lock'
import { useSettings } from '../../queries/settings'
import { useAppActions } from '../shortcuts/useAppActions'
import { Menu, type MenuItem } from '../ui/Menu'

export const WindowMenus = () => {
  const actions = useAppActions()
  const { settings, update } = useSettings()
  const locks = useLock().state?.enabled

  /** A menu entry for an action that can have a shortcut. */
  const entry = (id: ShortcutId, label: string, icon: string): MenuItem => ({
    label,
    icon,
    hint: comboLabel(settings.shortcuts[id], window.api.window.os === 'darwin'),
    onSelect: actions[id]
  })

  const menus: Record<string, MenuItem[]> = {
    File: [
      entry('addTool', 'Add Tool', 'add'),
      entry('addMcp', 'Add MCP Server', 'hub'),
      entry('openSettings', 'Settings', 'settings'),
      ...(locks ? [entry('lockNow', 'Lock now', 'lock')] : []),
      entry('hideWindow', 'Hide to tray', 'close'),
      { label: 'Quit', icon: 'power_settings_new', onSelect: () => void window.api.window.quit() }
    ],
    Tools: [
      entry('startQueue', 'Start Auto-Run Queue', 'bolt'),
      entry('stopAll', 'Stop All', 'stop')
    ],
    View: [
      entry('toggleSidebar', 'Toggle sidebar', 'dock_to_left'),
      { label: 'Light theme', icon: 'light_mode', onSelect: () => update({ theme: 'light' }) },
      { label: 'Dark theme', icon: 'dark_mode', onSelect: () => update({ theme: 'dark' }) },
      { label: 'System theme', icon: 'computer', onSelect: () => update({ theme: 'system' }) }
    ],
    Help: [
      entry('showShortcuts', 'Keyboard shortcuts', 'keyboard'),
      {
        label: 'Open log folder',
        icon: 'folder_open',
        onSelect: () => void window.api.logs.openFolder()
      }
    ]
  }

  return (
    <nav aria-label="Window menu" className="flex items-center gap-1">
      {Object.entries(menus).map(([name, items]) => (
        <Menu
          key={name}
          group="window-menu"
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
