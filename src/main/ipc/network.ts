import { writeFile } from 'node:fs/promises'
import { clipboard, dialog } from 'electron'
import { TO_SYSTEM } from '../../shared/ipc'
import { formatEntries } from '../services/network/format'
import type { NetworkLog } from '../services/network/networkLog'
import { parseExport } from '../validate'
import type { Handle } from './handle'

export const registerNetworkHandlers = (handle: Handle, log: NetworkLog) => {
  handle(TO_SYSTEM.networkList, () => log.list())
  handle(TO_SYSTEM.networkClear, () => log.clear())
  handle(TO_SYSTEM.networkExport, async (...args) => {
    const { format, action, id } = parseExport(args)
    const entries = log.list().filter((entry) => !id || entry.id === id)
    const text = formatEntries([...entries].reverse(), format)
    if (action === 'copy') return clipboard.writeText(text)
    // The user picks where it goes; the page never names a path.
    const { filePath } = await dialog.showSaveDialog({
      defaultPath: `network.${format === 'markdown' ? 'md' : 'txt'}`
    })
    if (filePath) await writeFile(filePath, text)
  })
}
