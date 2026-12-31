import { AnimatePresence, motion } from 'motion/react'
import { useSettings } from '../../queries/settings'
import { cn } from '../ui/cn'
import { Icon } from '../ui/Icon'
import { SidebarAccount } from './SidebarAccount'
import { SidebarNav } from './SidebarNav'
import { useSidebarPanel } from './useSidebarPanel'

export const Sidebar = () => {
  const { pinned, expanded, collapsed, unpin, panelProps } = useSidebarPanel()
  // Sits below the custom title bar, when there is one.
  const { customTitleBar } = useSettings().settings

  return (
    <>
      {/* Only a pinned sidebar dims the page on narrow windows. */}
      <AnimatePresence>
        {pinned && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={cn(
              'fixed inset-x-0 bottom-0 z-20 bg-scrim lg:hidden',
              customTitleBar ? 'top-9' : 'top-0'
            )}
            onClick={unpin}
          />
        )}
      </AnimatePresence>
      <motion.aside
        {...panelProps}
        aria-label="Workspace navigation"
        className={cn(
          'fixed bottom-4 left-4 z-30 overflow-x-hidden overflow-y-auto rounded-md border border-outline-variant bg-card p-3',
          customTitleBar ? 'top-12' : 'top-4'
        )}
      >
        {/* A fixed width while open or closing, so the edge slides over the labels. */}
        <div className={cn('flex min-h-full flex-col gap-3', !collapsed && 'w-65.5')}>
          <div
            className={cn(
              'flex items-center border-b border-outline-variant pb-2',
              collapsed ? 'justify-center' : 'justify-between'
            )}
          >
            {!collapsed && (
              <span className="text-label-sm text-on-surface-variant">Navigation</span>
            )}
            {/* Only shows which way it goes. Keeping it open is the header button's job. */}
            <Icon
              name={expanded ? 'chevron_left' : 'chevron_right'}
              className="text-on-surface-variant"
            />
          </div>
          <SidebarNav collapsed={collapsed} />
          <SidebarAccount collapsed={collapsed} />
        </div>
      </motion.aside>
    </>
  )
}
