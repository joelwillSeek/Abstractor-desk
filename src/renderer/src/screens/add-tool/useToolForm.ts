import { useState, type FormEvent } from 'react'
import { emptyCommands, platformsWithCommand } from '../../../../shared/platform'
import type { Cadence, ToolInput, ToolView, Trigger } from '../../../../shared/types'
import { useTools } from '../../queries/tools'
import { useToastStore } from '../../stores/toast'
import { templateId, type Template } from './TemplatePicker'

export interface ToolFields {
  /** The template the form was filled from, if any. */
  presetId: string | null
  name: string
  port: string
  trigger: Trigger
  time: string
  cadence: Cadence
  commands: ToolInput['commands']
  stopCommands: ToolInput['commands']
}

/** What the form shows for a saved tool, a template, or nothing. */
const toFields = (source?: Template): ToolFields => ({
  presetId: source?.presetId ?? null,
  name: source?.name ?? '',
  port: source?.port ? String(source.port) : '',
  trigger: source?.trigger ?? 'off',
  time: source?.schedule?.time ?? '09:00',
  cadence: source?.schedule?.cadence ?? 'daily',
  commands: source?.commands ?? emptyCommands(),
  stopCommands: source?.stopCommands ?? emptyCommands()
})

export const useToolForm = (tool: ToolView | undefined, onSaved: () => void) => {
  const { save } = useTools()
  const show = useToastStore((state) => state.show)
  const [fields, setFields] = useState(() => toFields(tool))
  const [selected, setSelected] = useState<string | null>(null)
  /** Replaces what is in the form with the template, or empties it. */
  const applyTemplate = (template: Template | null) => {
    setSelected(template && templateId(template))
    setFields(toFields(template ?? undefined))
  }
  const set = (patch: Partial<ToolFields>) => setFields((old) => ({ ...old, ...patch }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (platformsWithCommand(fields.commands).length === 0) {
      return show('Enter a command for at least one platform', 'error')
    }
    const { time, cadence, port, ...rest } = fields
    const input: ToolInput = {
      ...rest,
      kind: tool?.kind ?? 'tool',
      transport: tool?.transport ?? null,
      port: port ? Number(port) : null,
      schedule: fields.trigger === 'schedule' ? { time, cadence, date: null } : null
    }
    save.mutate({ input, id: tool?.id }, { onSuccess: onSaved })
  }

  return { fields, set, selected, applyTemplate, submit, saving: save.isPending }
}
