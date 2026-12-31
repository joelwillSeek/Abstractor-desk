import { useDrive } from '../../queries/drive'
import { useUiStore } from '../../stores/ui'
import { Avatar } from '../ui/Avatar'
import { cn } from '../ui/cn'

export const SidebarAccount = ({ collapsed }: { collapsed: boolean }) => {
  const account = useDrive().sync?.account
  const setPage = useUiStore((state) => state.setPage)

  return (
    <button
      type="button"
      onClick={() => setPage('drive')}
      className={cn(
        'mt-auto flex items-center gap-2 border-t border-outline-variant pt-3 text-left hover:opacity-80',
        collapsed && 'justify-center'
      )}
    >
      <Avatar name={account?.name ?? '?'} />
      <span className={collapsed ? 'sr-only' : 'flex min-w-0 flex-col'}>
        <span className="truncate text-title-sm">{account?.name ?? 'Not signed in'}</span>
        <span className="truncate text-body-sm text-on-surface-variant">
          {account?.email ?? 'Connect Google Drive'}
        </span>
      </span>
    </button>
  )
}
