import type { ReactNode } from 'react'

interface Props {
  title: string
  description: string
  children?: ReactNode
}

export const PanelHeader = ({ title, description, children }: Props) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-md border-b border-outline-variant bg-muted px-4 py-3">
    <div className="flex min-w-0 flex-col gap-1">
      <h2 className="font-headline text-headline-md">{title}</h2>
      <p className="text-body-sm text-on-surface-variant">{description}</p>
    </div>
    {children}
  </div>
)
