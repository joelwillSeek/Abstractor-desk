// Starting and killing shell commands on each OS.
import { execFile, spawn, type ChildProcess } from 'node:child_process'
import { homedir } from 'node:os'

const windows = process.platform === 'win32'

export const spawnCommand = (command: string, env: Record<string, string> = {}): ChildProcess => {
  // stdin stays open: stdio MCP servers exit when it closes.
  const options = { cwd: homedir(), stdio: 'pipe' as const, env: { ...process.env, ...env } }
  if (windows) return spawn(command, { ...options, shell: true, windowsHide: true })
  // A login shell gives the same PATH as a terminal. `detached` makes a process group.
  let shell = process.env['SHELL'] || '/bin/sh'
  // The `sudo` function added for passwords is not valid fish.
  if (env['SUDO_ASKPASS'] && shell.endsWith('fish')) shell = '/bin/sh'
  return spawn(shell, ['-lc', command], { ...options, detached: true })
}

const signalGroup = (pid: number, signal: NodeJS.Signals | 0) => {
  try {
    process.kill(-pid, signal)
    return true
  } catch {
    return false
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Ends the process and everything it started. */
export const killTree = async (child: ChildProcess) => {
  const pid = child.pid
  if (!pid) return
  if (windows) {
    await new Promise((resolve) => execFile('taskkill', ['/pid', String(pid), '/T', '/F'], resolve))
    return
  }
  if (!signalGroup(pid, 'SIGTERM')) return
  for (let attempt = 0; attempt < 30; attempt++) {
    await wait(100)
    if (!signalGroup(pid, 0)) return
  }
  signalGroup(pid, 'SIGKILL')
}

/** Calls `onLine` once per line of output. */
export const readLines = (
  child: ChildProcess,
  onLine: (type: 'stdout' | 'stderr', line: string) => void
) => {
  for (const type of ['stdout', 'stderr'] as const) {
    let rest = ''
    child[type]?.setEncoding('utf8').on('data', (chunk: string) => {
      const lines = (rest + chunk).split(/\r?\n/)
      rest = lines.pop() ?? ''
      if (rest.length > 4000) {
        lines.push(rest)
        rest = ''
      }
      lines.forEach((line) => onLine(type, line.slice(0, 4000)))
    })
    child[type]?.on('end', () => rest && onLine(type, rest.slice(0, 4000)))
  }
}
