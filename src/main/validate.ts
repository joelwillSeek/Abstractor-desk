// Checks everything that comes from outside the main process: IPC, disk and Drive.
import {
  ACCENTS,
  AUTO_LOCK_MINUTES,
  CADENCES,
  DEFAULT_SETTINGS,
  PAGES,
  THEMES,
  PLATFORMS,
  type Commands,
  type Schedule,
  type Settings,
  type StampedSettings,
  type SyncChoice,
  type SyncChoices,
  type SyncedLock,
  type SyncedSettings,
  type Tool,
  type ToolData,
  type ToolInput
} from '../shared/types'
import { SHORTCUT_ACTIONS, type Shortcuts } from '../shared/shortcuts'

export const SCHEMA_VERSION = 1

const fail = (what: string): never => {
  throw new Error(`Invalid ${what}`)
}

const record = (value: unknown, what: string): Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : fail(what)

const text = (value: unknown, what: string, max: number): string =>
  typeof value === 'string' && value.length <= max && !value.includes('\0') ? value : fail(what)

export const oneOf = <T extends string>(value: unknown, options: readonly T[], what: string): T =>
  options.find((option) => option === value) ?? fail(what)

const isoDate = (value: unknown, what: string) => {
  const date = text(value, what, 40)
  return Number.isNaN(Date.parse(date)) ? fail(what) : date
}

/** Ids become log file names, so only safe characters are allowed. */
export const parseId = (value: unknown): string =>
  typeof value === 'string' && /^[a-z0-9-]{1,64}$/.test(value) ? value : fail('id')

export const parseIds = (value: unknown): string[] =>
  Array.isArray(value) && value.length <= 1000 ? value.map(parseId) : fail('id list')

const parseCommands = (value: unknown): Commands => {
  const source = record(value, 'commands')
  const entries = PLATFORMS.map((p) => [p, text(source[p], 'command', 4000).trim()])
  return Object.fromEntries(entries) as Commands
}

const parseSchedule = (value: unknown): Schedule => {
  const source = record(value, 'schedule')
  const time = text(source.time, 'time', 5)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) fail('time')
  return {
    time,
    cadence: oneOf(source.cadence, CADENCES, 'cadence'),
    date: source.date == null ? null : text(source.date, 'date', 10)
  }
}

const parsePort = (value: unknown): number | null => {
  if (value === null) return null
  return Number.isInteger(value) && (value as number) > 0 && (value as number) < 65536
    ? (value as number)
    : fail('port')
}

export const parseAgentSettings = (value: unknown) => {
  const source = record(value, 'agent settings')
  return {
    token: source.token == null ? null : text(source.token, 'token', 2000)
  }
}

export const parseToolInput = (value: unknown): ToolInput => {
  const source = record(value, 'tool')
  const name = text(source.name, 'name', 100).trim()
  const commands = parseCommands(source.commands)
  if (!name) fail('name')
  if (!PLATFORMS.some((p) => commands[p])) fail('commands: at least one is required')
  const trigger = oneOf(source.trigger, ['off', 'launch', 'schedule'] as const, 'trigger')
  return {
    name,
    commands,
    trigger,
    kind: oneOf(source.kind, ['tool', 'mcp'] as const, 'kind'),
    presetId: source.presetId == null ? null : parseId(source.presetId),
    stopCommands: parseCommands(source.stopCommands),
    port: parsePort(source.port),
    transport:
      source.transport == null
        ? null
        : oneOf(source.transport, ['stdio', 'http'] as const, 'transport'),
    schedule: trigger === 'schedule' ? parseSchedule(source.schedule) : null
  }
}

const parseTool = (value: unknown): Tool => {
  const source = record(value, 'tool')
  return {
    ...parseToolInput(source),
    id: parseId(source.id),
    createdAt: isoDate(source.createdAt, 'createdAt'),
    updatedAt: isoDate(source.updatedAt, 'updatedAt'),
    changedByAgent: source.changedByAgent === true
  }
}

export const emptyToolData = (): ToolData => ({
  schemaVersion: SCHEMA_VERSION,
  items: [],
  deleted: {},
  order: [],
  orderUpdatedAt: new Date(0).toISOString()
})

export const parseToolData = (value: unknown): ToolData => {
  const source = record(value, 'data file')
  if (typeof source.schemaVersion !== 'number') fail('schemaVersion')
  if ((source.schemaVersion as number) > SCHEMA_VERSION) {
    throw new Error('This data was written by a newer version of Abstractor. Update the app.')
  }
  if (!Array.isArray(source.items) || source.items.length > 1000) fail('items')
  const deleted = Object.entries(record(source.deleted, 'deleted list')).map(([id, date]) => [
    parseId(id),
    isoDate(date, 'deletion date')
  ])
  return {
    schemaVersion: SCHEMA_VERSION,
    items: (source.items as unknown[]).map(parseTool),
    deleted: Object.fromEntries(deleted),
    order: parseIds(source.order),
    orderUpdatedAt: isoDate(source.orderUpdatedAt, 'order date')
  }
}

