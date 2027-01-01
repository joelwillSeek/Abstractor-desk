// An AppImage is not installed, so the desktop knows no icon for its window: Wayland takes the icon
// from a launcher entry, not from the window. This adds one for the current user.
import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { app } from 'electron'
import icon from '../../../resources/icons/512x512.png?asset'

/** Must match "desktopName" in package.json. */
const NAME = 'abstractor'

/**
 * Written on every start of an AppImage, over any entry already there: an update can rename the
 * file. It also takes the place of the entry from an installed package, by the owner's choice.
 */
export const addDesktopEntry = async () => {
  const appImage = process.env['APPIMAGE']
  // Not packaged means `pnpm dev`, which can inherit the variable from an AppImage terminal or editor.
  if (!app.isPackaged || !appImage) return

  const data = process.env['XDG_DATA_HOME'] || join(homedir(), '.local/share')
  const icons = join(data, 'icons/hicolor/512x512/apps')
  const entries = join(data, 'applications')
  const entry = join(entries, `${NAME}.desktop`)
  const exec = `Exec="${appImage.replace(/["`$\\]/g, '\\$&')}" %U`

  await mkdir(icons, { recursive: true })
  await mkdir(entries, { recursive: true })
  await copyFile(icon, join(icons, `${NAME}.png`))
  await writeFile(
    entry,
    [
      '[Desktop Entry]',
      'Type=Application',
      'Name=Abstractor',
      exec,
      `Icon=${NAME}`,
      `StartupWMClass=${NAME}`,
      'Categories=Development;',
      ''
    ].join('\n')
  )
}
