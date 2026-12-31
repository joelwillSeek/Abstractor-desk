import type { ToolView } from '../../../../shared/types'
import { Button } from '../../components/ui/Button'
import { useTools } from '../../queries/tools'

export const PortLink = ({ tool, running }: { tool: ToolView; running: boolean }) => {
  const { openPort } = useTools()
  if (!tool.port) return null
  if (!running) {
    return <span className="font-mono text-mono-sm text-on-surface-variant">:{tool.port}</span>
  }
  return (
    <Button
      size="sm"
      icon="open_in_new"
      className="bg-muted font-mono text-success hover:bg-success-container hover:text-on-success-container"
      aria-label={`Open localhost:${tool.port}`}
      onClick={() => openPort.mutate(tool.id)}
    >
      :{tool.port}
    </Button>
  )
}
