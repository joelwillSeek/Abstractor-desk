import { useDrive } from '../../queries/drive'
import { useTools } from '../../queries/tools'
import { useUpdates } from '../../queries/updates'
import { motion } from 'motion/react'
import type { Page } from '../../../../shared/types'
import { useUiStore } from '../../stores/ui'
import { Badge } from '../ui/Badge'
import { IconButton } from '../ui/IconButton'
import { ENTER, EXIT } from '../ui/motion'
import { StatusDot } from '../ui/StatusDot'
import { NavItem } from './NavItem'
import { SidebarAccount } from './SidebarAccount'

export const Sidebar = () => {
  const page = useUiStore((state) => state.page)
  const setPage = useUiStore((state) => state.setPage)
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen)
  const { tools, queued, servers } = useTools()
  const connected = useDrive().sync?.connected ?? false
  const updateAvailable = useUpdates().updates?.available

  const pages: { id: Page; label: string; icon: string; count?: number }[] = [
    { id: 'quick-launch', label: 'Quick Launch', icon: 'rocket_launch', count: tools.length },
    { id: 'auto-run', label: 'Auto Run', icon: 'bolt', count: queued.length },
    { id: 'mcp', label: 'MCP Servers', icon: 'hub', count: servers.length },
    { id: 'drive', label: 'Google Drive', icon: 'add_to_drive' },
    { id: 'updates', label: 'Updates', icon: 'system_update_alt' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
    ...(import.meta.env.DEV ? [{ id: 'network' as const, label: 'Network', icon: 'lan' }] : [])
  ]

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-x-0 top-9 bottom-0 z-20 bg-scrim lg:hidden"
        onClick={() => setSidebarOpen(false)}
      />
      <motion.aside
        initial={{ x: '-110%' }}
        animate={{ x: 0, transition: ENTER }}
        exit={{ x: '-110%', transition: EXIT }}
        aria-label="Workspace navigation"
        className="fixed top-12 bottom-4 left-4 z-30 flex w-72 flex-col gap-3 overflow-y-auto rounded-md border border-outline-variant bg-card p-3"
      >
        <div className="flex items-center justify-between border-b border-outline-variant pb-2">
          <span className="text-label-sm text-on-surface-variant">Navigation</span>
          <IconButton
            icon="chevron_left"
            label="Retract sidebar"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
        <nav aria-label="Workspace pages" className="flex flex-col gap-1">
          {pages.map(({ id, label, icon, count }) => (
            <NavItem
              key={id}
              icon={icon}
              label={label}
              active={page === id}
              onClick={() => setPage(id)}
            >
              {count !== undefined && <Badge>{count}</Badge>}
              {id === 'drive' && <StatusDot on={connected} />}
              {id === 'updates' && updateAvailable && <Badge variant="primary">New</Badge>}
            </NavItem>
          ))}
        </nav>
        <SidebarAccount />
      </motion.aside>
    </>
  )
}
