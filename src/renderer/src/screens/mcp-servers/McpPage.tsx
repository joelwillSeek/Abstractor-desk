import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useAgent } from '../../queries/agent'

/** What the pasted settings look like, with a stand-in for the token. */
const example = (url: string) => `{
  "mcpServers": {
    "abstractor": {
      "type": "http",
      "url": "${url}",
      "headers": { "Authorization": "Bearer YOUR_TOKEN" }
    }
  }
}`

const STEPS = [
  'Press "Copy JSON config" above.',
  "Open your agent's MCP settings file. Its documentation says where it is.",
  'Paste it in. If the file already has "mcpServers", add only the "abstractor" part inside it.',
  'If your agent has a form instead, press "Copy address and token" and fill the two in.',
  'Restart your agent and keep Abstractor open.',
  'Try asking: "List my tools in Abstractor."'
]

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
              <Button variant="primary" icon="smart_toy" onClick={() => copy.mutate('message')}>
                Copy message for your agent
              </Button>
              <Button icon="data_object" onClick={() => copy.mutate('json')}>
                Copy JSON config
              </Button>
              <Button icon="content_copy" onClick={() => copy.mutate('plain')}>
                Copy address and token
              </Button>
              <Button icon="key" onClick={() => resetToken.mutate()}>
                New token
              </Button>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              Quickest way: copy the message, paste it into your agent's chat, and it adds
              Abstractor itself. The message contains your token.
            </p>
          </>
        )}
      </div>
      <section className="flex flex-col gap-2 border-t border-outline-variant p-4">
        <h3 className="text-title-sm">How to set it up by hand</h3>
        <ol className="list-decimal pl-5 text-body-sm text-on-surface-variant">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <h4 className="text-title-sm">Example</h4>
        <pre className="overflow-x-auto font-mono text-mono-sm text-on-surface-variant">
          {example(agent.url)}
        </pre>
      </section>
    </Card>
  )
}
