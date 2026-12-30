import {
  DEFAULT_SHORTCUTS,
  SHORTCUT_ACTIONS,
  type ShortcutId
} from '../../../../shared/shortcuts'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useSettings } from '../../queries/settings'
import { ShortcutRecorder } from './ShortcutRecorder'

export const ShortcutsSection = () => {
  const { settings, update } = useSettings()

  /** A combination belongs to one action, so it is taken away from any other. */
  const assign = (id: ShortcutId, combo: string) => {
    const shortcuts = { ...settings.shortcuts }
    for (const action of SHORTCUT_ACTIONS) {
      if (combo && shortcuts[action.id] === combo) shortcuts[action.id] = ''
    }
    update({ shortcuts: { ...shortcuts, [id]: combo } })
  }

  return (
    <Card>
      <PanelHeader
        title="Keyboard shortcuts"
        description="Click one, then press the new keys. Backspace removes it, Escape cancels."
      >
        <Button icon="restart_alt" onClick={() => update({ shortcuts: DEFAULT_SHORTCUTS })}>
          Reset all
        </Button>
      </PanelHeader>
      <ul className="divide-y divide-outline-variant">
        {SHORTCUT_ACTIONS.map(({ id, label }) => (
          <li key={id} className="flex items-center justify-between gap-3 px-4 py-2">
            <span className="text-body-md">{label}</span>
            <ShortcutRecorder
              label={label}
              combo={settings.shortcuts[id]}
              onChange={(combo) => assign(id, combo)}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}
