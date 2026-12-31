import type { SyncState } from '../../../../shared/types'
import { useDrive } from '../../queries/drive'
import { useTools } from '../../queries/tools'
import { StatCard } from './StatCard'

const driveSummary = (sync?: SyncState) => {
  if (!sync?.connected) return { value: 'Off', detail: 'Not connected', icon: 'cloud_off' }
  if (sync.error) return { value: 'Error', detail: sync.error, icon: 'cloud_alert' }
  if (sync.syncing) return { value: 'Syncing', detail: 'Please wait', icon: 'cloud_sync' }
  const time = sync.lastSyncedAt ? new Date(sync.lastSyncedAt).toLocaleTimeString() : 'Not yet'
  return { value: 'Synced', detail: time, icon: 'cloud_done' }
}

export const StatStrip = () => {
  const { tools, running, queued } = useTools()
  const ports = running.flatMap((tool) => (tool.port ? [`:${tool.port}`] : []))
  const drive = driveSummary(useDrive().sync)

  return (
    <section
      aria-label="Workspace overview"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <StatCard
        label="Running Services"
        value={`${running.length} / ${tools.length}`}
        detail="Active in workspace"
        icon="play_circle"
        tone="running"
      />
      <StatCard label="Auto-Run Queue" value={queued.length} detail="Launch or schedule" icon="bolt" tone="accent" />
      <StatCard
        label="Listening Ports"
        value={ports.length}
        detail={ports.join(', ') || 'None'}
        icon="lan"
        tone="success"
      />
      <StatCard label="Google Drive" tone="success" {...drive} />
    </section>
  )
}
