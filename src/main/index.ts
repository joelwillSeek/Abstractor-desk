import { app, type BrowserWindow, type Tray } from 'electron'
import { addDesktopEntry } from './app/desktopEntry'
import { registerIpc } from './ipc/register'
import { hardenApp } from './app/security'
import { createServices } from './services'
import { createTray } from './app/tray'
import { createWindow } from './app/window'

let win: BrowserWindow
let quitting = false
// Kept here: a tray icon that is garbage collected disappears.
export let tray: Tray

const showWindow = () => {
  if (!win || win.isDestroyed()) return
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
}

const main = async () => {
  await app.whenReady()
  addDesktopEntry().catch((error) => console.error('Could not add a launcher entry', error))
  const getWindow = () => win
  const services = await createServices(getWindow)
  registerIpc(getWindow, services)

  const openWindow = (nativeTitleBar: boolean) => createWindow(() => !quitting, nativeTitleBar)
  let nativeTitleBar = services.settings.get().nativeTitleBar
  win = openWindow(nativeTitleBar)
  // A window's frame is fixed once it exists, so changing it means a new window.
  services.settings.onApplied((settings) => {
    if (settings.nativeTitleBar === nativeTitleBar) return
    nativeTitleBar = settings.nativeTitleBar
    // After the reply to the old window has been sent.
    setImmediate(() => {
      const old = win
      win = openWindow(nativeTitleBar)
      win.setBounds(old.getBounds())
      old.destroy()
    })
  })
  tray = createTray(showWindow, () => app.quit())
  app.on('activate', showWindow)
  await services.start()

  app.on('before-quit', (event) => {
    if (quitting) return
    // Wait until the processes we started have ended.
    event.preventDefault()
    quitting = true
    // `pnpm dev` starts the new copy while this one is still stopping, so let it in. A built app
    // keeps the lock until it has ended, so two copies never run tools at once.
    if (import.meta.env.DEV) app.releaseSingleInstanceLock()
    // Gone at once, so a restart never shows two icons or windows.
    tray.destroy()
    win.destroy()
    void services.stop().finally(() => app.quit())
  })
}

hardenApp()

if (app.requestSingleInstanceLock()) {
  app.on('second-instance', showWindow)
  // The tray keeps the app alive when the window is closed.
  app.on('window-all-closed', () => undefined)
  // Ctrl+C or a system shutdown must also stop the started processes.
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => app.quit())
  void main()
} else {
  app.quit()
}
