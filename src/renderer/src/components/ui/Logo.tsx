import { cn } from './cn'

export const Logo = ({ className }: { className?: string }) => (
  <svg viewBox="175 175 674 674" aria-hidden="true" className={cn('shrink-0', className)}>
    <g fill="none" className="stroke-logo">
      <rect x="231" y="231" width="562" height="562" rx="77" strokeWidth="56" />
      <path
        d="M344 354 L502 512 L344 670"
        strokeWidth="56"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <path
      className="fill-logo"
      d="M416 329H687Q704 329 704 346V365Q704 382 687 382H465ZM465 641H602Q619 641 619 658V677Q619 694 602 694H416Z"
    />
    <path
      className="fill-logo-shade"
      d="M503 417H687Q704 417 704 434V454Q704 471 687 471H557ZM557 553H687Q704 553 704 570V589Q704 606 687 606H503Z"
    />
    <circle className="fill-success" cx="677" cy="668" r="30" />
  </svg>
)
