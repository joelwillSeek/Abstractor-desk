import type { ComponentProps } from 'react'
import { cn } from './cn'

export const Card = ({ className, ...props }: ComponentProps<'section'>) => (
  <section
    className={cn('rounded-md border border-outline-variant bg-card', className)}
    {...props}
  />
)
