import { useEffect } from 'react'
import { SHORTCUT_ACTIONS, toCombo } from '../../../../shared/shortcuts'
import { useSettings } from '../../queries/settings'
import { useAppActions } from './useAppActions'

/** Runs an action when its keys are pressed in the window. */
export const ShortcutListener = () => {
  const { shortcuts } = useSettings().settings
  const actions = useAppActions()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // An open dialog keeps the keyboard to itself.
      if (event.repeat || document.querySelector('dialog[open]')) return
      const combo = toCombo(event, window.api.window.os === 'darwin')
      const action = combo && SHORTCUT_ACTIONS.find(({ id }) => shortcuts[id] === combo)
      if (!action) return
      event.preventDefault()
      actions[action.id]()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return null
}
