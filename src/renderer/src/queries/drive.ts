import { useMutation, useQuery } from '@tanstack/react-query'
import type { SyncChoice, SyncResult } from '../../../shared/types'
import { useToastStore } from '../stores/toast'
import { keys } from './keys'

const MESSAGES: Record<SyncResult, [message: string, icon: string]> = {
  synced: ['Synced with Google Drive', 'cloud_done'],
  current: ['Already up to date', 'check_circle'],
  failed: ['Sync failed. See the Google Drive page.', 'error']
}

/** The Google Drive connection and what can be done with it. */
export const useDrive = () => {
  const show = useToastStore((state) => state.show)

  return {
    sync: useQuery({ queryKey: keys.sync, queryFn: window.api.sync.state }).data,
    connect: useMutation({ mutationFn: window.api.sync.connect }),
    disconnect: useMutation({ mutationFn: window.api.sync.disconnect }),
    // Only a sync you ask for gets a message; automatic ones stay quiet.
    syncNow: useMutation({
      mutationFn: window.api.sync.now,
      onSuccess: (result) => show(...MESSAGES[result])
    }),
    setChoice: useMutation({
      mutationFn: ({ choice, on }: { choice: SyncChoice; on: boolean }) =>
        window.api.sync.setChoice(choice, on)
    })
  }
}
