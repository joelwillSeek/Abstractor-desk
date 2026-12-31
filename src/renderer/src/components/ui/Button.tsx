import type { ComponentProps } from 'react'
import { cn } from './cn'
import { Icon } from './Icon'

const VARIANTS = {
  primary: 'bg-primary text-on-primary border-transparent hover:bg-primary-hover hover:text-on-primary-hover',
  secondary: 'bg-card text-on-surface border-outline-variant hover:bg-hover',
  danger: 'bg-card text-error border-outline-variant hover:bg-error-container hover:text-on-error-container'
}
const SIZES = {
  md: 'px-3 py-2 text-label-lg',
  sm: 'px-2 py-1 text-label-sm'
}

type Props = ComponentProps<'button'> & {
  variant?: keyof typeof VARIANTS
  size?: keyof typeof SIZES
  icon?: string
}

export const Button = ({
  variant = 'secondary',
  size = 'md',
  icon,
  className,
  children,
  type = 'button',
  ...props
}: Props) => (
  <button
    type={type}
    className={cn(
      'inline-flex shrink-0 items-center justify-center gap-1 rounded-control border transition-[color,background-color,scale] duration-100',
      'disabled:opacity-50 enabled:active:scale-97 motion-reduce:active:scale-100',
      VARIANTS[variant],
      SIZES[size],
      className
    )}
    {...props}
  >
    {icon && <Icon name={icon} className={size === 'sm' ? 'text-[16px]' : 'text-[18px]'} />}
    {children}
  </button>
)
