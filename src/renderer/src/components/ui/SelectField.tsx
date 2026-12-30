import type { ComponentProps } from 'react'
import { cn } from './cn'
import { FIELD, LABEL } from './fieldStyles'

type Props = ComponentProps<'select'> & { label: string }

export const SelectField = ({ label, className, children, ...props }: Props) => (
  <label className={cn('flex flex-col gap-1', className)}>
    <span className={LABEL}>{label}</span>
    <select className={cn(FIELD, 'text-body-md')} {...props}>
      {children}
    </select>
  </label>
)
