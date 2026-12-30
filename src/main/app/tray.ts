import { Menu, nativeImage, Tray } from 'electron'
import trayIcon from '../../../resources/tray.png?asset'

export const createTray = (show: () => void, quit: () => void) => {
  const image = nativeImage.createFromPath(trayIcon)
  const tray = new Tray(process.platform === 'darwin' ? image.resize({ width: 18 }) : image)
  tray.setToolTip('Abstractor')
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Open Abstractor', click: show },
      { type: 'separator' },
      { label: 'Quit', click: quit }
    ])
  )
  tray.on('click', show)
  return tray
}
