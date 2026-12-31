import { Card } from '../ui/Card'
import { cn } from '../ui/cn'
import { Icon } from '../ui/Icon'

const TONES = {
  neutral: 'bg-hover text-primary',
  running: 'bg-success-container text-on-success-container',
  accent: 'bg-accent-soft text-primary',
  success: 'bg-hover text-success'
}

interface Props {
  label: string
  value: string | number
  detail: string
  icon: string
  tone?: keyof typeof TONES
}

export const StatCard = ({ label, value, detail, icon, tone = 'neutral' }: Props) => (
  <Card className="flex items-center justify-between gap-3 px-4 py-3">
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-label-sm text-on-surface-variant">{label}</span>
      <span className="font-headline text-headline-md tabular-nums">{value}</span>
      <span className="truncate text-body-sm text-on-surface-variant">{detail}</span>
    </div>
    <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-md', TONES[tone])}>
      <Icon name={icon} className="text-[20px]" />
    </div>
  </Card>
)
