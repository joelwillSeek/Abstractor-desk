import type { ToolView } from '../../../../shared/types'
import { useTools } from '../../queries/tools'
import { useUiStore } from '../../stores/ui'
import { IconButton } from '../ui/IconButton'
import { Menu } from '../ui/Menu'

export const ToolMenu = ({ tool }: { tool: ToolView }) => {
  const openDialog = useUiStore((state) => state.openDialog)
  const { setAutoRun } = useTools()
  const { id } = tool
  const autoRun = tool.trigger !== 'off'

  return (
    <Menu
      trigger={(props) => (
        <IconButton icon="more_vert" label={`More actions for ${tool.name}`} {...props} />
      )}
      items={[
        { label: 'View logs', icon: 'history', onSelect: () => openDialog({ type: 'logs', id }) },
        { label: 'Edit', icon: 'edit', onSelect: () => openDialog({ type: 'edit', id }) },
        {
          label: autoRun ? 'Disable Auto-Run' : 'Enable Auto-Run',
          icon: 'bolt',
          onSelect: () => setAutoRun(tool, !autoRun)
        },
        {
          label: 'Delete',
          icon: 'delete',
          danger: true,
          onSelect: () => openDialog({ type: 'delete', id })
        }
      ]}
    />
  )
}
