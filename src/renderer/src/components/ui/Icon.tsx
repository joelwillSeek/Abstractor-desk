import { cn } from './cn'

/** A Material Symbols glyph. Size it with a text-[..px] class. */
export const Icon = ({ name, className }: { name: string; className?: string }) => (
  <span
    aria-hidden="true"
    className={cn(
      'material-symbols-outlined inline-block size-[1em] shrink-0 overflow-hidden leading-none!',
      className ?? 'text-[18px]'
    )}
  >
    {name}
  </span>
)
