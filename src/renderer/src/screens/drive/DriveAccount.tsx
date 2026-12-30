import type { SyncState } from '../../../../shared/types'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { useDrive } from '../../queries/drive'

export const DriveAccount = ({ sync }: { sync: SyncState }) => {
  const { syncNow, disconnect } = useDrive()

  return (
    <>
      {sync.account && (
        <div className="flex items-center gap-3">
          <Avatar name={sync.account.name} />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-title-md">{sync.account.name}</span>
            <span className="truncate text-body-sm text-on-surface-variant">
              {sync.account.email}
            </span>
          </div>
        </div>
      )}
      <div className="flex items-center gap-2 rounded-control border border-outline-variant bg-muted px-3 py-2 text-on-surface-variant">
        <Icon name="folder" className="text-[16px]" />
        <span className="truncate font-mono text-mono-md">My Drive/Abstractor/</span>
      </div>
      <p className="text-body-sm text-on-surface-variant">
        Last synced:{' '}
        {sync.lastSyncedAt ? new Date(sync.lastSyncedAt).toLocaleString() : 'not yet'}
      </p>
      {!sync.remembered && (
        <p className="text-body-sm text-error">
          No system password store was found, so you will need to sign in again after a restart.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" icon="sync" disabled={sync.syncing} onClick={() => syncNow.mutate()}>
          {sync.syncing ? 'Syncing…' : 'Sync Now'}
        </Button>
        <Button disabled={disconnect.isPending} onClick={() => disconnect.mutate()}>
          Disconnect
        </Button>
      </div>
    </>
  )
}
