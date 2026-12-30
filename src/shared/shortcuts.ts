// The keyboard shortcuts. "Mod" is Cmd on macOS and Ctrl elsewhere.
export const SHORTCUT_ACTIONS = [
  { id: 'addTool', label: 'Add a tool', keys: 'Mod+N', common: true },
  { id: 'startQueue', label: 'Start the auto-run queue', keys: 'Mod+Enter', common: true },
  { id: 'stopAll', label: 'Stop all tools', keys: 'Mod+Shift+S', common: true },
  { id: 'toggleSidebar', label: 'Show or hide the sidebar', keys: 'Mod+B', common: true },
  { id: 'openSettings', label: 'Open Settings', keys: 'Mod+,', common: true },
  { id: 'lockNow', label: 'Lock the app', keys: 'Mod+L', common: true },
  { id: 'showShortcuts', label: 'Show these shortcuts', keys: 'Mod+/', common: true },
  { id: 'addMcp', label: 'Add an MCP server', keys: 'Mod+Shift+N', common: false },
  { id: 'openQuickLaunch', label: 'Go to Quick Launch', keys: 'Mod+1', common: false },
  { id: 'openAutoRun', label: 'Go to Auto Run', keys: 'Mod+2', common: false },
  { id: 'openMcp', label: 'Go to MCP Servers', keys: 'Mod+3', common: false },
  { id: 'openDrive', label: 'Go to Google Drive', keys: 'Mod+4', common: false },
  { id: 'syncNow', label: 'Sync with Google Drive', keys: 'Mod+Shift+Y', common: false },
  { id: 'toggleTheme', label: 'Switch light and dark', keys: 'Mod+Shift+L', common: false },
  { id: 'hideWindow', label: 'Hide to the tray', keys: 'Mod+W', common: false }
] as const

export type ShortcutId = (typeof SHORTCUT_ACTIONS)[number]['id']
/** An empty string means the action has no shortcut. */
export type Shortcuts = Record<ShortcutId, string>

export const DEFAULT_SHORTCUTS = Object.fromEntries(
  SHORTCUT_ACTIONS.map((action) => [action.id, action.keys])
) as Shortcuts

/** Editing keys that must keep working in text fields. */
const RESERVED = new Set(['Mod+A', 'Mod+C', 'Mod+V', 'Mod+X', 'Mod+Z', 'Mod+Shift+Z'])

const NAMED: Record<string, string> = { Comma: ',', Period: '.', Slash: '/', Minus: '-' }

export interface KeyPress {
  key: string
  code: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
}

/** The shortcut a key press stands for, or null when it cannot be one. */
export const toCombo = (press: KeyPress, mac: boolean): string | null => {
  if (['Control', 'Meta', 'Alt', 'Shift', 'AltGraph'].includes(press.key)) return null
  const mod = mac ? press.metaKey : press.ctrlKey
  // Without Ctrl, Cmd or Alt a shortcut would fire while typing. Function keys are fine.
  if (!mod && !press.altKey && !/^F\d{1,2}$/.test(press.code)) return null
  const key = /^[a-z]$/i.test(press.key)
    ? press.key.toUpperCase()
    : (NAMED[press.code] ?? press.code.replace(/^(Key|Digit|Numpad)/, ''))
  const combo = [mod && 'Mod', press.altKey && 'Alt', press.shiftKey && 'Shift', key]
    .filter(Boolean)
    .join('+')
  return RESERVED.has(combo) ? null : combo
}

export const comboLabel = (combo: string, mac: boolean) =>
  combo.replace('Mod', mac ? '⌘' : 'Ctrl').replaceAll('+', ' + ')
