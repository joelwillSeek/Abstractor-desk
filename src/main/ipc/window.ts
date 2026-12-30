import { app, type BrowserWindow } from 'electron'
import { CHANNELS } from '../../shared/ipc'
import type { Handle } from './handle'

export const registerWindowHandlers = (handle: Handle, win: () => BrowserWindow) => {
  handle(CHANNELS.windowMinimize, () => win().minimize())
  handle(CHANNELS.windowToggleMaximize, () =>
    win().isMaximized() ? win().unmaximize() : win().maximize()
  )
  handle(CHANNELS.windowClose, () => win().close())
  handle(CHANNELS.windowQuit, () => app.quit())
  handle(CHANNELS.windowIsMaximized, () => win().isMaximized())
}
