import { app, type BrowserWindow } from 'electron'
import { TO_SYSTEM } from '../../shared/ipc'
import { readFontSizes } from '../app/systemFonts'
import type { Handle } from './handle'

export const registerWindowHandlers = (handle: Handle, win: () => BrowserWindow) => {
  handle(TO_SYSTEM.windowMinimize, () => win().minimize())
  handle(TO_SYSTEM.windowToggleMaximize, () =>
    win().isMaximized() ? win().unmaximize() : win().maximize()
  )
  handle(TO_SYSTEM.windowClose, () => win().close())
  handle(TO_SYSTEM.windowQuit, () => app.quit())
  handle(TO_SYSTEM.windowFontSizes, readFontSizes)
  handle(TO_SYSTEM.windowIsMaximized, () => win().isMaximized())
}
