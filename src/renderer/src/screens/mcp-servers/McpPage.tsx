import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useAgent } from '../../queries/agent'

export const McpPage = () => {
  const { agent, setEnabled, resetToken, copy } = useAgent()
  if (!agent) return null

  return (
    <Card>
      <PanelHeader
        title="MCP Server"
        description="Lets an agent such as Claude list, add, start and stop your tools and read their logs."
      />
      <div className="flex flex-col gap-3 p-4">
        <Checkbox
          label="Let agents control Abstractor"
          checked={agent.enabled}
          onChange={(event) => setEnabled.mutate(event.target.checked)}
        />
        <p className="text-body-sm text-on-surface-variant">
          Commands an agent adds or changes run only after you approve them here. Agents cannot
          delete tools, and can do nothing while the app is locked.
        </p>
        {agent.error && <p className="text-body-sm text-error">{agent.error}</p>}
        {agent.enabled && !agent.error && (
          <>
            <span className="font-mono text-mono-sm text-on-surface-variant">{agent.url}</span>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" icon="content_copy" onClick={() => copy.mutate('command')}>
                Copy Claude Code command
              </Button>
              <Button icon="data_object" onClick={() => copy.mutate('json')}>
                Copy JSON config
              </Button>
              <Button icon="key" onClick={() => resetToken.mutate()}>
                New token
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
