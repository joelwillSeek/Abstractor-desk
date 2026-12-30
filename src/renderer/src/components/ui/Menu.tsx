import { useId, useRef, type ReactElement } from 'react'
import { cn } from './cn'
import { Icon } from './Icon'

export interface MenuItem {
  label: string
  icon: string
  danger?: boolean
  /** Shortcut shown beside the label. */
  hint?: string
  onSelect: () => void
}

interface Props {
  items: MenuItem[]
  /** Renders the button; spread the given props onto it. */
  trigger: (props: { popoverTarget: string }) => ReactElement
  /** Menus sharing a group act as a menu bar: with one open, hovering another switches to it. */
  group?: string
}

const WIDTH = 240

/** A native popover: Escape and outside clicks close it. */
export const Menu = ({ items, trigger, group }: Props) => {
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

  const switchToThis = () => {
    const open = group && document.querySelector(`[data-menu-group="${group}"]:popover-open`)
    // Opening one popover closes the other.
    if (open && open.id !== id) document.getElementById(id)?.showPopover()
  }

  return (
    <span ref={anchor} onPointerEnter={switchToThis} className="app-no-drag inline-flex">
      {trigger({ popoverTarget: id })}
      <div
        id={id}
        popover="auto"
        data-menu
        data-menu-group={group}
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
            {item.hint && <span className="ml-auto text-on-surface-variant">{item.hint}</span>}
          </button>
        ))}
      </div>
    </span>
  )
}
