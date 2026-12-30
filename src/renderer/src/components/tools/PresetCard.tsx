import { platformsWithCommand, PLATFORM_META } from '../../../../shared/platform'
import type { Preset } from '../../../../shared/presets'
import { useTools } from '../../queries/tools'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

export const PresetCard = ({ preset }: { preset: Preset }) => {
  const { tools, save } = useTools()
  const added = tools.some((tool) => tool.presetId === preset.presetId)

  return (
    <div className="flex items-start justify-between gap-3 rounded-control border border-outline-variant bg-muted p-3">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="text-title-sm">
          {preset.name}
          {preset.port && (
            <span className="ml-2 font-mono text-mono-sm text-on-surface-variant">
              :{preset.port}
            </span>
          )}
        </span>
        {platformsWithCommand(preset.commands).map((platform) => (
          <div key={platform} className="flex min-w-0 items-baseline gap-1">
            <span className="w-16 shrink-0 text-label-sm text-on-surface-variant">
              {PLATFORM_META[platform].label}:
            </span>
            <code className="font-mono text-mono-sm break-all">{preset.commands[platform]}</code>
          </div>
        ))}
      </div>
      {added ? (
        <Badge>Added</Badge>
      ) : (
        <Button
          size="sm"
          variant="primary"
          icon="add"
          disabled={save.isPending}
          onClick={() => save.mutate({ input: preset })}
        >
          Add
        </Button>
      )}
    </div>
  )
}
