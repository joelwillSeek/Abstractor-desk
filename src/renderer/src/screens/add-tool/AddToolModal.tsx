import type { ToolView } from '../../../../shared/types'
import { Modal } from '../../components/ui/Modal'
import { ToolForm } from './ToolForm'

/** Adds a tool, or edits the one passed in. */
export const AddToolModal = ({ tool, onClose }: { tool?: ToolView; onClose: () => void }) => (
  <Modal
    title={tool ? 'Edit Tool' : 'Add Tool'}
    description="Each operating system runs its own command."
    onClose={onClose}
  >
    <ToolForm tool={tool} onClose={onClose} />
  </Modal>
)
