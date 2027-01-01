import type { ToolStatus, ToolView } from '../../../../shared/types'
import { AgentBadge } from '../../components/tools/AgentBadge'
import { RunButton }from '../../components/tools/RunButton'
import { ToolMenu } from '../../components/tools/ToolMenu'
import { Badge } from '../../components/ui/Badge'
import { Icon } from '../../components/ui/Icon'
import { IconButton } from '../../components/ui/IconButton'
import { ListItem } from '../../components/ui/ListItem'
import { StatusDot } from '../../components/ui/StatusDot'
import { useTools } from '../../queries/tools'

export const AutoRunItem = ({ tool, status }: { tool: ToolView; status?: ToolStatus }) => {
  const { setAutoRun } = useTools()
  const scheduled = tool.trigger === 'schedule'

  return (
    <ListItem>
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <StatusDot on={status?.state === 'running'} />
          <div className="flex min-w-0 flex-col items-start gap-1">
            <span className="truncate text-title-sm">{tool.name}</span>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={scheduled ? 'primary' : 'success'}>
                <Icon name={scheduled ? 'schedule' : 'bolt'} className="text-[13px]" />
                {scheduled
                  ? `Scheduled · ${tool.schedule?.time} · ${tool.schedule?.cadence}`
                  : 'On app launch'}
              </Badge>
              {tool.changedByAgent && <AgentBadge />}
              {tool.port && (
                <span className="font-mono text-mono-sm text-on-surface-variant">:{tool.port}</span>
              )}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <RunButton tool={tool} status={status} />
          <ToolMenu tool={tool} />
          <IconButton
            icon="close"
            label={`Remove ${tool.name} from auto-run`}
            onClick={() => setAutoRun(tool, false)}
          />
        </div>
      </div>
    </ListItem>
  )
}
