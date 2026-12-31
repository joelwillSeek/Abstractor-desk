// Starts and stops tool commands, and works out which tools are running.
import type { Sudo } from '../sudo'
import { randomUUID } from 'node:crypto'
import type { ChildProcess } from 'node:child_process'
import { isEndpoint } from '../../../shared/platform'
import type { Platform, RunTrigger, Statuses, Tool, ToolStatus } from '../../../shared/types'
import type { ActivityLog } from './activityLog'
import { isPortOpen } from './portProbe'
import { killTree, readLines, spawnCommand } from './shell'

const PROBE_EVERY_MS = 2500

/** A command this app started and that has not ended. */
interface Run {
  id: string
  child: ChildProcess
  /** True when we are ending it, so its exit is not an error. */
  stopping: boolean
}

interface Options {
  platform: Platform
  log: ActivityLog
  tools: () => Tool[]
  /** False for commands from sync that were not approved on this device. */
  isApproved: (tool: Tool) => boolean
  sudo: Sudo
  onSudoNeeded: (toolId: string, action: 'start' | 'stop') => void
  onStatus: (statuses: Statuses) => void
}

export class ProcessRunner {
  private readonly runs = new Map<string, Run>()
  private readonly openPorts = new Set<string>()
  /** Services whose start command finished but that keep running. */
  private readonly services = new Set<string>()
  private readonly errors = new Map<string, string>()
  /** Ids of tools whose command ran to the end without an error. */
  private readonly completed = new Set<string>()
  private published = ''
  private readonly timer: NodeJS.Timeout

  constructor(private readonly options: Options) {
    this.timer = setInterval(() => void this.probe(), PROBE_EVERY_MS)
  }

  // ----- Starting and stopping -----

  /** False when there was nothing to start. */
  start(tool: Tool, trigger: RunTrigger, byAgent = false): boolean {
    const command = tool.commands[this.options.platform]
    if (!command) throw new Error('No command for this operating system')
    if (isEndpoint(command) && tool.kind === 'mcp') return false
    if (this.runs.has(tool.id) || this.statusOf(tool).state === 'running') return false

    this.errors.delete(tool.id)
    this.completed.delete(tool.id)
    const { id, child, exit } = this.execute(tool, command, trigger, 'start', byAgent)
    const run: Run = { id, child, stopping: false }
    this.runs.set(tool.id, run)
    void exit.then((code) => this.onExit(tool, run, code))
    this.publish()
    return true
  }

  async stop(tool: Tool, trigger: RunTrigger = 'manual', byAgent = false) {
    const run = this.runs.get(tool.id)
    const command = this.stopCommand(tool)
    if (run) run.stopping = true
    this.errors.delete(tool.id)
    this.completed.delete(tool.id)

    let failure = ''
    if (command) {
      const stopRun = this.execute(tool, command, trigger, 'stop', byAgent)
      const code = await stopRun.exit
      if (code === 0) this.services.delete(tool.id)
      else {
        failure = (await this.lastError(tool.id, stopRun.id)) || `Exited with code ${code}`
        this.errors.set(tool.id, failure)
      }
    }
    if (run) {
      await killTree(run.child)
      this.runs.delete(tool.id)
      this.options.log.add(tool.id, { runId: run.id, type: 'event', text: 'Stopped', trigger })
    }

    await this.probe()
    // The password dialog is opening, and will stop it again. An error now would only confuse.
    if (!byAgent && /^sudo: Authentication required/.test(failure)) return
    if (failure) {
      throw new Error(`Could not stop ${tool.name}: ${failure}`)
    }
    if (this.openPorts.has(tool.id)) {
      const reason = command
        ? `port ${tool.port} is still in use.`
        : 'Abstractor did not start it. Add a stop command to stop it.'
      throw new Error(`${tool.name} is still running: ${reason}`)
    }
  }

  async stopAll() {
    const active = this.options
      .tools()
      .filter(
        (tool) =>
          this.runs.has(tool.id) ||
          (this.statusOf(tool).state === 'running' && this.stopCommand(tool))
      )
    await Promise.allSettled(active.map((tool) => this.stop(tool)))
  }

