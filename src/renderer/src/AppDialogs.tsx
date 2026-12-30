import { ApproveDialog } from './components/tools/ApproveDialog'
import { DeleteDialog } from './components/tools/DeleteDialog'
import { ActivityLogModal } from './screens/activity-log/ActivityLogModal'
import { AddMcpModal } from './screens/add-mcp/AddMcpModal'
import { AddToolModal } from './screens/add-tool/AddToolModal'
import { useTools } from './queries/tools'
import { useUiStore } from './stores/ui'

/** The one dialog that is open, if any. */
export const AppDialogs = () => {
  const dialog = useUiStore((state) => state.dialog)
  const close = useUiStore((state) => state.closeDialog)
  const { tools } = useTools()

  if (!dialog) return null
  if (dialog.type === 'add-tool') return <AddToolModal onClose={close} />
  if (dialog.type === 'add-mcp') return <AddMcpModal onClose={close} />

  const tool = tools.find((item) => item.id === dialog.id)
  if (!tool) return null
  if (dialog.type === 'logs') return <ActivityLogModal tool={tool} onClose={close} />
  if (dialog.type === 'delete') return <DeleteDialog tool={tool} onClose={close} />
  if (dialog.type === 'approve') return <ApproveDialog tool={tool} onClose={close} />
  const Edit = tool.kind === 'mcp' ? AddMcpModal : AddToolModal
  return <Edit tool={tool} onClose={close} />
}
