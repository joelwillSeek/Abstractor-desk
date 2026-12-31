// The system's own menu bar. Used unless the custom title bar, which has menus of its own, is on.
import { app, Menu, type MenuItemConstructorOptions } from 'electron'
import type { ShortcutId } from '../../shared/shortcuts'
import type { Settings, Theme } from '../../shared/types'

interface Handlers {
  /** Asks the page to do what the same shortcut does. */
  run: (action: ShortcutId) => void
  setTheme: (theme: Theme) => void
  openLogs: () => Promise<unknown>
}

export const setAppMenu = (settings: Settings, { run, setTheme, openLogs }: Handlers) => {
  const mac = process.platform === 'darwin'
  // macOS always has its menu bar. Elsewhere the custom title bar replaces it.
  if (settings.customTitleBar && !mac) return Menu.setApplicationMenu(null)

  const entry = (action: ShortcutId, label: string): MenuItemConstructorOptions => ({
    label,
    accelerator: toAccelerator(settings.shortcuts[action]),
    // Shown only: the page already listens for the keys, and would otherwise act twice.
    registerAccelerator: false,
    click: () => run(action)
  })
  const theme = (value: Theme, label: string): MenuItemConstructorOptions => ({
    label,
    type: 'radio',
    checked: settings.theme === value,
    click: () => setTheme(value)
  })

  const menus: MenuItemConstructorOptions[] = [
    {
      label: '&File',
      submenu: [
        entry('addTool', 'Add Tool'),
        entry('addMcp', 'Add MCP Server'),
        { type: 'separator' },
        entry('openSettings', 'Settings'),
        entry('lockNow', 'Lock Now'),
        { type: 'separator' },
        entry('hideWindow', 'Hide to Tray'),
        { label: 'Quit', click: () => app.quit() }
      ]
    },
    // Copy and paste need this menu on macOS.
    ...(mac ? [{ role: 'editMenu' } as const] : []),
    {
      label: '&Tools',
      submenu: [
        entry('startQueue', 'Start Auto-Run Queue'),
        entry('stopAll', 'Stop All'),
        entry('syncNow', 'Sync Now')
      ]
    },
    {
      label: '&View',
      submenu: [
        entry('toggleSidebar', 'Toggle Sidebar'),
        { type: 'separator' },
        theme('light', 'Light Theme'),
        theme('dark', 'Dark Theme'),
        theme('system', 'System Theme')
      ]
    },
    {
      label: '&Help',
      submenu: [
        entry('showShortcuts', 'Keyboard Shortcuts'),
        { label: 'Open Log Folder', click: () => void openLogs() }
      ]
    }
  ]
  const template = mac ? [{ role: 'appMenu' } as const, ...menus] : menus
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))

  function toAccelerator(combo: string) {
    return combo ? combo.replace('Mod', 'CmdOrCtrl').replace('Arrow', '') : undefined
  }
}
