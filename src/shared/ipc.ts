import type { ShortcutId } from './shortcuts'
import type {
  AgentState,
  LockState,
  ExportAction,
  ExportFormat,
  LogRecord,
  NetworkEntry,
  Settings,
  Statuses,
  SyncChoice,
  SyncResult,
  SyncState,
  UpdateState,
  ToolInput,
  ToolView,
  FontSizes
} from './types'

/** Requests the page sends to main (`invoke` / `handle`). Each gets a reply. */
export const TO_SYSTEM = {
  windowMinimize: 'window:minimize',
  windowToggleMaximize: 'window:toggle-maximize',
  windowClose: 'window:close',
  windowQuit: 'window:quit',
  windowFontSizes: 'window:font-sizes',
  windowIsMaximized: 'window:is-maximized',
  toolsList: 'tools:list',
  toolsSave: 'tools:save',
  toolsRemove: 'tools:remove',
  toolsReorder: 'tools:reorder',
  toolsApprove: 'tools:approve',
  toolsStart: 'tools:start',
  toolsStop: 'tools:stop',
  toolsStopAll: 'tools:stop-all',
  toolsStartQueue: 'tools:start-queue',
  toolsStatuses: 'tools:statuses',
  toolsOpenPort: 'tools:open-port',
  sudoState: 'sudo:state',
  sudoUnlock: 'sudo:unlock',
  sudoForget: 'sudo:forget',
  agentState: 'agent:state',
  agentResetToken: 'agent:reset-token',
  agentCopy: 'agent:copy',
  settingsGet: 'settings:get',
  settingsSet: 'settings:set',
  lockState: 'lock:state',
  lockSetPassword: 'lock:set-password',
  lockDisable: 'lock:disable',
  lockNow: 'lock:now',
  lockUnlock: 'lock:unlock',
  syncState: 'sync:state',
  syncConnect: 'sync:connect',
  syncDisconnect: 'sync:disconnect',
  syncNow: 'sync:now',
  syncSetChoice: 'sync:set-choice',
  networkList: 'network:list',
  networkClear: 'network:clear',
  networkExport: 'network:export',
  updatesState: 'updates:state',
  updatesCheck: 'updates:check',
  updatesOpen: 'updates:open',
  updatesInstall: 'updates:install',
  logsRead: 'logs:read',
  logsClear: 'logs:clear',
  logsOpenFolder: 'logs:open-folder',
  logsCopy: 'logs:copy'
} as const

/** News main pushes to the page (`send` / `on`). No reply. */
export const TO_RENDERER = {
  windowMaximized: 'window:maximized',
  menuAction: 'window:menu-action',
  toolsChanged: 'tools:changed',
  settingsChanged: 'settings:changed',
  toolsStatus: 'tools:status',
  lockChanged: 'lock:changed',
  syncChanged: 'sync:changed',
  networkAdded: 'network:added',
  updatesChanged: 'updates:changed',
  logsAppended: 'logs:appended',
  sudoNeeded: 'sudo:needed'
} as const

export type SystemChannel = (typeof TO_SYSTEM)[keyof typeof TO_SYSTEM]
export type RendererChannel = (typeof TO_RENDERER)[keyof typeof TO_RENDERER]

export type Unsubscribe = () => void

export interface WindowApi {
  /** Node's process.platform. */
  os: string
  minimize(): Promise<void>
  toggleMaximize(): Promise<void>
  close(): Promise<void>
  quit(): Promise<void>
  isMaximized(): Promise<boolean>
  fontSizes(): Promise<FontSizes>
  onMaximizedChange(callback: (maximized: boolean) => void): Unsubscribe
  /** An entry of the system menu bar was chosen. */
  onMenuAction(callback: (action: ShortcutId) => void): Unsubscribe
}

export interface ToolsApi {
  list(): Promise<ToolView[]>
  save(input: ToolInput, id?: string): Promise<void>
  remove(id: string): Promise<void>
  reorder(ids: string[]): Promise<void>
  /** `updatedAt` is the version the user reviewed. */
  approve(id: string, updatedAt: string): Promise<void>
  start(id: string): Promise<void>
  stop(id: string): Promise<void>
  stopAll(): Promise<void>
  /** Starts every auto-run tool and returns how many were started. */
  startQueue(): Promise<number>
  statuses(): Promise<Statuses>
  openPort(id: string): Promise<void>
  onChanged(callback: () => void): Unsubscribe
  onStatus(callback: (statuses: Statuses) => void): Unsubscribe
}

export interface SettingsApi {
  /** Sync brought new settings. */
  onChanged(callback: () => void): Unsubscribe
  get(): Promise<Settings>
  set(settings: Settings): Promise<void>
}

export interface LockApi {
  state(): Promise<LockState>
  /** `current` is required when a password is already set. */
  setPassword(next: string, current?: string): Promise<void>
  disable(current: string): Promise<void>
  now(): Promise<void>
  unlock(password: string): Promise<void>
  onChanged(callback: (state: LockState) => void): Unsubscribe
}

export interface SudoApi {
  /** True while the administrator password is held. */
  remembered: () => Promise<boolean>
  /** False when the password is wrong. */
  unlock: (password: string) => Promise<boolean>
  forget: () => Promise<void>
  /** A command asked for the password and was not given it. */
  onNeeded: (callback: (toolId: string, action: 'start' | 'stop') => void) => () => void
}

export interface AgentApi {
  state: () => Promise<AgentState>
  resetToken: () => Promise<AgentState>
  /** Puts what an agent needs to connect on the clipboard. */
  copy: (what: 'message' | 'json' | 'plain') => Promise<void>
}

export interface SyncApi {
  /** Turning a part off removes it from Drive. Every device keeps its copy. */
  setChoice(choice: SyncChoice, on: boolean): Promise<void>
  state(): Promise<SyncState>
  connect(): Promise<void>
  disconnect(): Promise<void>
  now(): Promise<SyncResult>
  onChanged(callback: (state: SyncState) => void): Unsubscribe
}

/** Answered only in development builds. */
export interface NetworkApi {
  list(): Promise<NetworkEntry[]>
  clear(): Promise<void>
  /** Copies or saves one call, or all of them when no id is given. */
  export(format: ExportFormat, action: ExportAction, id?: string): Promise<void>
  onAdded(callback: (entry: NetworkEntry) => void): Unsubscribe
}

export interface UpdatesApi {
  state(): Promise<UpdateState>
  check(): Promise<UpdateState>
  /** Opens the release found, in the browser. */
  openRelease(): Promise<void>
  /** Downloads the release and restarts into it. */
  install(): Promise<void>
  onChanged(callback: (state: UpdateState) => void): Unsubscribe
}

export interface LogsApi {
  read(toolId: string): Promise<LogRecord[]>
  clear(toolId: string): Promise<void>
  openFolder(): Promise<void>
  copy(text: string): Promise<void>
  onAppended(callback: (toolId: string, records: LogRecord[]) => void): Unsubscribe
}

export interface Api {
  window: WindowApi
  tools: ToolsApi
  settings: SettingsApi
  sync: SyncApi
  agent: AgentApi
  sudo: SudoApi
  lock: LockApi
  network: NetworkApi
  updates: UpdatesApi
  logs: LogsApi
}
