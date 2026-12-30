import { shell } from 'electron'
import { CHANNELS } from '../../shared/ipc'
import type { ProcessRunner } from '../services/processRunner'
import { localDate } from '../services/scheduler'
import type { ToolActions } from '../services/toolActions'
import type { ToolStore } from '../services/toolStore'
import { parseId, parseIds, parseToolInput } from '../validate'
import type { Handle } from './handle'

/** A one-off run means the next time the clock shows that time. */
const withDate = (input: ReturnType<typeof parseToolInput>) => {
  if (input.schedule?.cadence !== 'once') return input
  const [hours, minutes] = input.schedule.time.split(':').map(Number)
  const next = new Date()
  next.setHours(hours!, minutes!, 0, 0)
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1)
  return { ...input, schedule: { ...input.schedule, date: localDate(next) } }
}

export const registerToolHandlers = (
  handle: Handle,
  store: ToolStore,
  runner: ProcessRunner,
  actions: ToolActions
) => {
  handle(CHANNELS.toolsList, () => store.list())
  handle(CHANNELS.toolsSave, (input, id) =>
    store.save(withDate(parseToolInput(input)), id === undefined ? undefined : parseId(id))
  )
  handle(CHANNELS.toolsRemove, async (id) => {
    const tool = store.get(parseId(id))
    if (runner.isRunning(tool)) {
      await runner.stop(tool).catch(() => undefined)
    }
    await store.remove(tool.id)
  })
  handle(CHANNELS.toolsReorder, (ids) => store.reorder(parseIds(ids)))
  handle(CHANNELS.toolsApprove, (id, updatedAt) => store.approve(parseId(id), String(updatedAt)))
  handle(CHANNELS.toolsStart, (id) => actions.start(parseId(id)))
  handle(CHANNELS.toolsStop, (id) => actions.stop(parseId(id)))
  handle(CHANNELS.toolsStopAll, () => runner.stopAll())
  handle(CHANNELS.toolsStartQueue, () => actions.startQueue('manual'))
  handle(CHANNELS.toolsStatuses, () => runner.statuses())
  handle(CHANNELS.toolsOpenPort, (id) => {
    const { port } = store.get(parseId(id))
    if (port) return shell.openExternal(`http://localhost:${port}`)
    return undefined
  })
}
