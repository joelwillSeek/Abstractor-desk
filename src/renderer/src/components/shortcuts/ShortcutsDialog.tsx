import { SHORTCUT_ACTIONS } from '../../../../shared/shortcuts'
import { useSettings } from '../../queries/settings'
import { useUiStore } from '../../stores/ui'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { Keys } from './Keys'

const GROUPS = [
  { title: 'Common shortcuts', actions: SHORTCUT_ACTIONS.filter((action) => action.common) },
  { title: 'More shortcuts', actions: SHORTCUT_ACTIONS.filter((action) => !action.common) }
]

export const ShortcutsDialog = ({ onClose }: { onClose: () => void }) => {
  const { settings } = useSettings()
  const setPage = useUiStore((state) => state.setPage)

  return (
    <Modal
      title="Keyboard shortcuts"
      description="You can change them in Settings."
      onClose={onClose}
    >
      {GROUPS.map((group) => (
        <section key={group.title} className="flex flex-col gap-1">
          <h3 className="text-title-sm">{group.title}</h3>
          <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
            {group.actions.map(({ id, label }) => (
              <div key={id} className="flex items-center justify-between gap-3 py-1">
                <dt className="text-body-sm text-on-surface-variant">{label}</dt>
                <dd>
                  <Keys combo={settings.shortcuts[id]} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <div className="flex justify-end gap-2">
        <Button
          onClick={() => {
            setPage('settings')
            onClose()
          }}
        >
          Customize
        </Button>
        <Button variant="primary" onClick={onClose}>
          Got it
        </Button>
      </div>
    </Modal>
  )
}
