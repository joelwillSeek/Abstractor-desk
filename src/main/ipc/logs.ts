import { clipboard, shell } from 'electron'
import { TO_SYSTEM } from '../../shared/ipc'
import type { ActivityLog } from '../services/tools/activityLog'
import { parseId } from '../validate'
import type { Handle } from './handle'

export const registerLogHandlers = (handle: Handle, log: ActivityLog) => {
  handle(TO_SYSTEM.logsRead, (id) => log.read(parseId(id)))
  handle(TO_SYSTEM.logsClear, (id) => log.clear(parseId(id)))
  // The page has no clipboard permission, so copying goes through here.
  handle(TO_SYSTEM.logsCopy, (text) => {
    if (typeof text !== 'string' || text.length > 5_000_000) throw new Error('Invalid text')
    clipboard.writeText(text)
  })
  handle(TO_SYSTEM.logsOpenFolder, async () => {
    await shell.openPath(log.folder)
  })
}
