// The text sizes chosen in the desktop's settings. Only Linux is read: elsewhere the app's own
// sizes are used.
import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import type { FontSizes } from '../../shared/types'

const run = promisify(execFile)

/** Desktops give points; CSS wants pixels, at 96 to the inch. */
const toPixels = (points: string | undefined) => {
  const value = Number(points)
  return value > 0 ? Math.round(((value * 4) / 3) * 10) / 10 : undefined
}

/** KDE keeps each kind as `name=Family,points,...`. Kinds left at their default are not listed. */
const fromKde = async (): Promise<FontSizes> => {
  const config = process.env['XDG_CONFIG_HOME'] || join(homedir(), '.config')
  const text = await readFile(join(config, 'kdeglobals'), 'utf8')
  const size = (key: string) =>
    toPixels(text.match(new RegExp(`^${key}=[^,\\n]*,([\\d.]+)`, 'm'))?.[1])
  return {
    general: size('font'),
    small: size('smallestReadableFont'),
    menu: size('menuFont'),
    fixed: size('fixed')
  }
}

/** GNOME and its relatives answer `'Family Name 11'`. They have no small or menu size. */
const fromGnome = async (): Promise<FontSizes> => {
  const size = async (key: string) => {
    const { stdout } = await run('gsettings', ['get', 'org.gnome.desktop.interface', key], {
      timeout: 3000
    })
    return toPixels(stdout.match(/([\d.]+)'\s*$/)?.[1])
  }
  return { general: await size('font-name'), fixed: await size('monospace-font-name') }
}

/** Empty when nothing can be read, so the app's own sizes stay. */
export const readFontSizes = async (): Promise<FontSizes> => {
  if (process.platform !== 'linux') return {}
  const kde = process.env['XDG_CURRENT_DESKTOP']?.includes('KDE')
  return (kde ? fromKde() : fromGnome()).catch(() => ({}))
}
