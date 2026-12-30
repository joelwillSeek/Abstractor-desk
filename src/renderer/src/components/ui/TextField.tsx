import type { ComponentProps } from 'react'
import { cn } from './cn'
import { FIELD, LABEL } from './fieldStyles'

type Props = ComponentProps<'input'> & { label: string; mono?: boolean; hideLabel?: boolean }

export const TextField = ({ label, mono, hideLabel, className, ...props }: Props) => (
  <label className={cn('flex min-w-0 flex-col gap-1', className)}>
    <span className={hideLabel ? 'sr-only' : LABEL}>{label}</span>
    <input
      type="text"
      spellCheck={false}
      className={cn(FIELD, mono ? 'font-mono text-mono-md' : 'text-body-md')}
      {...props}
    />
  </label>
)
