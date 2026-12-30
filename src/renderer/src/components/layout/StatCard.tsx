import { Card } from '../ui/Card'
import { Icon } from '../ui/Icon'

interface Props {
  label: string
  value: string | number
  detail: string
  icon: string
}

export const StatCard = ({ label, value, detail, icon }: Props) => (
  <Card className="flex items-center justify-between gap-3 px-4 py-3">
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-label-sm text-on-surface-variant">{label}</span>
      <span className="font-headline text-headline-md tabular-nums">{value}</span>
      <span className="truncate text-body-sm text-on-surface-variant">{detail}</span>
    </div>
    <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-hover text-primary">
      <Icon name={icon} className="text-[20px]" />
    </div>
  </Card>
)
