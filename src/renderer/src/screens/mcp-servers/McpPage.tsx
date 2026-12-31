import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useAgent } from '../../queries/agent'

export const McpPage = () => {
  const { agent, resetToken, copy } = useAgent()
  if (!agent) return null

  return (
    <Card>
      <PanelHeader
        title="MCP Server"
        description="Lets your AI agents list, add, start and stop your tools and read their logs."
      />
      <div className="flex flex-col gap-3 p-4">
        <p className="text-body-sm text-on-surface-variant">
          Commands an agent adds or changes run only after you approve them here. Agents cannot
          delete tools, and can do nothing while the app is locked.
        </p>
        {agent.error && <p className="text-body-sm text-error">{agent.error}</p>}
        {!agent.error && (
          <>
            <span className="font-mono text-mono-sm text-on-surface-variant">{agent.url}</span>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" icon="data_object" onClick={() => copy.mutate('json')}>
                Copy JSON config
              </Button>
              <Button icon="content_copy" onClick={() => copy.mutate('plain')}>
                Copy address and token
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
