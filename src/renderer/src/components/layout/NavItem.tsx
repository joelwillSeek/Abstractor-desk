import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '../ui/cn'
import { Icon } from '../ui/Icon'

interface Props {
  icon: string
  label: string
  active: boolean
  /** Shows the icon alone; the label stays for screen readers and as a tooltip. */
  collapsed?: boolean
  onClick: () => void
  children?: ReactNode
}

export const NavItem = ({ icon, label, active, collapsed, onClick, children }: Props) => (
  <button
    type="button"
    aria-current={active ? 'page' : undefined}
    title={collapsed ? label : undefined}
    onClick={onClick}
    className={cn(
      'relative isolate flex w-full items-center gap-2 rounded-control py-2 text-title-sm whitespace-nowrap transition-colors duration-100',
      collapsed ? 'justify-center' : 'justify-between px-3',
      active ? 'text-primary' : 'text-on-surface-variant hover:bg-hover hover:text-on-surface'
    )}
  >
    {/* One highlight shared by all items, so it glides to the chosen one. */}
    {active && (
      <motion.span
        layoutId="nav-highlight"
        className="absolute inset-0 -z-10 rounded-control bg-accent-soft"
      />
    )}
    <span className="flex min-w-0 items-center gap-2">
      <Icon name={icon} />
      <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
    </span>
    {!collapsed && children}
  </button>
)
