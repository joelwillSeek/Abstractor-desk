import { useId, useRef, type ReactElement } from 'react'
import { cn } from './cn'
import { Icon } from './Icon'

export interface MenuItem {
  label: string
  icon: string
  danger?: boolean
  onSelect: () => void
}

interface Props {
  items: MenuItem[]
  /** Renders the button; spread the given props onto it. */
  trigger: (props: { popoverTarget: string }) => ReactElement
}

const WIDTH = 192

/** A native popover: Escape and outside clicks close it. */
export const Menu = ({ items, trigger }: Props) => {
  const id = useId()
  const anchor = useRef<HTMLSpanElement>(null)

  const place = (menu: HTMLElement) => {
    const rect = anchor.current?.getBoundingClientRect()
    if (!rect) return
    const height = items.length * 30 + 12
    const below = rect.bottom + 4
    menu.style.top = `${below + height > innerHeight ? rect.top - height - 4 : below}px`
    menu.style.left = `${Math.max(8, Math.min(rect.left, innerWidth - WIDTH - 8))}px`
  }

  return (
    <span ref={anchor} className="app-no-drag inline-flex">
      {trigger({ popoverTarget: id })}
      <div
        id={id}
        popover="auto"
        onBeforeToggle={(event) => {
          if (event.newState === 'open') place(event.currentTarget)
        }}
        style={{ width: WIDTH }}
        className="fixed inset-auto m-0 rounded-md border border-outline-variant bg-raised p-1 text-on-surface"
      >
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            onClick={item.onSelect}
            className={cn(
              'flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-label-sm',
              item.danger ? 'text-error hover:bg-error-container' : 'hover:bg-hover'
            )}
          >
            <Icon name={item.icon} className="text-[16px]" />
            {item.label}
          </button>
        ))}
      </div>
    </span>
  )
}
