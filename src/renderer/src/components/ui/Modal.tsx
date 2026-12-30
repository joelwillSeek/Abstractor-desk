import { motion } from 'motion/react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { IconButton } from './IconButton'
import { ENTER, EXIT } from './motion'

interface Props {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}

/** The native dialog traps focus and closes on Escape. */
export const Modal = ({ title, description, onClose, children }: Props) => {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <motion.dialog
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0, transition: ENTER }}
      exit={{ opacity: 0, scale: 0.98, transition: EXIT }}
      ref={ref}
      aria-labelledby={titleId}
      // A second Escape can close the dialog without a cancel event.
      onClose={() => !ref.current?.open && onClose()}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="app-no-drag m-auto max-h-[calc(100vh-4rem)] w-[min(48rem,calc(100vw-2rem))] overflow-y-auto rounded-md border border-outline-variant bg-card text-on-surface"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-outline-variant bg-muted px-4 py-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={titleId} className="font-headline text-headline-md">
            {title}
          </h2>
          {description && <p className="text-body-sm text-on-surface-variant">{description}</p>}
        </div>
        <IconButton icon="close" label="Close" onClick={onClose} />
      </div>
      <div className="flex flex-col gap-4 p-4">{children}</div>
    </motion.dialog>
  )
}
