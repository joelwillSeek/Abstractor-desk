export const keys = {
  tools: ['tools'] as const,
  statuses: ['statuses'] as const,
  sync: ['sync'] as const,
  agent: ['agent'] as const,
  sudo: ['sudo'] as const,
  settings: ['settings'] as const,
  lock: ['lock'] as const,
  updates: ['updates'] as const,
  network: ['network'] as const,
  maximized: ['maximized'] as const,
  logs: (toolId: string) => ['logs', toolId] as const
}
