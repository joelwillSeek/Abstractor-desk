import { useState } from 'react'
import type { ToolView } from '../../../../shared/types'
import { Modal } from '../../components/ui/Modal'
import { SegmentedControl } from '../../components/ui/SegmentedControl'
import { PresetGrid } from './PresetGrid'
import { ToolForm } from './ToolForm'

/** Adds a tool, or edits the one passed in. */
export const AddToolModal = ({ tool, onClose }: { tool?: ToolView; onClose: () => void }) => {
  const [tab, setTab] = useState<'custom' | 'presets'>('custom')

  return (
    <Modal
      title={tool ? 'Edit Tool' : 'Add Tool'}
      description="Each operating system runs its own command."
      onClose={onClose}
    >
      {!tool && (
        <SegmentedControl
          label="Tool source"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'custom', label: 'Custom Tool' },
            { value: 'presets', label: 'Pre-configured' }
          ]}
        />
      )}
      {tab === 'custom' ? <ToolForm tool={tool} onClose={onClose} /> : <PresetGrid />}
    </Modal>
  )
}
