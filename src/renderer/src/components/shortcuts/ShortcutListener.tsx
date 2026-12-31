import { useEffect } from 'react'
import { SHORTCUT_ACTIONS, toCombo } from '../../../../shared/shortcuts'
import { useSettings } from '../../queries/settings'
import { useAppActions } from './useAppActions'

/** An open dialog keeps the keyboard and the menu bar to itself. */
const dialogOpen = () => document.querySelector('dialog[open]') !== null

/** Runs an action when its keys are pressed, or when it is chosen in the system menu bar. */
export const ShortcutListener = () => {
  const { shortcuts } = useSettings().settings
  const actions = useAppActions()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || dialogOpen()) return
      const combo = toCombo(event, window.api.window.os === 'darwin')
      const action = combo && SHORTCUT_ACTIONS.find(({ id }) => shortcuts[id] === combo)
      if (!action) return
      event.preventDefault()
      actions[action.id]()
    }
    window.addEventListener('keydown', onKeyDown)
    const unsubscribe = window.api.window.onMenuAction((id) => {
      if (!dialogOpen()) actions[id]()
    })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      unsubscribe()
    }
  })

  return null
}
