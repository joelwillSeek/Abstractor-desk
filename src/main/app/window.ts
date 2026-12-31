import { join } from 'node:path'
import { app, BrowserWindow, nativeTheme, type BrowserWindowConstructorOptions } from 'electron'
import icon from '../../../resources/icon.png?asset'
import { TO_RENDERER } from '../../shared/ipc'
import { enableDevShortcuts, isDev, setAppMenu } from './browserFeatures'

const TITLEBAR_HEIGHT = 36

const overlay = () => ({
  height: TITLEBAR_HEIGHT - 1,
  color: nativeTheme.shouldUseDarkColors ? '#0F1419' : '#F5F4F0',
  symbolColor: nativeTheme.shouldUseDarkColors ? '#B8C7D1' : '#4A5963'
})

// Each OS keeps what it does well: see the window controls in TitleBar.tsx.
const frameOptions = (native: boolean): BrowserWindowConstructorOptions => {
  if (native) return {}
  if (process.platform === 'darwin') return { titleBarStyle: 'hiddenInset' }
  if (process.platform === 'win32') return { titleBarStyle: 'hidden', titleBarOverlay: overlay() }
  return { frame: false }
}

export const createWindow = (shouldHide: () => boolean, nativeTitleBar: boolean) => {
  setAppMenu()
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 720,
    minHeight: 520,
    icon,
    show: false,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#141A21' : '#FAF9F5',
    ...frameOptions(nativeTitleBar),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      devTools: isDev
    }
  })
  win.once('ready-to-show', () => win.show())
  enableDevShortcuts(win)

  const sendMaximized = () => win.webContents.send(TO_RENDERER.windowMaximized, win.isMaximized())
  win.on('maximize', sendMaximized)
  win.on('unmaximize', sendMaximized)

  if (process.platform === 'win32' && !nativeTitleBar) {
    const recolor = () => win.setTitleBarOverlay(overlay())
    nativeTheme.on('updated', recolor)
    win.once('closed', () => nativeTheme.off('updated', recolor))
  }

  // Closing keeps tools and schedules running in the tray.
  win.on('close', (event) => {
    if (!shouldHide()) return
    event.preventDefault()
    win.hide()
  })

  // Dev: load from the Vite server for hot reload. Production: load the built file.
  const devUrl = process.env['ELECTRON_RENDERER_URL']
  if (!app.isPackaged && devUrl) void win.loadURL(devUrl)
  else void win.loadFile(join(__dirname, '../renderer/index.html'))
  return win
}
