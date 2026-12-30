import { ipcMain, type BrowserWindow } from 'electron'
import { CHANNELS } from '../../shared/ipc'

/** All that a locked app answers. */
const OPEN_WHEN_LOCKED = new Set<string>([
  CHANNELS.windowMinimize,
  CHANNELS.windowToggleMaximize,
  CHANNELS.windowClose,
  CHANNELS.windowQuit,
  CHANNELS.windowIsMaximized,
  CHANNELS.settingsGet,
  CHANNELS.lockState,
  CHANNELS.lockUnlock
])

/** Registers handlers that only answer the app's own page. */
export const createHandle =
  (win: () => BrowserWindow, isLocked: () => boolean) =>
  (channel: string, listener: (...args: unknown[]) => unknown) => {
    ipcMain.handle(channel, (event, ...args: unknown[]) => {
      if (event.senderFrame !== win().webContents.mainFrame) throw new Error('Unknown sender')
      if (isLocked() && !OPEN_WHEN_LOCKED.has(channel)) throw new Error('Abstractor is locked')
      return listener(...args)
    })
  }

export type Handle = ReturnType<typeof createHandle>
