import type { ComponentProps } from 'react'
import { cn } from './cn'
import { Icon } from './Icon'

const VARIANTS = {
  ghost: 'size-7 hover:bg-hover',
  outline: 'size-9 border border-outline-variant bg-card hover:bg-hover'
}

type Props = ComponentProps<'button'> & {
  icon: string
  label: string
  variant?: keyof typeof VARIANTS
  iconClassName?: string
}

export const IconButton = ({
  icon,
  label,
  variant = 'ghost',
  iconClassName,
  className,
  type = 'button',
  ...props
}: Props) => (
  <button
    type={type}
    aria-label={label}
    title={label}
    className={cn(
      'inline-flex shrink-0 items-center justify-center rounded-control text-on-surface-variant',
      'transition-colors duration-100 hover:text-on-surface disabled:opacity-30',
      VARIANTS[variant],
      className
    )}
    {...props}
  >
    <Icon name={icon} className={iconClassName} />
  </button>
)
