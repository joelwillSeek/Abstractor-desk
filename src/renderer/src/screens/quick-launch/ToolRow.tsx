import type { Platform, ToolStatus, ToolView } from '../../../../shared/types'
import { PlatformPills } from '../../components/tools/PlatformPills'
import { RunButton } from '../../components/tools/RunButton'
import { ToolMenu } from '../../components/tools/ToolMenu'
import { ToolStatusBadge } from '../../components/tools/ToolStatusBadge'
import { Icon } from '../../components/ui/Icon'
import { ListItem } from '../../components/ui/ListItem'
import { useUiStore } from '../../stores/ui'
import { PortLink } from './PortLink'
import { ToolTitle } from './ToolTitle'

interface Props {
  tool: ToolView
  platform: Platform
  status?: ToolStatus
  previousId?: string
  nextId?: string
  onMove: (id: string, targetId: string) => void
}

export const ToolRow = ({ tool, platform, status, previousId, nextId, onMove }: Props) => {
  const setFilter = useUiStore((state) => state.setPlatformFilter)

  return (
    <ListItem>
      {/* Native dragging sits inside, because motion uses the onDrag names for itself. */}
      <div
        draggable
        onDragStart={(event) => event.dataTransfer.setData('text/plain', tool.id)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          onMove(event.dataTransfer.getData('text/plain'), tool.id)
        }}
        className="flex flex-col gap-2 px-4 py-3 transition-colors duration-100 hover:bg-muted/60 md:grid md:grid-cols-12 md:items-center md:gap-3"
      >
        <div className="flex min-w-0 items-center gap-2 md:col-span-3">
          <div className="flex shrink-0 flex-col">
            {(
              [
                ['up', previousId],
                ['down', nextId]
              ] as const
            ).map(([direction, target]) => (
              <button
                key={direction}
                type="button"
                disabled={!target}
                aria-label={`Move ${tool.name} ${direction}`}
                onClick={() => target && onMove(tool.id, target)}
                className="inline-flex h-4 w-5 items-center justify-center rounded-sm text-on-surface-variant hover:bg-hover disabled:opacity-30"
              >
                <Icon name={`keyboard_arrow_${direction}`} className="text-[16px]" />
              </button>
            ))}
          </div>
          <Icon name="drag_indicator" className="cursor-grab text-[16px] text-on-surface-variant" />
          <ToolTitle tool={tool} />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-1 md:col-span-4">
          <code className="max-w-full rounded-control bg-muted px-2 py-1 font-mono text-mono-sm break-all text-on-surface-variant">
            {tool.commands[platform] || 'No command for this platform'}
          </code>
          <PlatformPills commands={tool.commands} active={platform} onSelect={setFilter} />
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2 md:col-span-3">
          <ToolStatusBadge status={status} />
          <PortLink tool={tool} running={status?.state === 'running'} />
          {status?.message && (
            <span
              className="w-full truncate font-mono text-mono-sm text-error"
              title={status.message}
            >
              {status.message}
            </span>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 md:col-span-2">
          <RunButton tool={tool} status={status} />
          <ToolMenu tool={tool} />
        </div>
      </div>
    </ListItem>
  )
}
