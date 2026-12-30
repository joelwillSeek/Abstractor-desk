import type { ToolView } from '../../../../shared/types'
import { MCP_PRESETS } from '../../../../shared/presets'
import { PresetCard } from '../../components/tools/PresetCard'
import { Modal } from '../../components/ui/Modal'
import { McpForm } from './McpForm'

export const AddMcpModal = ({ tool, onClose }: { tool?: ToolView; onClose: () => void }) => (
  <Modal
    title={tool ? 'Edit MCP Server' : 'Add MCP Server'}
    description="Model Context Protocol over stdio or SSE / HTTP."
    onClose={onClose}
  >
    <McpForm tool={tool} onClose={onClose} />
    {!tool && (
      <div className="flex flex-col gap-2 border-t border-outline-variant pt-3">
        <span className="text-label-sm text-on-surface-variant">Quick-add MCP Servers</span>
        {MCP_PRESETS.map((preset) => (
          <PresetCard key={preset.presetId} preset={preset} />
        ))}
      </div>
    )}
  </Modal>
)
