// The rules for running tools: approval first, then the runner.
import { randomUUID } from 'node:crypto'
import type { RunTrigger } from '../../../shared/types'
import type { ActivityLog } from './activityLog'
import type { ProcessRunner } from './processRunner'
import type { ToolStore } from './toolStore'

export const createToolActions = (store: ToolStore, runner: ProcessRunner, log: ActivityLog) => {
  const approved = (id: string) => {
    const tool = store.get(id)
    if (store.needsApproval(tool)) throw new Error('Review and approve this command first')
    return tool
  }

  const skip = (id: string, trigger: RunTrigger, reason: string) =>
    log.add(id, { runId: randomUUID(), type: 'event', text: `Skipped: ${reason}`, trigger })

  /** For launch and schedule runs, which have no user to show an error to. */
  const autoStart = (id: string, trigger: RunTrigger): boolean => {
    try {
      const started = runner.start(approved(id), trigger)
      if (!started) skip(id, trigger, 'already running')
      return started
    } catch (error) {
      skip(id, trigger, (error as Error).message)
      return false
    }
  }

  return {
    autoStart,
    start: (id: string, byAgent = false) => void runner.start(approved(id), 'manual', byAgent),
    // Stopping is always allowed; the runner skips unapproved stop commands.
    stop: (id: string, byAgent = false) => runner.stop(store.get(id), 'manual', byAgent),
    startQueue: (trigger: RunTrigger) =>
      store
        .list()
        .filter((tool) =>
          trigger === 'launch' ? tool.trigger === 'launch' : tool.trigger !== 'off'
        )
        .filter((tool) => !runner.isRunning(tool))
        .filter((tool) => autoStart(tool.id, trigger)).length
  }
}

export type ToolActions = ReturnType<typeof createToolActions>
