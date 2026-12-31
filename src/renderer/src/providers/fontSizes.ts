import type { FontSizes } from '../../../shared/types'

/** The sizes in theme.css, which stand when the system names none. */
const BASE = { general: 14, small: 12, mono: 13 }

/**
 * Sets each text token from the system size of its kind. Sizes the system has no name for, such as
 * headings, keep their proportion to the general one.
 */
export const applyFontSizes = ({ general, small, menu, fixed }: FontSizes) => {
  const set = (token: string, pixels: number) => {
    const limited = Math.min(Math.max(pixels, 9), 40)
    document.documentElement.style.setProperty(`--text-${token}`, `${limited}px`)
  }

  if (general) {
    const scaled = (base: number) => (general * base) / BASE.general
    set('headline-lg', scaled(24))
    set('headline-md', scaled(20))
    set('title-md', scaled(15))
    set('title-sm', scaled(13))
    set('body-md', general)
    set('label-lg', menu ?? scaled(13))
    set('body-sm', small ?? scaled(BASE.small))
    set('label-sm', small ?? scaled(BASE.small))
  }
  if (fixed) {
    set('mono-md', fixed)
    set('mono-sm', (fixed * BASE.small) / BASE.mono)
  }
}