  /** On quit: ends the processes this app started. */
  async dispose() {
    clearInterval(this.timer)
    await Promise.all(
      [...this.runs.values()].map((run) => {
        run.stopping = true
        return killTree(run.child)
      })
    )
    await this.options.log.flush()
  }

  // ----- Status -----

  statuses(): Statuses {
    return Object.fromEntries(this.options.tools().map((tool) => [tool.id, this.statusOf(tool)]))
  }

  isRunning(tool: Tool): boolean {
    const { state } = this.statusOf(tool)
    return state === 'running' || state === 'starting'
  }

  /** Checks every tool's port, then tells the page if anything changed. */
  async probe() {
    await Promise.all(
      this.options.tools().map(async (tool) => {
        const target = this.probeTarget(tool)
        const open = target !== null && (await isPortOpen(target.port, target.host))
        if (open) this.openPorts.add(tool.id)
        else this.openPorts.delete(tool.id)
      })
    )
    this.publish()
  }

  // ----- Helpers -----

  private statusOf(tool: Tool): ToolStatus {
    if (this.openPorts.has(tool.id) || this.services.has(tool.id)) return { state: 'running' }
    if (this.runs.has(tool.id)) return { state: tool.port ? 'starting' : 'running' }
    const message = this.errors.get(tool.id)
    if (message) return { state: 'failed', message }
    return { state: this.completed.has(tool.id) ? 'completed' : 'stopped' }
  }

  private publish() {
    const next = this.statuses()
    const serialized = JSON.stringify(next)
    if (serialized === this.published) return
    this.published = serialized
    this.options.onStatus(next)
  }

  /** The address that shows whether a tool is up, if it has one. */
  private probeTarget(tool: Tool) {
    const command = tool.commands[this.options.platform]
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

  private stopCommand(tool: Tool) {
    return this.options.isApproved(tool) ? tool.stopCommands[this.options.platform] : ''
  }

  /** Runs one command and logs its output. `exit` resolves with the exit code. */
  private execute(
    tool: Tool,
    command: string,
    trigger: RunTrigger,
    action: 'start' | 'stop',
    /** An agent's run gets no password until the user confirms it. */
    byAgent: boolean
  ) {
    const { log } = this.options
    const runId = randomUUID()
    const started = Date.now()
    const event = (text: string) => log.add(tool.id, { runId, type: 'event', text, trigger })

    event(`Started (${trigger}): ${command}`)
    const { sudo, onSudoNeeded } = this.options
    const prepared = sudo.prepare(command, !byAgent, () => {
      // Launch and schedule runs only log the failure: nobody may be there to answer.
      if (trigger === 'manual') onSudoNeeded(tool.id, action)
    })
    const child = spawnCommand(prepared.command, prepared.env)
    readLines(child, (type, text) => log.add(tool.id, { runId, type, text }))

    const exit = new Promise<number | null>((resolve) => {
      child.on('error', (error) => {
        event(`Failed to start: ${error.message}`)
        resolve(-1)
      })
      child.on('close', (code, signal) => {
        prepared.done()
        const seconds = ((Date.now() - started) / 1000).toFixed(1)
        event(`Exited ${signal ?? `with code ${code}`} after ${seconds} s`)
        resolve(code)
      })
    })
    return { id: runId, child, exit }
  }

  /** Records why a command ended. */
  private async onExit(tool: Tool, run: Run, code: number | null) {
    if (this.runs.get(tool.id) === run) this.runs.delete(tool.id)
    if (!run.stopping && code !== 0) {
      const reason = await this.lastError(tool.id, run.id)
      this.errors.set(tool.id, reason || `Exited with code ${code}`)
    }
    const keepsRunning = tool.stopCommands[this.options.platform] && !tool.port
    if (!run.stopping && code === 0) {
      if (keepsRunning) this.services.add(tool.id)
      else this.completed.add(tool.id)
    }
    this.publish()
  }

  /** The last error line a run printed, if any. */
  private async lastError(toolId: string, runId: string) {
    const records = await this.options.log.read(toolId)
    return records.filter((entry) => entry.runId === runId && entry.type === 'stderr').at(-1)?.text
  }
}
