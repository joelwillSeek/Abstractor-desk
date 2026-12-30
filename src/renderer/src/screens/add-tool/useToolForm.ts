import { useState, type FormEvent } from 'react'
import { emptyCommands, platformsWithCommand } from '../../../../shared/platform'
import type { Cadence, ToolInput, ToolView, Trigger } from '../../../../shared/types'
import { useTools } from '../../queries/tools'
import { useToastStore } from '../../stores/toast'

export interface ToolFields {
  name: string
  port: string
  trigger: Trigger
  time: string
  cadence: Cadence
  commands: ToolInput['commands']
  stopCommands: ToolInput['commands']
}

export const useToolForm = (tool: ToolView | undefined, onSaved: () => void) => {
  const { save } = useTools()
  const show = useToastStore((state) => state.show)
  const [fields, setFields] = useState<ToolFields>({
    name: tool?.name ?? '',
    port: tool?.port ? String(tool.port) : '',
    trigger: tool?.trigger ?? 'off',
    time: tool?.schedule?.time ?? '09:00',
    cadence: tool?.schedule?.cadence ?? 'daily',
    commands: tool?.commands ?? emptyCommands(),
    stopCommands: tool?.stopCommands ?? emptyCommands()
  })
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
      presetId: tool?.presetId ?? null,
      transport: tool?.transport ?? null,
      port: port ? Number(port) : null,
      schedule: fields.trigger === 'schedule' ? { time, cadence, date: null } : null
    }
    save.mutate({ input, id: tool?.id }, { onSuccess: onSaved })
  }

  return { fields, set, submit, saving: save.isPending }
}
