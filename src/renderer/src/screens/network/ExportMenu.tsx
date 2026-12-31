import { Button } from '../../components/ui/Button'
import { Menu, type MenuItem } from '../../components/ui/Menu'
import { useNetworkLog } from '../../queries/network'

/** Copy or save one call, or all of them when no id is given. */
export const ExportMenu = ({ id, disabled }: { id?: string; disabled?: boolean }) => {
  const { exportCalls } = useNetworkLog()
  const items: MenuItem[] = (['copy', 'save'] as const).flatMap((action) =>
    (['markdown', 'text'] as const).map((format) => ({
      label: `${action === 'copy' ? 'Copy' : 'Save'} as ${format === 'markdown' ? 'Markdown' : 'text'}`,
      icon: action === 'copy' ? 'content_copy' : 'download',
      onSelect: () => exportCalls.mutate({ format, action, id })
    }))
  )

  return (
    <Menu
      items={items}
      trigger={(props) => (
        <Button icon="share" disabled={disabled} {...props}>
          Export
        </Button>
      )}
    />
  )
}
