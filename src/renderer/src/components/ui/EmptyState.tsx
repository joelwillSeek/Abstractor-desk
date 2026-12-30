import type { ReactNode } from 'react'

export const EmptyState = ({ message, children }: { message: string; children?: ReactNode }) => (
  <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
    <p className="text-body-md text-on-surface-variant">{message}</p>
    {children}
  </div>
)
