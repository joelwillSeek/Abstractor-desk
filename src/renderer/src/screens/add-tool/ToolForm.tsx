import type { ToolView } from '../../../../shared/types'
import { PlatformCommandFields } from '../../components/tools/PlatformCommandFields'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/TextField'
import { ScheduleCard } from './ScheduleCard'
import { TemplatePicker } from './TemplatePicker'
import { useToolForm } from './useToolForm'

export const ToolForm = ({ tool, onClose }: { tool?: ToolView; onClose: () => void }) => {
  const { fields, set, selected, applyTemplate, submit, saving } = useToolForm(tool, onClose)

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {!tool && <TemplatePicker selected={selected} onPick={applyTemplate} />}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[2fr_1fr]">
        <TextField
          label="Tool Name"
          required
          autoFocus
          maxLength={100}
          placeholder="e.g. Redis Cache"
          value={fields.name}
          onChange={(event) => set({ name: event.target.value })}
        />
        <TextField
          label="Port (Optional)"
          mono
          type="number"
          min={1}
          max={65535}
          placeholder="6379"
          value={fields.port}
          onChange={(event) => set({ port: event.target.value })}
        />
      </div>
      <ScheduleCard fields={fields} onChange={set} />
      <PlatformCommandFields
        title="Commands by Platform"
        commands={fields.commands}
        onChange={(commands) => set({ commands })}
        stopCommands={fields.stopCommands}
        onStopChange={(stopCommands) => set({ stopCommands })}
        placeholders={{
          macos: 'e.g. redis-server',
          linux: 'e.g. redis-server',
          windows: 'e.g. docker compose up redis'
        }}
      />
      <div className="flex justify-end gap-2 border-t border-outline-variant pt-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary" icon="check" disabled={saving}>
          Save Tool
        </Button>
      </div>
    </form>
  )
}
