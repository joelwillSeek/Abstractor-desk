import { platformsWithCommand, PLATFORM_META } from '../../../../shared/platform'
import type { ToolView } from '../../../../shared/types'
import { useTools } from '../../queries/tools'
import { ConfirmDialog } from '../ui/ConfirmDialog'

export const ApproveDialog = ({ tool, onClose }: { tool: ToolView; onClose: () => void }) => {
  const { approve } = useTools()

  return (
    <ConfirmDialog
      title={`Allow ${tool.name} to run here?`}
      confirmLabel="Approve"
      onClose={onClose}
      onConfirm={() => approve.mutate(tool, { onSuccess: onClose })}
    >
      <p className="text-body-md">
        These commands came from another device or from an agent. Approve them only if you recognise them.
      </p>
      {(['commands', 'stopCommands'] as const).flatMap((field) =>
        platformsWithCommand(tool[field]).map((platform) => (
          <div key={`${field}-${platform}`} className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-variant">
              {PLATFORM_META[platform].label}
              {field === 'stopCommands' && ' (stop)'}
            </span>
            <code className="rounded-control bg-muted px-2 py-1 font-mono text-mono-sm break-all">
              {tool[field][platform]}
            </code>
          </div>
        ))
      )}
    </ConfirmDialog>
  )
}
