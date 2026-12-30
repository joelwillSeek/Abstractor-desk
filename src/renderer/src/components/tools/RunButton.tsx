import { isEndpoint } from '../../../../shared/platform'
import type { ToolStatus, ToolView } from '../../../../shared/types'
import { useTools } from '../../queries/tools'
import { useUiStore } from '../../stores/ui'
import { Button } from '../ui/Button'
import { currentPlatform } from './currentPlatform'

export const RunButton = ({ tool, status }: { tool: ToolView; status?: ToolStatus }) => {
  const { start, stop } = useTools()
  const openDialog = useUiStore((state) => state.openDialog)
  const command = tool.commands[currentPlatform]
  const active = status?.state === 'running' || status?.state === 'starting'
  const className = 'min-w-19'

  if (tool.needsApproval) {
    return (
      <Button
        size="sm"
        icon="verified_user"
        className={className}
        onClick={() => openDialog({ type: 'approve', id: tool.id })}
      >
        Review
      </Button>
    )
  }
  if (tool.kind === 'mcp' && isEndpoint(command)) return null
  return active ? (
    <Button
      size="sm"
      variant="danger"
      icon="stop"
      className={className}
      aria-label={`Stop ${tool.name}`}
      disabled={stop.isPending}
      onClick={() => stop.mutate(tool.id)}
    >
      Stop
    </Button>
  ) : (
    <Button
      size="sm"
      variant="primary"
      icon="play_arrow"
      className={className}
      aria-label={`Start ${tool.name}`}
      disabled={!command || start.isPending}
      title={command ? undefined : 'No command for this operating system'}
      onClick={() => start.mutate(tool.id)}
    >
      Start
    </Button>
  )
}
