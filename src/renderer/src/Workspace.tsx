import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import type { Page } from '../../shared/types'
import { AppDialogs } from './AppDialogs'
import { ShortcutListener } from './components/shortcuts/ShortcutListener'
import { AppHeader } from './components/layout/AppHeader'
import { Sidebar } from './components/layout/Sidebar'
import { StatStrip } from './components/layout/StatStrip'
import { TitleBar } from './components/layout/TitleBar'
import { WindowMenus } from './components/layout/WindowMenus'
import { cn } from './components/ui/cn'
import { fadeUp } from './components/ui/motion'
import { AutoRunPage } from './screens/auto-run/AutoRunPage'
import { DrivePage } from './screens/drive/DrivePage'
import { McpPage } from './screens/mcp-servers/McpPage'
import { NetworkPage } from './screens/network/NetworkPage'
import { QuickLaunchPage } from './screens/quick-launch/QuickLaunchPage'
import { UpdatesPage } from './screens/updates/UpdatesPage'
import { SettingsPage } from './screens/settings/SettingsPage'
import { useSettings } from './queries/settings'
import { useUiStore } from './stores/ui'

const SCREENS: Record<Page, () => ReactNode> = {
  'quick-launch': QuickLaunchPage,
  'auto-run': AutoRunPage,
  mcp: McpPage,
  drive: DrivePage,
  settings: SettingsPage,
  updates: UpdatesPage,
  // Left out of built apps.
  network: import.meta.env.DEV ? NetworkPage : () => null
}

/** The stats are about running tools, so only the pages that list them show them. */
const STATS_PAGES: Page[] = ['quick-launch', 'auto-run']

/** The unlocked app. */
export const Workspace = () => {
  const page = useUiStore((state) => state.page)
  const sidebarOpen = useUiStore((state) => state.sidebarOpen)
  const { settings } = useSettings()
  const Screen = SCREENS[page]

  return (
    <>
      <TitleBar>
        <WindowMenus />
      </TitleBar>
      <div
        className={cn(
          // The left padding leaves room for the icon strip.
          'flex-1 overflow-y-auto p-4 pl-24 transition-[padding] duration-200 sm:p-8 sm:pl-28',
          sidebarOpen && 'lg:pl-80'
        )}
      >
        <main className="mx-auto flex max-w-6xl flex-col gap-4">
          <AppHeader />
          {settings.showStats && STATS_PAGES.includes(page) && <StatStrip />}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={page} className="flex flex-col gap-4" {...fadeUp}>
              <Screen />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <Sidebar />
      <AppDialogs />
      <ShortcutListener />
    </>
  )
}
