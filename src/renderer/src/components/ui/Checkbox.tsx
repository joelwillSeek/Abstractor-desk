import type { ComponentProps } from 'react'

type Props = ComponentProps<'input'> & { label: string }

export const Checkbox = ({ label, ...props }: Props) => (
  <label className="flex items-center gap-2 text-body-md">
    <input type="checkbox" className="size-4 accent-primary" {...props} />
    {label}
  </label>
)
