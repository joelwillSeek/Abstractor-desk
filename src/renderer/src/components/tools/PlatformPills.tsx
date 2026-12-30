import { PLATFORM_META, platformsWithCommand } from '../../../../shared/platform'
import type { Commands, Platform } from '../../../../shared/types'
import { cn } from '../ui/cn'

interface Props {
  commands: Commands
  active: Platform
  onSelect?: (platform: Platform) => void
}

export const PlatformPills = ({ commands, active, onSelect }: Props) => (
  <div className="flex flex-wrap items-center gap-1">
    {platformsWithCommand(commands).map((platform) => (
      <button
        key={platform}
        type="button"
        disabled={!onSelect}
        onClick={() => onSelect?.(platform)}
        className={cn(
          'rounded-sm px-1 py-0.5 text-label-sm',
          platform === active ? 'bg-accent-soft text-primary' : 'bg-hover text-on-surface-variant'
        )}
      >
        {PLATFORM_META[platform].label}
      </button>
    ))}
  </div>
)
