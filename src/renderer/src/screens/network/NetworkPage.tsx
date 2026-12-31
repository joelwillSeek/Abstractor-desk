import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useNetworkLog } from '../../queries/network'
import { ExportMenu } from './ExportMenu'
import { NetworkItem } from './NetworkItem'

export const NetworkPage = () => {
  const { entries, clear } = useNetworkLog()

  return (
    <Card>
      <PanelHeader
        title="Network"
        description="HTTP calls made by the app, newest first. Development only; secrets are hidden."
      >
        <ExportMenu disabled={!entries.length} />
        <Button icon="delete" disabled={!entries.length} onClick={() => clear.mutate()}>
          Clear
        </Button>
      </PanelHeader>
      {entries.length === 0 && (
        <EmptyState message="No calls yet. Connect or sync Google Drive to see them." />
      )}
      <ul className="divide-y divide-outline-variant">
        {[...entries].reverse().map((entry) => (
          <NetworkItem key={entry.id} entry={entry} />
        ))}
      </ul>
    </Card>
  )
}
