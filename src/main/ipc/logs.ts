import { clipboard, shell } from 'electron'
import { CHANNELS } from '../../shared/ipc'
import type { ActivityLog } from '../services/activityLog'
import { parseId } from '../validate'
import type { Handle } from './handle'

export const registerLogHandlers = (handle: Handle, log: ActivityLog) => {
  handle(CHANNELS.logsRead, (id) => log.read(parseId(id)))
  handle(CHANNELS.logsClear, (id) => log.clear(parseId(id)))
  // The page has no clipboard permission, so copying goes through here.
  handle(CHANNELS.logsCopy, (text) => {
    if (typeof text !== 'string' || text.length > 5_000_000) throw new Error('Invalid text')
    clipboard.writeText(text)
  })
  handle(CHANNELS.logsOpenFolder, async () => {
    await shell.openPath(log.folder)
  })
}
