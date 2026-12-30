// Turns off web browser behaviour that a desktop app should not have.
import { Menu, type BrowserWindow } from 'electron'

/** True only under `pnpm dev`. Built apps, including `pnpm start`, have no developer tools. */
export const isDev = import.meta.env.DEV

/** Without this, Electron adds a menu with reload, zoom and developer tools. */
export const setAppMenu = () => {
  // macOS needs a menu for Quit and for copy and paste to work.
  const mac = [{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }] as const
  Menu.setApplicationMenu(
    process.platform === 'darwin' ? Menu.buildFromTemplate([...mac]) : null
  )
}

/** In development, F12 or Ctrl/Cmd+Shift+I opens the developer tools. */
export const enableDevShortcuts = (win: BrowserWindow) => {
  if (!isDev) return
  win.webContents.on('before-input-event', (event, input) => {
    const inspect = (input.control || input.meta) && input.shift && input.code === 'KeyI'
    if (input.type !== 'keyDown' || (input.code !== 'F12' && !inspect)) return
    event.preventDefault()
    win.webContents.toggleDevTools()
  })
}
