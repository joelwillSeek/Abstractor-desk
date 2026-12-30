import { shell } from 'electron'
import { TO_SYSTEM } from '../../shared/ipc'
import type { ProcessRunner } from '../services/tools/processRunner'
import { localDate } from '../services/tools/scheduler'
import type { ToolActions } from '../services/tools/toolActions'
import type { ToolStore } from '../services/tools/toolStore'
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
  handle(TO_SYSTEM.toolsList, () => store.list())
  handle(TO_SYSTEM.toolsSave, (input, id) =>
    store.save(withDate(parseToolInput(input)), id === undefined ? undefined : parseId(id))
  )
  handle(TO_SYSTEM.toolsRemove, async (id) => {
    const tool = store.get(parseId(id))
    if (runner.isRunning(tool)) {
      await runner.stop(tool).catch(() => undefined)
    }
    await store.remove(tool.id)
  })
  handle(TO_SYSTEM.toolsReorder, (ids) => store.reorder(parseIds(ids)))
  handle(TO_SYSTEM.toolsApprove, (id, updatedAt) => store.approve(parseId(id), String(updatedAt)))
  handle(TO_SYSTEM.toolsStart, (id) => actions.start(parseId(id)))
  handle(TO_SYSTEM.toolsStop, (id) => actions.stop(parseId(id)))
  handle(TO_SYSTEM.toolsStopAll, () => runner.stopAll())
  handle(TO_SYSTEM.toolsStartQueue, () => actions.startQueue('manual'))
  handle(TO_SYSTEM.toolsStatuses, () => runner.statuses())
  handle(TO_SYSTEM.toolsOpenPort, (id) => {
    const { port } = store.get(parseId(id))
    if (port) return shell.openExternal(`http://localhost:${port}`)
    return undefined
  })
}
