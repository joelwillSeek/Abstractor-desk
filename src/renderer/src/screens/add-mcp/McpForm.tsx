import { useState, type FormEvent } from 'react'
import { emptyCommands, platformsWithCommand } from '../../../../shared/platform'
import type { ToolView, Transport } from '../../../../shared/types'
import { PlatformCommandFields } from '../../components/tools/PlatformCommandFields'
import { Button } from '../../components/ui/Button'
import { SelectField } from '../../components/ui/SelectField'
import { TextField } from '../../components/ui/TextField'
import { useTools } from '../../queries/tools'
import { useToastStore } from '../../stores/toast'

export const McpForm = ({ tool, onClose }: { tool?: ToolView; onClose: () => void }) => {
  const [name, setName] = useState(tool?.name ?? '')
  const [transport, setTransport] = useState<Transport>(tool?.transport ?? 'stdio')
  const [commands, setCommands] = useState(tool?.commands ?? emptyCommands())
  const { save } = useTools()
  const show = useToastStore((state) => state.show)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (platformsWithCommand(commands).length === 0) {
      return show('Enter a command for at least one platform', 'error')
    }
    const defaults = {
      presetId: null,
      stopCommands: emptyCommands(),
      port: null,
      trigger: 'off' as const,
      schedule: null
    }
    const input = { ...defaults, ...tool, name, transport, commands, kind: 'mcp' as const }
    save.mutate({ input, id: tool?.id }, { onSuccess: onClose })
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[2fr_1fr]">
        <TextField
          label="MCP Server Name"
          required
          autoFocus
          maxLength={100}
          placeholder="e.g. GitHub MCP"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <SelectField
          label="Transport"
          value={transport}
          onChange={(event) => setTransport(event.target.value as Transport)}
        >
          <option value="stdio">stdio</option>
          <option value="http">SSE / HTTP</option>
        </SelectField>
      </div>
      <PlatformCommandFields
        title={transport === 'http' ? 'Command or URL by Platform' : 'Command by Platform'}
        commands={commands}
        onChange={setCommands}
        placeholders={{
          macos: 'npx -y @modelcontextprotocol/server-github',
          linux: 'npx -y @modelcontextprotocol/server-github',
          windows: 'npx.cmd -y @modelcontextprotocol/server-github'
        }}
      />
      <div className="flex justify-end gap-2 border-t border-outline-variant pt-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="primary" icon="hub" disabled={save.isPending}>
          {tool ? 'Save' : 'Add MCP Server'}
        </Button>
      </div>
    </form>
  )
}
