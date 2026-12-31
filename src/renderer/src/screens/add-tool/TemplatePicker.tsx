import { TOOL_PRESETS, type Preset } from '../../../../shared/presets'
import type { ToolView } from '../../../../shared/types'
import { Button } from '../../components/ui/Button'
import { useTools } from '../../queries/tools'

export type Template = Preset | ToolView

/** What identifies a template among the built-in ones and your own tools. */
export const templateId = (template: Template) =>
  'id' in template ? template.id : template.presetId

interface Props {
  selected: string | null
  /** Null starts from an empty form. */
  onPick: (template: Template | null) => void
}

/**
 * Fills the form from a template, which can then be edited before saving. Every tool you saved
 * is a template too, even one that started from a built-in template; saving makes a new tool and leaves the original as it is.
 */
export const TemplatePicker = ({ selected, onPick }: Props) => {
  const own = useTools().tools.filter((tool) => tool.kind === 'tool')

  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-label-sm text-on-surface-variant">Start from</legend>
      <div className="flex flex-wrap gap-1">
        {[null, ...own, ...TOOL_PRESETS].map((template) => {
          const id = template && templateId(template)
          const mine = template !== null && 'id' in template
          return (
            <Button
              key={id ?? 'blank'}
              size="sm"
              variant={id === selected ? 'primary' : undefined}
              aria-pressed={id === selected}
              // Your own templates have a border color of their own.
              className={mine ? 'border-[0.5px] border-primary!' : undefined}
              title={mine ? 'Your tool' : undefined}
              onClick={() => onPick(template)}
            >
              {template?.name ?? 'Custom'}
            </Button>
          )
        })}
      </div>
    </fieldset>
  )
}
