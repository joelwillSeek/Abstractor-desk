import type { Transition } from 'motion/react'

/** Shared timing, from the design: quick to enter, quicker to leave. */
export const ENTER: Transition = { duration: 0.18, ease: [0.2, 0, 0, 1] }
export const EXIT: Transition = { duration: 0.12, ease: [0.3, 0, 1, 1] }

/** Fades in while rising a little. Spread onto a motion element. */
export const fadeUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: ENTER },
  exit: { opacity: 0, y: -4, transition: EXIT }
}
