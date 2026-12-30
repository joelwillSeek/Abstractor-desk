import { PLATFORMS, type Commands, type Platform } from './types'

export const PLATFORM_META: Record<Platform, { label: string; icon: string; shell: string }> = {
  macos: { label: 'macOS', icon: 'laptop_mac', shell: 'zsh / bash' },
  linux: { label: 'Linux', icon: 'terminal', shell: 'bash / systemd' },
  windows: { label: 'Windows', icon: 'desktop_windows', shell: 'PowerShell / cmd' }
}

export const toPlatform = (os: string): Platform =>
  os === 'darwin' ? 'macos' : os === 'win32' ? 'windows' : 'linux'

export const emptyCommands = (): Commands => ({ macos: '', linux: '', windows: '' })

export const platformsWithCommand = (commands: Commands) => PLATFORMS.filter((p) => commands[p])

/** An HTTP MCP entry that is a URL has nothing to start. */
export const isEndpoint = (command: string) => /^https?:\/\//i.test(command.trim())
