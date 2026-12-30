import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { fadeUp } from './motion'

/** A list row that slides to its new place when the list changes. Wrap the list in AnimatePresence. */
export const ListItem = ({ children }: { children: ReactNode }) => (
  <motion.li layout="position" {...fadeUp}>
    {children}
  </motion.li>
)
