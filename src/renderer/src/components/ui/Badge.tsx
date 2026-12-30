import type { ComponentProps } from 'react'
import { cn } from './cn'

const VARIANTS = {
  success: 'bg-success-container text-on-success-container',
  neutral: 'bg-hover text-on-surface-variant',
  primary: 'bg-accent-soft text-primary',
  error: 'bg-error-container text-on-error-container'
}

export type BadgeVariant = keyof typeof VARIANTS

type Props = ComponentProps<'span'> & { variant?: BadgeVariant; dot?: boolean }

export const Badge = ({ variant = 'neutral', dot, className, children, ...props }: Props) => (
  <span
    className={cn(
      'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-label-sm tabular-nums',
      VARIANTS[variant],
      className
    )}
    {...props}
  >
    {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
    {children}
  </span>
)
