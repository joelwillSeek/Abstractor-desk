import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { useEffect, type ReactNode } from 'react'
import type { LockState, UpdateState } from '../../../shared/types'
import { queryClient } from '../queries/client'
import { keys } from '../queries/keys'
import { useToastStore } from '../stores/toast'
import { useUiStore } from '../stores/ui'
import { applyFontSizes } from './fontSizes'

const onLock = (state: LockState) => {
  queryClient.setQueryData(keys.lock, state)
  if (!state.locked) return void queryClient.invalidateQueries()
  // Forget what was on screen, so nothing stays in the page while locked.
  useUiStore.getState().closeDialog()
  const keep: string[] = [keys.lock[0], keys.settings[0], keys.maximized[0]]
  queryClient.removeQueries({ predicate: ({ queryKey }) => !keep.includes(String(queryKey[0])) })
}

/** Says once per check that a newer release exists. */
const onUpdates = (state: UpdateState) => {
  queryClient.setQueryData(keys.updates, state)
  if (state.available && !state.checking && state.progress === null && !state.error) {
    useToastStore.getState().show(`Version ${state.latest} is available`, 'system_update_alt')
  }
}

const openStartPage = async () => {
  const settings = await queryClient.fetchQuery({
    queryKey: keys.settings,
    queryFn: window.api.settings.get
  })
  useUiStore.getState().setPage(settings.startPage)
}

/** Writes everything the main process pushes into the query cache. */
const listenToMain = () => {
  const stops = [
    window.api.lock.onChanged(onLock),
    window.api.updates.onChanged(onUpdates),
    window.api.settings.onChanged(
      () => void queryClient.invalidateQueries({ queryKey: keys.settings })
    ),
    window.api.tools.onChanged(() => {
      void queryClient.invalidateQueries({ queryKey: keys.tools })
      void queryClient.invalidateQueries({ queryKey: keys.statuses })
    }),
    window.api.sudo.onNeeded((id, action) =>
      useUiStore.getState().openDialog({ type: 'sudo', id, action })
    ),
    window.api.tools.onStatus((statuses) => queryClient.setQueryData(keys.statuses, statuses)),
    window.api.sync.onChanged((state) => queryClient.setQueryData(keys.sync, state)),
    window.api.window.onMaximizedChange((value) => queryClient.setQueryData(keys.maximized, value))
  ]
  return () => stops.forEach((stop) => stop())
}

export const AppProviders = ({ children }: { children: ReactNode }) => {
  useEffect(listenToMain, [])
  useEffect(() => void openStartPage(), [])
  useEffect(() => void window.api.window.fontSizes().then(applyFontSizes), [])
  return (
    <QueryClientProvider client={queryClient}>
      {/* Honors the system's "reduce motion" setting. */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </QueryClientProvider>
  )
}
