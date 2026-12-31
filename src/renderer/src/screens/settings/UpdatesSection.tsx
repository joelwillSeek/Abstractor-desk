import { useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { TextField } from '../../components/ui/TextField'
import { useSettings } from '../../queries/settings'

export const UpdatesSection = () => {
  const { settings, update } = useSettings()
  /** Null until the user types, so the saved value shows. */
  const [draft, setDraft] = useState<string | null>(null)

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (draft !== null) update({ updateRepo: draft })
    setDraft(null)
  }

  return (
    <Card>
      <PanelHeader title="Updates" description="Where new versions of the app are looked for." />
      <div className="flex flex-col items-start gap-3 p-4">
        <Checkbox
          label="Check for a new version when the app opens"
          checked={settings.checkUpdates}
          onChange={(event) => update({ checkUpdates: event.target.checked })}
        />
        <form onSubmit={save} className="flex w-full max-w-lg items-end gap-2">
          <TextField
            label="GitHub repository"
            mono
            className="flex-1"
            placeholder="https://github.com/owner/name"
            value={draft ?? `https://github.com/${settings.updateRepo}`}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" disabled={draft === null}>
            Save
          </Button>
        </form>
        <p className="text-body-sm text-on-surface-variant">
          Only use a repository you trust: you install what it offers. This address stays on this
          device.
        </p>
      </div>
    </Card>
  )
}
