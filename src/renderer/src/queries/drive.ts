import { useMutation, useQuery } from '@tanstack/react-query'
import type { SyncChoice } from '../../../shared/types'
import { keys } from './keys'

/** The Google Drive connection and what can be done with it. */
export const useDrive = () => ({
  sync: useQuery({ queryKey: keys.sync, queryFn: window.api.sync.state }).data,
  connect: useMutation({ mutationFn: window.api.sync.connect }),
  disconnect: useMutation({ mutationFn: window.api.sync.disconnect }),
  syncNow: useMutation({ mutationFn: window.api.sync.now }),
  setChoice: useMutation({
    mutationFn: ({ choice, on }: { choice: SyncChoice; on: boolean }) =>
      window.api.sync.setChoice(choice, on)
  })
})
