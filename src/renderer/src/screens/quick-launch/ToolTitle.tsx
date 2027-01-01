import type { ToolView } from '../../../../shared/types'
import { AgentBadge } from '../../components/tools/AgentBadge'
import { Badge } from '../../components/ui/Badge'

const describe = (tool: ToolView) => {
  const source = tool.kind === 'mcp' ? `MCP · ${tool.transport}` : tool.presetId ? 'Preset' : 'Custom'
  if (tool.trigger === 'off') return source
  if (tool.trigger === 'launch') return `${source} · Auto-Run`
  return `${source} · Scheduled ${tool.schedule?.time} (${tool.schedule?.cadence})`
}

export const ToolTitle = ({ tool }: { tool: ToolView }) => (
  <div className="flex min-w-0 flex-col">
    <div className="flex flex-wrap items-center gap-1">
      <span className="text-title-md">{tool.name}</span>
      {tool.changedByAgent && <AgentBadge />}
      {tool.needsApproval &&<Badge variant="error">Needs approval</Badge>}
    </div>
    <span className="text-label-sm text-on-surface-variant">{describe(tool)}</span>
  </div>
)
