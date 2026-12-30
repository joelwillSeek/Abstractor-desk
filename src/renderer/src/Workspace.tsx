import type { ReactNode } from 'react'
import type { Page } from '../../shared/types'
import { AppDialogs } from './AppDialogs'
import { AppHeader } from './components/layout/AppHeader'
import { Sidebar } from './components/layout/Sidebar'
import { StatStrip } from './components/layout/StatStrip'
import { TitleBar } from './components/layout/TitleBar'
import { WindowMenus } from './components/layout/WindowMenus'
import { cn } from './components/ui/cn'
import { AutoRunPage } from './screens/auto-run/AutoRunPage'
import { DrivePage } from './screens/drive/DrivePage'
import { McpPage } from './screens/mcp-servers/McpPage'
import { QuickLaunchPage } from './screens/quick-launch/QuickLaunchPage'
import { SettingsPage } from './screens/settings/SettingsPage'
import { useSettings } from './queries/settings'
import { useUiStore } from './stores/ui'

const SCREENS: Record<Page, () => ReactNode> = {
  'quick-launch': QuickLaunchPage,
  'auto-run': AutoRunPage,
  mcp: McpPage,
  drive: DrivePage,
  settings: SettingsPage
}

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
      <div className={cn('flex-1 overflow-y-auto p-4 sm:p-8', sidebarOpen && 'lg:pl-80')}>
        <main className="mx-auto flex max-w-6xl flex-col gap-4">
          <AppHeader />
          {settings.showStats && <StatStrip />}
          <Screen />
        </main>
      </div>
      {sidebarOpen && <Sidebar />}
      <AppDialogs />
    </>
  )
}
