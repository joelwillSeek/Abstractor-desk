import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useDrive } from '../../queries/drive'
import { DriveAccount } from './DriveAccount'
import { DriveConnect } from './DriveConnect'

export const DrivePage = () => {
  const { sync } = useDrive()
  if (!sync) return null

  return (
    <Card>
      <PanelHeader
        title="Google Drive Sync"
        description="Keep your tools, MCP servers and auto-run queue the same on every device."
      >
        <Badge variant={sync.connected ? 'success' : 'neutral'}>
          {sync.connected ? 'Connected' : 'Not connected'}
        </Badge>
      </PanelHeader>
      <div className="flex flex-col gap-4 p-4">
        {sync.error && (
          <p role="alert" className="rounded-control bg-error-container px-3 py-2 text-body-sm text-on-error-container">
            {sync.error}
          </p>
        )}
        {sync.connected ? <DriveAccount sync={sync} /> : <DriveConnect configured={sync.configured} />}
        <p className="text-body-sm text-on-surface-variant">
          Commands are uploaded as written, so do not put passwords or tokens in them. Commands that
          arrive from another device wait for your approval before they can run here. Settings and
          the lock password sync too. Activity logs
          stay on this device.
        </p>
      </div>
    </Card>
  )
}
