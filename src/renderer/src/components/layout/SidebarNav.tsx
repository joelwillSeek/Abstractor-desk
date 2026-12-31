import type { Page } from '../../../../shared/types'
import { useDrive } from '../../queries/drive'
import { useTools } from '../../queries/tools'
import { useUpdates } from '../../queries/updates'
import { useUiStore } from '../../stores/ui'
import { Badge } from '../ui/Badge'
import { StatusDot } from '../ui/StatusDot'
import { NavItem } from './NavItem'

/** The list of pages, with what is worth knowing about each. */
export const SidebarNav = ({ collapsed }: { collapsed: boolean }) => {
  const page = useUiStore((state) => state.page)
  const setPage = useUiStore((state) => state.setPage)
  const { tools, queued } = useTools()
  const connected = useDrive().sync?.connected ?? false
  const updateAvailable = useUpdates().updates?.available

  const pages: { id: Page; label: string; icon: string; count?: number }[] = [
    { id: 'quick-launch', label: 'Quick Launch', icon: 'rocket_launch', count: tools.length },
    { id: 'auto-run', label: 'Auto Run', icon: 'bolt', count: queued.length },
    { id: 'mcp', label: 'MCP Server', icon: 'hub' },
    { id: 'drive', label: 'Google Drive', icon: 'add_to_drive' },
    { id: 'updates', label: 'Updates', icon: 'system_update_alt' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
    ...(import.meta.env.DEV ? [{ id: 'network' as const, label: 'Network', icon: 'lan' }] : [])
  ]

  return (
    <nav aria-label="Workspace pages" className="flex flex-col gap-1">
      {pages.map(({ id, label, icon, count }) => (
        <NavItem
          key={id}
          icon={icon}
          label={label}
          collapsed={collapsed}
          active={page === id}
          onClick={() => setPage(id)}
        >
          {count !== undefined && <Badge className={page === id ? 'bg-card text-on-surface' : undefined}>{count}</Badge>}
          {id === 'drive' && <StatusDot on={connected} />}
          {id === 'updates' && updateAvailable && <Badge variant="primary">New</Badge>}
        </NavItem>
      ))}
    </nav>
  )
}
