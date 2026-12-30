import type { ToolView } from '../../../../shared/types'
import { useTools } from '../../queries/tools'
import { ConfirmDialog } from '../ui/ConfirmDialog'

export const DeleteDialog = ({ tool, onClose }: { tool: ToolView; onClose: () => void }) => {
  const { remove } = useTools()

  return (
    <ConfirmDialog
      title={`Delete ${tool.name}?`}
      confirmLabel="Delete"
      danger
      onClose={onClose}
      onConfirm={() => remove.mutate(tool.id, { onSuccess: onClose })}
    >
      <p className="text-body-md">
        It is stopped and removed from this device and from your synced devices.
      </p>
    </ConfirmDialog>
  )
}
