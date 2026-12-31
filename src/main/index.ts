import { app, type BrowserWindow, type Tray } from 'electron'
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
  if (!win) return
  if (win.isMinimized()) win.restore()
  win.show()
  win.focus()
}

const main = async () => {
  await app.whenReady()
  const getWindow = () => win
  const services = await createServices(getWindow)
  registerIpc(getWindow, services)

  win = createWindow(() => !quitting)
  tray = createTray(showWindow, () => app.quit())
  app.on('activate', showWindow)
  await services.start()

  app.on('before-quit', (event) => {
    if (quitting) return
    // Wait until the processes we started have ended.
    event.preventDefault()
    quitting = true
    // Stopping takes a moment. Let a new copy start meanwhile, as `pnpm dev` does on each change.
    app.releaseSingleInstanceLock()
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
