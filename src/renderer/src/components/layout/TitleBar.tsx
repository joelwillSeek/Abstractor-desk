import type { ReactNode } from 'react'
import { useSettings } from '../../queries/settings'
import { useMaximized } from '../../queries/window'
import { cn } from '../ui/cn'
import { IconButton } from '../ui/IconButton'
import { Logo } from '../ui/Logo'

export const TitleBar = ({ children }: { children?: ReactNode }) => {
  const os = window.api.window.os
  const maximized = useMaximized()
  const { settings } = useSettings()
  // The system draws the name and buttons then; only the menus are left to show.
  const native = settings.nativeTitleBar
  if (native && !children) return null

  return (
    <div
      role="banner"
      className={cn(
        'app-drag flex h-9 shrink-0 items-center justify-between gap-3 border-b border-outline-variant bg-chrome px-3',
        // Room for the native controls that macOS and Windows draw themselves.
        !native && os === 'darwin' && 'pl-20',
        !native && os === 'win32' && 'pr-36'
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {!native && (
          <>
            <Logo className="size-3.5" />
            <h1 className="font-headline text-title-sm font-normal">Abstractor</h1>
          </>
        )}
        {children}
      </div>
      {os === 'linux' && !native && (
        <div className="app-no-drag flex shrink-0 items-center gap-1">
          <IconButton
            icon="remove"
            iconClassName="text-[14px]"
            label="Minimize window"
            onClick={window.api.window.minimize}
          />
          <IconButton
            icon={maximized ? 'filter_none' : 'crop_square'}
            iconClassName="text-[13px]"
            label={maximized ? 'Restore window' : 'Maximize window'}
            onClick={window.api.window.toggleMaximize}
          />
          <IconButton
            icon="close"
            iconClassName="text-[14px]"
            label="Close window (keeps running in the tray)"
            className="hover:bg-error-container!"
            onClick={window.api.window.close}
          />
        </div>
      )}
    </div>
  )
}
