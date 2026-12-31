import { TO_RENDERER } from '../../../shared/ipc'
import { toPlatform } from '../../../shared/platform'
import type { Drive } from '../drive'
import type { Sudo } from '../sudo'
import type { AppLock } from '../lock/appLock'
import type { PageSender } from '../pageSender'
import type { Storage } from '../storage/storage'
import { createActivityLog } from './activityLog'
import { ProcessRunner } from './processRunner'
import { createToolActions } from './toolActions'
import { ToolStore } from './toolStore'

export const createTools = async (
  storage: Storage,
  page: PageSender,
  lock: AppLock,
  drive: Drive,
  sudo: Sudo,
  showWindow: () => void
) => {
  // A locked app sends no data to the page.
  const send: PageSender = (channel, ...args) => {
    if (!lock.isLocked()) page(channel, ...args)
  }
  let runner: ProcessRunner | undefined

  const log = createActivityLog(storage.logsFolder, (toolId, records) =>
    send(TO_RENDERER.logsAppended, toolId, records)
  )
  const store = await ToolStore.open(storage, {
    onChange: () => {
      send(TO_RENDERER.toolsChanged)
      void runner?.probe()
    },
    onLocalChange: () => drive.sync.scheduleSoon()
  })
  drive.attach(store)
  runner = new ProcessRunner({
    platform: toPlatform(process.platform),
    log,
    tools: () => store.list(),
    isApproved: (tool) => !store.needsApproval(tool),
    sudo,
    onSudoNeeded: (toolId, action) => {
      showWindow()
      send(TO_RENDERER.sudoNeeded, toolId, action)
    },
    onStatus: (statuses) => send(TO_RENDERER.toolsStatus, statuses)
  })
  const actions = createToolActions(store, runner, log)

  return { log, store, runner, actions }
}

export type Tools = Awaited<ReturnType<typeof createTools>>
