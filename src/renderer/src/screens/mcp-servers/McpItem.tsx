import type { ToolStatus, ToolView } from '../../../../shared/types'
import { currentPlatform } from '../../components/tools/currentPlatform'
import { RunButton } from '../../components/tools/RunButton'
import { ToolMenu } from '../../components/tools/ToolMenu'
import { ToolStatusBadge } from '../../components/tools/ToolStatusBadge'
import { ListItem } from '../../components/ui/ListItem'
import { StatusDot } from '../../components/ui/StatusDot'

export const McpItem = ({ tool, status }: { tool: ToolView; status?: ToolStatus }) => (
  <ListItem>
    <div className="flex items-center justify-between gap-2 px-4 py-3">
      <div className="flex min-w-0 items-center gap-2">
        <StatusDot on={status?.state === 'running'} />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-title-sm">{tool.name}</span>
          <span className="truncate font-mono text-mono-sm text-on-surface-variant">
            {tool.transport} · {tool.commands[currentPlatform] || 'No command for this platform'}
          </span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <ToolStatusBadge status={status} />
        <RunButton tool={tool} status={status} />
        <ToolMenu tool={tool} />
      </div>
    </div>
  </ListItem>
)
