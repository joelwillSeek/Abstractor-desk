import type { ToolStatus } from '../../../../shared/types'
import { Badge, type BadgeVariant } from '../ui/Badge'

const STATES: Record<ToolStatus['state'], { label: string; variant: BadgeVariant }> = {
  running: { label: 'Running', variant: 'success' },
  starting: { label: 'Starting', variant: 'primary' },
  completed: { label: 'Completed', variant: 'primary' },
  failed: { label: 'Failed', variant: 'error' },
  stopped: { label: 'Stopped', variant: 'neutral' }
}

export const ToolStatusBadge = ({ status }: { status?: ToolStatus }) => {
  const { label, variant } = STATES[status?.state ?? 'stopped']
  return (
    <Badge variant={variant} dot role="status" title={status?.message}>
      {label}
    </Badge>
  )
}
