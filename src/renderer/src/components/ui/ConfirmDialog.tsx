import type { ReactNode } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'

interface Props {
  title: string
  confirmLabel: string
  danger?: boolean
  onConfirm: () => void
  onClose: () => void
  children: ReactNode
}

export const ConfirmDialog = ({
  title,
  confirmLabel,
  danger,
  onConfirm,
  onClose,
  children
}: Props) => (
  <Modal title={title} onClose={onClose}>
    {children}
    <div className="flex justify-end gap-2">
      <Button onClick={onClose}>Cancel</Button>
      <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
        {confirmLabel}
      </Button>
    </div>
  </Modal>
)
