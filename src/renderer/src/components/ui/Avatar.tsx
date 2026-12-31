export const Avatar = ({ name }: { name: string }) => (
  <span
    aria-hidden="true"
    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-title-sm text-primary"
  >
    {name.charAt(0).toUpperCase()}
  </span>
)
