import { AnimatePresence } from 'motion/react'
import { useTools } from '../../queries/tools'
import { useUiStore } from '../../stores/ui'
import { PLATFORM_META } from '../../../../shared/platform'
import { currentPlatform } from '../../components/tools/currentPlatform'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PlatformFilter } from './PlatformFilter'
import { ToolRow } from './ToolRow'

export const QuickLaunchPage = () => {
  const { tools: all, loaded, statuses, move } = useTools()
  const filter = useUiStore((state) => state.platformFilter)
  const openDialog = useUiStore((state) => state.openDialog)
  const visible = filter === 'all' ? all : all.filter((tool) => tool.commands[filter])
  const platform = filter === 'all' ? currentPlatform : filter

  return (
    <>
      <PlatformFilter count={visible.length} platform={platform} />
      <Card aria-label="Saved local tools">
        <div className="hidden grid-cols-12 gap-3 rounded-t-md border-b border-outline-variant bg-muted px-4 py-2 text-label-sm text-on-surface-variant md:grid">
          <span className="col-span-3">Tool</span>
          <span className="col-span-4">Command ({PLATFORM_META[platform].label})</span>
          <span className="col-span-3">Status &amp; Port</span>
          <span className="col-span-2 text-right">Run</span>
        </div>
        {loaded && visible.length === 0 && (
          <EmptyState
            message={
              all.length === 0
                ? 'No tools saved yet.'
                : `No tools configured for ${PLATFORM_META[platform].label} yet.`
            }
          >
            <Button variant="primary" icon="add" onClick={() => openDialog({ type: 'add-tool' })}>
              Add Tool
            </Button>
          </EmptyState>
        )}
        <ul className="divide-y divide-outline-variant">
          <AnimatePresence initial={false}>
            {visible.map((tool, index) => (
              <ToolRow
                key={tool.id}
                tool={tool}
                platform={platform}
                status={statuses[tool.id]}
                previousId={visible[index - 1]?.id}
                nextId={visible[index + 1]?.id}
                onMove={move}
              />
            ))}
          </AnimatePresence>
        </ul>
      </Card>
    </>
  )
}
