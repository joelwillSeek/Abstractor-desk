import { cn } from './cn'
import { Icon } from './Icon'

export interface Segment<T extends string> {
  value: T
  label: string
  icon?: string
}

interface Props<T extends string> {
  label: string
  options: Segment<T>[]
  value: T
  onChange: (value: T) => void
}

export const SegmentedControl = <T extends string>({
  label,
  options,
  value,
  onChange
}: Props<T>) => (
  <div
    role="group"
    aria-label={label}
    className="inline-flex flex-wrap items-center gap-1 self-start rounded-control border border-outline-variant bg-muted p-1"
  >
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={cn(
          'inline-flex items-center gap-1 rounded-sm px-3 py-1 text-label-sm transition-colors duration-100',
          option.value === value
            ? 'bg-raised text-on-surface'
            : 'text-on-surface-variant hover:text-on-surface'
        )}
      >
        {option.icon && <Icon name={option.icon} className="text-[15px]" />}
        {option.label}
      </button>
    ))}
  </div>
)
