import { comboLabel } from '../../../../shared/shortcuts'

export const Keys = ({ combo }: { combo: string }) => (
  <kbd className="rounded-sm border border-outline-variant bg-muted px-2 py-0.5 font-mono text-mono-sm">
    {combo ? comboLabel(combo, window.api.window.os === 'darwin') : 'None'}
  </kbd>
)
