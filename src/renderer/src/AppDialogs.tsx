import { AnimatePresence } from 'motion/react'
import { ApproveDialog } from './components/tools/ApproveDialog'
import { DeleteDialog } from './components/tools/DeleteDialog'
import { ActivityLogModal } from './screens/activity-log/ActivityLogModal'
import { AddMcpModal } from './screens/add-mcp/AddMcpModal'
import { AddToolModal } from './screens/add-tool/AddToolModal'
import { ShortcutsDialog } from './components/shortcuts/ShortcutsDialog'
import { useSettings } from './queries/settings'
import { useTools } from './queries/tools'
import { useUiStore, type Dialog } from './stores/ui'

/** The one dialog that is open, if any. */
export const AppDialogs = () => {
  const requested = useUiStore((state) => state.dialog)
  const { settings, loaded } = useSettings()
  // On the first start the shortcut list is shown until it is closed.
  const firstStart = loaded && !settings.seenShortcuts
  const dialog: Dialog | null = requested ?? (firstStart ? { type: 'shortcuts' } : null)

  // Keeps a closing dialog on screen until it has faded out.
  return (
    <AnimatePresence>{dialog && <OpenDialog key={dialog.type} dialog={dialog} />}</AnimatePresence>
  )
}

const OpenDialog = ({ dialog }: { dialog: Dialog }) => {
  const closeDialog = useUiStore((state) => state.closeDialog)
  const { settings, update } = useSettings()
  const { tools } = useTools()
  const close = () => {
    closeDialog()
    if (dialog.type === 'shortcuts' && !settings.seenShortcuts) update({ seenShortcuts: true })
  }

  if (dialog.type === 'shortcuts') return <ShortcutsDialog onClose={close} />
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
