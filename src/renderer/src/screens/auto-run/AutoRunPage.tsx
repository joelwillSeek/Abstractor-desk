import { AnimatePresence } from 'motion/react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useTools } from '../../queries/tools'
import { AutoRunItem } from './AutoRunItem'

export const AutoRunPage = () => {
  const { queued, statuses, startQueue } = useTools()

  return (
    <Card>
      <PanelHeader
        title="Auto Run Queue"
        description="Tools started automatically on app launch or on a time schedule."
      >
        <Button
          variant="primary"
          icon="bolt"
          disabled={queued.length === 0 || startQueue.isPending}
          onClick={() => startQueue.mutate()}
        >
          Start Auto-Run Queue
        </Button>
      </PanelHeader>
      {queued.length === 0 && (
        <EmptyState message="Nothing is set to auto-run. Enable it from Add Tool or a row menu." />
      )}
      <ul className="divide-y divide-outline-variant">
        <AnimatePresence initial={false}>
          {queued.map((tool) => (
            <AutoRunItem key={tool.id} tool={tool} status={statuses[tool.id]} />
          ))}
        </AnimatePresence>
      </ul>
    </Card>
  )
}
