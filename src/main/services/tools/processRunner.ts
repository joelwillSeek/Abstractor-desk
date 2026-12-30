import { randomUUID } from 'node:crypto'
import type { ChildProcess } from 'node:child_process'
import { isEndpoint } from '../../../shared/platform'
import type { Platform, RunTrigger, Statuses, Tool, ToolStatus } from '../../../shared/types'
import type { ActivityLog } from './activityLog'
import { isPortOpen } from './portProbe'
import { killTree, readLines, spawnCommand } from './shell'

interface Run {
  id: string
  child: ChildProcess
  stopping: boolean
}

interface Options {
  platform: Platform
  log: ActivityLog
  tools: () => Tool[]
  /** False for commands from sync that were not approved on this device. */
  isApproved: (tool: Tool) => boolean
  onStatus: (statuses: Statuses) => void
}

const seconds = (since: number) => `${((Date.now() - since) / 1000).toFixed(1)} s`

export const createProcessRunner = ({ platform, log, tools, isApproved, onStatus }: Options) => {
  const runs = new Map<string, Run>()
  const openPorts = new Set<string>()
  /** Services whose start command finished but that keep running. */
  const services = new Set<string>()
  const errors = new Map<string, string>()
  let published = ''

  const statusOf = (tool: Tool): ToolStatus => {
    const run = runs.get(tool.id)
    if (openPorts.has(tool.id) || services.has(tool.id)) return { state: 'running' }
    if (run) return { state: tool.port ? 'starting' : 'running' }
    const message = errors.get(tool.id)
    return message ? { state: 'failed', message } : { state: 'stopped' }
  }
  const statuses = (): Statuses =>
    Object.fromEntries(tools().map((tool) => [tool.id, statusOf(tool)]))
  const publish = () => {
    const next = statuses()
    const serialized = JSON.stringify(next)
    if (serialized === published) return
    published = serialized
    onStatus(next)
  }

  const probeTarget = (tool: Tool) => {
    const command = tool.commands[platform]
    if (tool.port) return { port: tool.port, host: 'localhost' }
    if (tool.kind !== 'mcp' || !isEndpoint(command)) return null
    try {
      const url = new URL(command)
      const port = Number(url.port) || (url.protocol === 'https:' ? 443 : 80)
      return { port, host: url.hostname.replace(/^\[|\]$/g, '') }
    } catch {
      return null
    }
  }

  const probe = async () => {
    await Promise.all(
      tools().map(async (tool) => {
        const target = probeTarget(tool)
        const open = target !== null && (await isPortOpen(target.port, target.host))
        if (open) openPorts.add(tool.id)
        else openPorts.delete(tool.id)
      })
    )
    publish()
  }
  const interval = setInterval(probe, 2500)

  /** Runs one command and logs its output. Resolves with the exit code. */
  const execute = (tool: Tool, command: string, trigger: RunTrigger) => {
    const runId = randomUUID()
    const started = Date.now()
    const event = (text: string) => log.add(tool.id, { runId, type: 'event', text, trigger })
    event(`Started (${trigger}): ${command}`)
    const child = spawnCommand(command)
    readLines(child, (type, text) => log.add(tool.id, { runId, type, text }))
    const exit = new Promise<number | null>((resolve) => {
      child.on('error', (error) => {
        event(`Failed to start: ${error.message}`)
        resolve(-1)
      })
      child.on('close', (code, signal) => {
        event(`Exited ${signal ?? `with code ${code}`} after ${seconds(started)}`)
        resolve(code)
      })
    })
    return { id: runId, child, exit }
  }

  const start = (tool: Tool, trigger: RunTrigger) => {
    const command = tool.commands[platform]
    if (!command) throw new Error('No command for this operating system')
    if (isEndpoint(command) && tool.kind === 'mcp') return false
    if (runs.has(tool.id) || statusOf(tool).state === 'running') return false
    errors.delete(tool.id)
    const { id, child, exit } = execute(tool, command, trigger)
    const run: Run = { id, child, stopping: false }
    runs.set(tool.id, run)
    void exit.then(async (code) => {
      if (runs.get(tool.id) === run) runs.delete(tool.id)
      if (!run.stopping && code !== 0) {
        const last = (await log.read(tool.id))
          .filter((entry) => entry.runId === id && entry.type === 'stderr')
          .at(-1)
        errors.set(tool.id, last?.text || `Exited with code ${code}`)
      }
      if (!run.stopping && code === 0 && tool.stopCommands[platform] && !tool.port) {
        services.add(tool.id)
      }
      publish()
    })
    publish()
    return true
  }

  const stopCommand = (tool: Tool) => (isApproved(tool) ? tool.stopCommands[platform] : '')

  const stop = async (tool: Tool, trigger: RunTrigger = 'manual') => {
    const run = runs.get(tool.id)
    const command = stopCommand(tool)
    if (run) run.stopping = true
    errors.delete(tool.id)
    if (command) {
      const code = await execute(tool, command, trigger).exit
      if (code !== 0) errors.set(tool.id, `Stop command exited with code ${code}`)
      else services.delete(tool.id)
    }
    if (run) {
      await killTree(run.child)
      runs.delete(tool.id)
      log.add(tool.id, { runId: run.id, type: 'event', text: 'Stopped', trigger })
    }
    await probe()
    if (!run && !command && openPorts.has(tool.id)) {
      throw new Error(`Abstractor did not start ${tool.name}. Add a stop command to stop it.`)
    }
  }

  return {
    start,
    stop,
    statuses,
    probe,
    isRunning: (tool: Tool) =>
      statusOf(tool).state !== 'stopped' && statusOf(tool).state !== 'failed',
    async stopAll() {
      const active = tools().filter(
        (tool) => runs.has(tool.id) || (statusOf(tool).state === 'running' && stopCommand(tool))
      )
      await Promise.allSettled(active.map((tool) => stop(tool)))
    },
    /** On quit: end the processes this app started. */
    async dispose() {
      clearInterval(interval)
      await Promise.all(
        [...runs.values()].map((run) => {
          run.stopping = true
          return killTree(run.child)
        })
      )
      await log.flush()
    }
  }
}

export type ProcessRunner = ReturnType<typeof createProcessRunner>
