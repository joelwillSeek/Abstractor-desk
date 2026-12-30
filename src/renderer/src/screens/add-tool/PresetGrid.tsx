import { TOOL_PRESETS } from '../../../../shared/presets'
import { PresetCard } from '../../components/tools/PresetCard'

export const PresetGrid = () => (
  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
    {TOOL_PRESETS.map((preset) => (
      <PresetCard key={preset.presetId} preset={preset} />
    ))}
  </div>
)
