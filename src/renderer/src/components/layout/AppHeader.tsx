import { useDrive } from '../../queries/drive'
import { useSettings } from '../../queries/settings'
import { useTools } from '../../queries/tools'
import { useUiStore } from '../../stores/ui'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { IconButton } from '../ui/IconButton'
import { StatusDot } from '../ui/StatusDot'

export const AppHeader = () => {
  const sidebarOpen = useUiStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen)
  const setPage = useUiStore((state) => state.setPage)
  const openDialog = useUiStore((state) => state.openDialog)
  const { running, stopAll } = useTools()
  const { sync, syncNow } = useDrive()
  const { dark, update } = useSettings()

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <IconButton
          icon="dock_to_left"
          label="Toggle sidebar"
          variant="outline"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen(!sidebarOpen)}
        />
        <Badge variant={running.length ? 'success' : 'neutral'} dot role="status">
          {running.length} running
        </Badge>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPage('drive')}
          className="hidden items-center gap-2 rounded-full border border-outline-variant bg-muted px-3 py-1 text-label-sm hover:bg-hover sm:inline-flex"
        >
          <StatusDot on={Boolean(sync?.connected && !sync.error)} />
          <Icon
            name={sync?.connected ? 'cloud_done' : 'cloud_off'}
            className="text-[16px] text-success"
          />
          {sync?.account?.email ?? (sync?.connected ? 'Google Drive' : 'Not connected')}
        </button>
        {sync?.connected && (
          <IconButton
            icon="sync"
            label={sync.syncing ? 'Syncing…' : 'Sync now'}
            variant="outline"
            iconClassName={sync.syncing ? 'animate-spin' : undefined}
            disabled={sync.syncing}
            onClick={() => syncNow.mutate()}
          />
        )}
        <IconButton
          icon={dark ? 'light_mode' : 'dark_mode'}
          label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          variant="outline"
          onClick={() => update({ theme: dark ? 'light' : 'dark' })}
        />
        <Button onClick={() => stopAll.mutate()} disabled={stopAll.isPending}>
          Stop All
        </Button>
        <Button variant="primary" icon="add" onClick={() => openDialog({ type: 'add-tool' })}>
          Add Tool
        </Button>
      </div>
    </header>
  )
}
