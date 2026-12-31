import { ipcMain, type BrowserWindow } from 'electron'
import { TO_SYSTEM, type SystemChannel } from '../../shared/ipc'

/** All that a locked app answers. */
const OPEN_WHEN_LOCKED = new Set<string>([
  TO_SYSTEM.windowMinimize,
  TO_SYSTEM.windowToggleMaximize,
  TO_SYSTEM.windowClose,
  TO_SYSTEM.windowQuit,
  TO_SYSTEM.windowIsMaximized,
  TO_SYSTEM.windowFontSizes,
  TO_SYSTEM.settingsGet,
  TO_SYSTEM.lockState,
  TO_SYSTEM.lockUnlock
])

/** Registers handlers that only answer the app's own page. */
export const createHandle =
  (win: () => BrowserWindow, isLocked: () => boolean) =>
  (channel: SystemChannel, listener: (...args: unknown[]) => unknown) => {
    ipcMain.handle(channel, (event, ...args: unknown[]) => {
      if (event.senderFrame !== win().webContents.mainFrame) throw new Error('Unknown sender')
      if (isLocked() && !OPEN_WHEN_LOCKED.has(channel)) throw new Error('Abstractor is locked')
      return listener(...args)
    })
  }

export type Handle = ReturnType<typeof createHandle>
