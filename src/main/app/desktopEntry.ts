// An AppImage is not installed, so the desktop knows no icon for its window: Wayland takes the icon
// from a launcher entry, not from the window. This adds one for the current user.
import { existsSync } from 'node:fs'
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { app } from 'electron'
import icon from '../../../resources/icons/512x512.png?asset'

/** Must match "desktopName" in package.json. */
const NAME = 'abstractor'

/** Written when missing, or when it points at another file: an update can rename the AppImage. */
export const addDesktopEntry = async () => {
  const appImage = process.env['APPIMAGE']
  // An installed package brings its own entry, which one of ours would hide.
  // Not packaged means `pnpm dev`, which can inherit the variable from an AppImage terminal or editor.
  if (!app.isPackaged || !appImage || existsSync(`/usr/share/applications/${NAME}.desktop`)) return

  const data = process.env['XDG_DATA_HOME'] || join(homedir(), '.local/share')
  const icons = join(data, 'icons/hicolor/512x512/apps')
  const entries = join(data, 'applications')
  const entry = join(entries, `${NAME}.desktop`)
  const exec = `Exec="${appImage.replace(/["`$\\]/g, '\\$&')}" %U`
  const current = await readFile(entry, 'utf8').catch(() => '')
  if (current.includes(`${exec}\n`)) return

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
