import { PLATFORM_META } from '../../../../shared/platform'
import { PLATFORMS, type Commands, type Platform } from '../../../../shared/types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { TextField } from '../ui/TextField'

const BADGES = {
  macos: { variant: 'primary', className: '' },
  linux: { variant: 'neutral', className: '' },
  windows: { variant: 'neutral', className: 'text-success' }
} as const

interface Props {
  title: string
  commands: Commands
  onChange: (commands: Commands) => void
  /** Omit to hide the stop command inputs. */
  stopCommands?: Commands
  onStopChange?: (commands: Commands) => void
  placeholders: Record<Platform, string>
}

export const PlatformCommandFields = ({
  title,
  commands,
  onChange,
  stopCommands,
  onStopChange,
  placeholders
}: Props) => (
  <fieldset className="flex flex-col gap-3 rounded-md border border-outline-variant bg-muted p-3">
    <legend className="sr-only">{title}</legend>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-col gap-1">
        <span className="text-title-sm" aria-hidden="true">
          {title}
        </span>
        <span className="text-body-sm text-on-surface-variant">
          Leave a platform blank if it is not used there. At least one command is required.
        </span>
      </div>
      <Button
        size="sm"
        icon="content_copy"
        onClick={() =>
          onChange({ macos: commands.macos, linux: commands.macos, windows: commands.macos })
        }
        disabled={!commands.macos}
      >
        Copy macOS to all
      </Button>
    </div>
    {PLATFORMS.map((platform) => {
      const { label, icon, shell } = PLATFORM_META[platform]
      return (
        <div
          key={platform}
          className="flex flex-col gap-2 rounded-control border border-outline-variant bg-card p-2 md:flex-row md:items-start"
        >
          <div className="flex w-44 shrink-0 flex-col items-start gap-1 pt-1">
            <Badge {...BADGES[platform]}>
              <Icon name={icon} className="text-[15px]" />
              {label}
            </Badge>
            <span className="font-mono text-mono-sm text-on-surface-variant">{shell}</span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <TextField
              label={`${label} command`}
              hideLabel
              mono
              placeholder={placeholders[platform]}
              value={commands[platform]}
              onChange={(event) => onChange({ ...commands, [platform]: event.target.value })}
            />
            {stopCommands && onStopChange && (
              <TextField
                label={`${label} stop command`}
                hideLabel
                mono
                placeholder="Stop command (only if the command above exits on its own)"
                value={stopCommands[platform]}
                onChange={(event) =>
                  onStopChange({ ...stopCommands, [platform]: event.target.value })
                }
              />
            )}
          </div>
        </div>
      )
    })}
  </fieldset>
)