const parseShortcuts = (value: unknown): Shortcuts => {
  const source = record(value, 'shortcuts')
  const entries = SHORTCUT_ACTIONS.map(({ id, keys }) => {
    const combo = text(source[id] ?? keys, 'shortcut', 40)
    return [id, /^((Mod|Alt|Shift)\+)*[^+]*$/.test(combo) ? combo : fail('shortcut')]
  })
  return Object.fromEntries(entries) as Shortcuts
}

export const parseApprovals = (value: unknown): Record<string, string> =>
  Object.fromEntries(
    Object.entries(record(value, 'approvals')).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string'
    )
  )

/** A GitHub repository, given as `owner/name` or its web address. Kept as `owner/name`. */
export const parseRepo = (value: unknown): string => {
  const name = text(value, 'repository', 200)
    .trim()
    .replace(/^https:\/\/github\.com\//, '')
    .replace(/(\.git)?\/?$/, '')
  return /^[A-Za-z0-9-]{1,39}\/(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/.test(name)
    ? name
    : fail('repository: use https://github.com/owner/name')
}

/** Missing values get their default, so files from older versions still load. */
export const parseSettings = (value: unknown): Settings => {
  const source = { ...DEFAULT_SETTINGS, ...record(value, 'settings') }
  return {
    theme: oneOf(source.theme, THEMES, 'theme'),
    accent: oneOf(source.accent, ACCENTS, 'accent'),
    startPage: oneOf(source.startPage, PAGES, 'start page'),
    showStats: typeof source.showStats === 'boolean' ? source.showStats : fail('showStats'),
    animations: source.animations !== false,
    autoLockMinutes:
      AUTO_LOCK_MINUTES.find((minutes) => minutes === source.autoLockMinutes) ??
      fail('auto-lock time'),
    shortcuts: parseShortcuts(source.shortcuts),
    seenShortcuts: source.seenShortcuts === true,
    checkUpdates: source.checkUpdates !== false,
    updateRepo: parseRepo(source.updateRepo),
    customTitleBar: source.customTitleBar === true
  }
}

/** Files saved before settings were synced have no date, so any dated copy is newer. */
export const NEVER = new Date(0).toISOString()

export const parseStampedSettings = (value: unknown): StampedSettings => {
  const { updatedAt } = record(value, 'settings')
  return {
    ...parseSettings(value),
    updatedAt: updatedAt === undefined ? NEVER : isoDate(updatedAt, 'settings date')
  }
}

export const parseSyncedSettings = (value: unknown): SyncedSettings => {
  const {
    seenShortcuts: _seen,
    updateRepo: _repo,
    customTitleBar: _bar,
    ...shared
  } = parseStampedSettings(value)
  return shared
}

export const parseSyncedLock = (value: unknown): SyncedLock => {
  const source = record(value, 'lock')
  const updatedAt = isoDate(source.updatedAt, 'lock date')
  if (source.password === null) return { updatedAt, password: null }
  const password = record(source.password, 'lock password')
  return {
    updatedAt,
    password: {
      passwordSalt: text(password.passwordSalt, 'salt', 100),
      passwordHash: text(password.passwordHash, 'hash', 100)
    }
  }
}

export const DEFAULT_CHOICES: SyncChoices = {
  tools: true,
  settings: true,
  lock: true,
  updatedAt: NEVER
}

export const parseSyncChoice = (value: unknown): SyncChoice =>
  oneOf(value, ['tools', 'settings', 'lock'] as const, 'sync choice')

export const parseSyncChoices = (value: unknown): SyncChoices => {
  const source = record(value, 'sync choices')
  return {
    tools: source.tools !== false,
    settings: source.settings !== false,
    lock: source.lock !== false,
    updatedAt: isoDate(source.updatedAt, 'sync choices date')
  }
}

export const parseExport = ([format, action, id]: unknown[]) => ({
  format: oneOf(format, ['markdown', 'text'] as const, 'format'),
  action: oneOf(action, ['copy', 'save'] as const, 'action'),
  id: id === undefined ? undefined : parseId(id)
})

export const parsePassword = (value: unknown): string => {
  const password = text(value, 'password', 128)
  return password.length >= 4 ? password : fail('password: use at least 4 characters')
}
