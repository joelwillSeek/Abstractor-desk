import { useState, type FocusEvent } from 'react'
import { useUiStore } from '../../stores/ui'
import { ENTER, EXIT } from '../ui/motion'

/** In pixels: w-72 and w-16. */
const OPEN_WIDTH = 288
const STRIP_WIDTH = 64

/** When the sidebar is open: kept open by the header button, or hovered for a moment. */
export const useSidebarPanel = () => {
  const pinned = useUiStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen)
  const [hovered, setHovered] = useState(false)
  const expanded = pinned || hovered

  // Labels stay while it closes. Only once it is narrow does it become a strip of icons.
  const [closed, setClosed] = useState(!expanded)
  if (expanded && closed) setClosed(false)

  return {
    pinned,
    expanded,
    collapsed: !expanded && closed,
    unpin: () => setSidebarOpen(false),
    /** Spread onto the `motion.aside`. */
    panelProps: {
      initial: false,
      animate: { width: expanded ? OPEN_WIDTH : STRIP_WIDTH },
      transition: expanded ? ENTER : EXIT,
      onAnimationComplete: () => setClosed(!expanded),
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      // Keyboard focus opens it too. A mouse click does not count, or it would stay open.
      onFocus: (event: FocusEvent) => {
        if (event.target.matches(':focus-visible')) setHovered(true)
      },
      onBlur: (event: FocusEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false)
      }
    }
  }
}
