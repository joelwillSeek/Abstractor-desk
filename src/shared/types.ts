import { DEFAULT_SHORTCUTS, type Shortcuts } from './shortcuts'

export const PLATFORMS = ['macos', 'linux', 'windows'] as const
export type Platform = (typeof PLATFORMS)[number]
export type Commands = Record<Platform, string>

export type ToolKind = 'tool' | 'mcp'
export type Transport = 'stdio' | 'http'
export type Trigger = 'off' | 'launch' | 'schedule'
export const CADENCES = ['daily', 'weekdays', 'hourly', 'once'] as const
export type Cadence = (typeof CADENCES)[number]

export interface Schedule {
  time: string
  cadence: Cadence
  /** Local date (YYYY-MM-DD) for a one-off run. */
  date: string | null
}

export interface ToolInput {
  name: string
  kind: ToolKind
  presetId: string | null
  commands: Commands
  stopCommands: Commands
  port: number | null
  transport: Transport | null
  trigger: Trigger
  schedule: Schedule | null
}

export interface Tool extends ToolInput {
  id: string
  createdAt: string
  updatedAt: string
  /** True when an agent made the last save. The next save by the user clears it. */
  changedByAgent: boolean
}

export interface ToolView extends Tool {
  /** True when the command came from another device and was not approved here. */
  needsApproval: boolean
}

export interface ToolData {
  schemaVersion: number
  items: Tool[]
  /** Deleted tool ids and when they were deleted, so sync does not revive them. */
  deleted: Record<string, string>
  order: string[]
  orderUpdatedAt: string
}

export interface ToolStatus {
  state: 'stopped' | 'starting' | 'running' | 'completed' | 'failed'
  message?: string
}
export type Statuses = Record<string, ToolStatus>

export const THEMES = ['system', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]
export const ACCENTS = ['slate', 'teal', 'indigo', 'rose'] as const
export type Accent = (typeof ACCENTS)[number]
export const PAGES = ['quick-launch', 'auto-run', 'mcp', 'drive', 'settings'] as const
/** Pages the app can open on. */
export type StartPage = (typeof PAGES)[number]
/** 'network' exists only in development. */
export type Page = StartPage | 'updates' | 'network'
export const AUTO_LOCK_MINUTES = [0, 1, 5, 15, 30, 60] as const

export interface Settings {
  theme: Theme
  accent: Accent
  startPage: StartPage
  showStats: boolean
  animations: boolean
  /** Minutes without input before the app locks. 0 means never. */
  autoLockMinutes: number
  shortcuts: Shortcuts
  /** True once the shortcut list was shown on first start. */
  seenShortcuts: boolean
  /** Look for a new release each time the app opens. */
  checkUpdates: boolean
  /** The GitHub repository whose releases are checked, as `owner/name`. */
  updateRepo: string
  /** Draw the app's own title bar. Off by default: the system's looks at home. */
  customTitleBar: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  accent: 'slate',
  startPage: 'quick-launch',
  showStats: true,
  animations: true,
  autoLockMinutes: 15,
  shortcuts: DEFAULT_SHORTCUTS,
  seenShortcuts: false,
  checkUpdates: true,
  updateRepo: 'joelwillSeek/Abstractor-desk',
  customTitleBar: false
}

/** Settings as they are saved and synced, with the time of the last change. */
export type StampedSettings = Settings & { updatedAt: string }
/**
 * The settings every device shares. These stay on each device: seeing the welcome list, the title
 * bar (it suits one system and not another), and the update repository (whoever could change it
 * through Drive could point you at their own installer).
 */
export type SyncedSettings = Omit<StampedSettings, 'seenShortcuts' | 'updateRepo' | 'customTitleBar'>

/** The lock as it travels through Drive. A null password means the lock was turned off. */
export interface SyncedLock {
  updatedAt: string
  password: { passwordSalt: string; passwordHash: string } | null
}

export interface LockState {
  enabled: boolean
  locked: boolean
  /** False when the system has no keychain to protect the stored password. */
  secureStore: boolean
}

export type RunTrigger = 'manual' | 'launch' | 'schedule'

export interface LogRecord {
  time: string
  runId: string
  type: 'event' | 'stdout' | 'stderr'
  text: string
  trigger?: RunTrigger
}

/** The connection agents use. The token is shown so it can be copied into the agent. */
export interface AgentState {
  url: string
  token: string
  error: string | null
}

/** What is kept on Drive. Shared by all devices, so one does not put back what another removed. */
export interface SyncChoices {
  tools: boolean
  settings: boolean
  lock: boolean
  updatedAt: string
}
export type SyncChoice = Exclude<keyof SyncChoices, 'updatedAt'>

/** How a sync ended: something moved, nothing to do, or it did not work. */
export type SyncResult = 'synced' | 'current' | 'failed'

export interface SyncState {
  choices: SyncChoices
  configured: boolean
  connected: boolean
  account: { name: string; email: string } | null
  syncing: boolean
  lastSyncedAt: string | null
  error: string | null
  /** False when the sign-in cannot be stored safely and is lost on restart. */
  remembered: boolean
}

export type ExportFormat = 'markdown' | 'text'
export type ExportAction = 'copy' | 'save'

/** One HTTP call, for the development network log. Secrets are already removed. */
export interface NetworkEntry {
  id: string
  time: string
  method: string
  url: string
  query: string
  requestHeaders: string
  requestBody: string
  /** Null when no response arrived. */
  status: number | null
  durationMs: number
  responseHeaders: string
  responseBody: string
  error: string | null
}

export interface UpdateState {
  /** The version running now. */
  current: string
  /** The newest release, once one was found. */
  latest: string | null
  available: boolean
  notes: string
  checking: boolean
  checkedAt: string | null
  error: string | null
  /** This kind of package can update itself to the release found. */
  canInstall: boolean
  /** Download percent while installing, otherwise null. */
  progress: number | null
}

/** Text sizes from the system, in pixels. A missing one was not found. */
export interface FontSizes {
  general?: number
  small?: number
  menu?: number
  fixed?: number
}
