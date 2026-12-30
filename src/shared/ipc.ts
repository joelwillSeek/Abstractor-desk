import type {
  LockState,
  LogRecord,
  Settings,
  Statuses,
  SyncState,
  ToolInput,
  ToolView
} from './types'

export const CHANNELS = {
  windowMinimize: 'window:minimize',
  windowToggleMaximize: 'window:toggle-maximize',
  windowClose: 'window:close',
  windowQuit: 'window:quit',
  windowIsMaximized: 'window:is-maximized',
  windowMaximized: 'window:maximized',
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
  toolsChanged: 'tools:changed',
  toolsStatus: 'tools:status',
  settingsGet: 'settings:get',
  settingsSet: 'settings:set',
  lockState: 'lock:state',
  lockSetPassword: 'lock:set-password',
  lockDisable: 'lock:disable',
  lockNow: 'lock:now',
  lockUnlock: 'lock:unlock',
  lockChanged: 'lock:changed',
  syncState: 'sync:state',
  syncConnect: 'sync:connect',
  syncDisconnect: 'sync:disconnect',
  syncNow: 'sync:now',
  syncChanged: 'sync:changed',
  logsRead: 'logs:read',
  logsClear: 'logs:clear',
  logsOpenFolder: 'logs:open-folder',
  logsCopy: 'logs:copy',
  logsAppended: 'logs:appended'
} as const

export type Unsubscribe = () => void

export interface WindowApi {
  /** Node's process.platform. */
  os: string
  minimize(): Promise<void>
  toggleMaximize(): Promise<void>
  close(): Promise<void>
  quit(): Promise<void>
  isMaximized(): Promise<boolean>
  onMaximizedChange(callback: (maximized: boolean) => void): Unsubscribe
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

export interface SyncApi {
  state(): Promise<SyncState>
  connect(): Promise<void>
  disconnect(): Promise<void>
  now(): Promise<void>
  onChanged(callback: (state: SyncState) => void): Unsubscribe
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
  lock: LockApi
  logs: LogsApi
}
