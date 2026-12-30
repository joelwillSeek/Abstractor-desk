import { cn } from './cn'

export const StatusDot = ({ on, className }: { on: boolean; className?: string }) => (
  <span
    aria-hidden="true"
    className={cn('size-2 shrink-0 rounded-full', on ? 'bg-success' : 'bg-outline', className)}
  />
)
