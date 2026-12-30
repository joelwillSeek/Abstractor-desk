import { useState, type KeyboardEvent } from 'react'
import { toCombo } from '../../../../shared/shortcuts'
import { Keys } from '../../components/shortcuts/Keys'

interface Props {
  label: string
  combo: string
  onChange: (combo: string) => void
}

export const ShortcutRecorder = ({ label, combo, onChange }: Props) => {
  const [recording, setRecording] = useState(false)

  const onKeyDown = (event: KeyboardEvent) => {
    if (!recording || event.key === 'Tab') return
    // Keeps the press from running the shortcut it is about to replace.
    event.preventDefault()
    event.stopPropagation()
    if (event.key === 'Escape') return setRecording(false)
    const next =
      event.key === 'Backspace' ? '' : toCombo(event.nativeEvent, window.api.window.os === 'darwin')
    if (next === null) return
    onChange(next)
    setRecording(false)
  }

  return (
    <button
      type="button"
      aria-label={`Change the shortcut for: ${label}`}
      onClick={() => setRecording(true)}
      onBlur={() => setRecording(false)}
      onKeyDown={onKeyDown}
      className="shrink-0 rounded-control p-1 hover:bg-hover"
    >
      {recording ? (
        <span className="text-label-sm text-primary">Press keys…</span>
      ) : (
        <Keys combo={combo} />
      )}
    </button>
  )
}
