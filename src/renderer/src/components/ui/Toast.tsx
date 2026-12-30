import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Icon } from './Icon'
import { fadeUp } from './motion'

interface Props {
  message: string
  icon: string
  onDone: () => void
}

/** A popover, so it stays visible above open dialogs. */
export const Toast = ({ message, icon, onDone }: Props) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.showPopover()
    const timer = setTimeout(onDone, 5000)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <motion.div
      {...fadeUp}
      ref={ref}
      popover="manual"
      role="status"
      className="fixed inset-auto right-4 bottom-4 m-0 max-w-md items-center gap-2 rounded-control bg-inverse px-3 py-2 text-body-sm text-on-inverse open:flex"
    >
      <Icon name={icon} className="text-[16px]" />
      {message}
    </motion.div>
  )
}
