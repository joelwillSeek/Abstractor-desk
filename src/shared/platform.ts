import { PLATFORMS, type Commands, type Platform } from './types'

export const PLATFORM_META: Record<Platform, { label: string; icon: string }> = {
  macos: { label: 'macOS', icon: 'laptop_mac' },
  linux: { label: 'Linux', icon: 'terminal' },
  windows: { label: 'Windows', icon: 'desktop_windows' }
}

export const toPlatform = (os: string): Platform =>
  os === 'darwin' ? 'macos' : os === 'win32' ? 'windows' : 'linux'

export const emptyCommands = (): Commands => ({ macos: '', linux: '', windows: '' })

export const platformsWithCommand = (commands: Commands) => PLATFORMS.filter((p) => commands[p])

/** An HTTP MCP entry that is a URL has nothing to start. */
export const isEndpoint = (command: string) => /^https?:\/\//i.test(command.trim())
