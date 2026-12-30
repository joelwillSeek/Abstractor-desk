import { AnimatePresence } from 'motion/react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { useTools } from '../../queries/tools'
import { useUiStore } from '../../stores/ui'
import { McpItem } from './McpItem'

export const McpPage = () => {
  const { servers, statuses } = useTools()
  const openDialog = useUiStore((state) => state.openDialog)

  return (
    <Card>
      <PanelHeader
        title="MCP Servers"
        description="Model Context Protocol servers over stdio and SSE / HTTP."
      >
        <Button variant="primary" icon="add" onClick={() => openDialog({ type: 'add-mcp' })}>
          Add MCP Server
        </Button>
      </PanelHeader>
      {servers.length === 0 && <EmptyState message="No MCP servers added yet." />}
      <ul className="divide-y divide-outline-variant">
        <AnimatePresence initial={false}>
          {servers.map((tool) => (
            <McpItem key={tool.id} tool={tool} status={statuses[tool.id]} />
          ))}
        </AnimatePresence>
      </ul>
    </Card>
  )
}
