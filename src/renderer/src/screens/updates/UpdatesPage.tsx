import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useSettings } from '../../queries/settings'
import { useUpdates } from '../../queries/updates'

export const UpdatesPage = () => {
  const { updates, check, install, openRelease } = useUpdates()
  const { settings } = useSettings()
  if (!updates) return null

  return (
    <Card>
      <PanelHeader title="Updates" description={`Releases of ${settings.updateRepo} on GitHub.`}>
        <Button icon="refresh" disabled={updates.checking} onClick={() => check.mutate()}>
          {updates.checking ? 'Checking…' : 'Check now'}
        </Button>
      </PanelHeader>
      <div className="flex flex-col items-start gap-3 p-4">
        <p className="text-body-md">You have version {updates.current}.</p>
        {updates.error && <p className="text-body-sm text-error">{updates.error}</p>}
        {updates.latest && (
          <>
            <Badge variant={updates.available ? 'primary' : 'success'}>
              {updates.available ? `Version ${updates.latest} is available` : 'Up to date'}
            </Badge>
            {updates.notes && (
              <pre className="max-h-72 w-full overflow-auto rounded-control bg-muted p-3 text-body-sm whitespace-pre-wrap select-text">
                {updates.notes}
              </pre>
            )}
            {updates.canInstall && (
              <>
                <Button
                  variant="primary"
                  icon="download"
                  disabled={updates.progress !== null}
                  onClick={() => install.mutate()}
                >
                  {updates.progress === null
                    ? 'Download and install'
                    : `Downloading ${updates.progress}%`}
                </Button>
                <p className="text-body-sm text-on-surface-variant">
                  The app restarts, and tools it started are stopped.
                </p>
              </>
            )}
            <Button
              variant={updates.available && !updates.canInstall ? 'primary' : undefined}
              icon="open_in_new"
              onClick={() => openRelease.mutate()}
            >
              Open release page
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
