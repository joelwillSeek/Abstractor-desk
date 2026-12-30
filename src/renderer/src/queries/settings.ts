import { useMutation, useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { DEFAULT_SETTINGS, type Settings } from '../../../shared/types'
import { queryClient } from './client'
import { keys } from './keys'

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

const watchDark = (notify: () => void) => {
  darkQuery.addEventListener('change', notify)
  return () => darkQuery.removeEventListener('change', notify)
}

export const useSettings = () => {
  const settings =
    useQuery({ queryKey: keys.settings, queryFn: window.api.settings.get }).data ?? DEFAULT_SETTINGS
  const save = useMutation({
    mutationFn: window.api.settings.set,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.settings })
  })

  return {
    settings,
    /** Whether dark colors are showing, whatever chose them. */
    dark: useSyncExternalStore(watchDark, () => darkQuery.matches),
    update: (patch: Partial<Settings>) => save.mutate({ ...settings, ...patch })
  }
}
