import type { SyncChoice } from '../../../../shared/types'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useDrive } from '../../queries/drive'

const CHOICES: { id: SyncChoice; label: string }[] = [
  { id: 'tools', label: 'Tools and MCP servers' },
  { id: 'settings', label: 'Appearance, shortcuts and auto-lock time' },
  { id: 'lock', label: 'Lock password' }
]

export const SyncSection = () => {
  const { sync, setChoice } = useDrive()
  if (!sync) return null

  return (
    <Card>
      <PanelHeader title="Sync" description="What is kept on Google Drive, for all your devices." />
      <div className="flex flex-col items-start gap-3 p-4">
        {CHOICES.map(({ id, label }) => (
          <Checkbox
            key={id}
            label={label}
            checked={sync.choices[id]}
            onChange={(event) => setChoice.mutate({ choice: id, on: event.target.checked })}
          />
        ))}
        <p className="text-body-sm text-on-surface-variant">
          Turning one off deletes it from Drive, including older versions. Each device keeps its own
          copy.{!sync.connected && ' Connect Google Drive for this to take effect.'}
        </p>
      </div>
    </Card>
  )
}
