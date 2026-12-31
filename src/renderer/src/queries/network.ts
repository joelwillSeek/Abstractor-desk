import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { ExportAction, ExportFormat, NetworkEntry } from '../../../shared/types'
import { useToastStore } from '../stores/toast'
import { keys } from './keys'

interface ExportRequest {
  format: ExportFormat
  action: ExportAction
  id?: string
}

/** The calls main has made, with new ones added while the page is open. Development only. */
export const useNetworkLog = () => {
  const client = useQueryClient()
  const show = useToastStore((state) => state.show)

  useEffect(
    () =>
      window.api.network.onAdded((entry) =>
        client.setQueryData<NetworkEntry[]>(keys.network, (old) =>
          old ? [...old, entry].slice(-200) : old
        )
      ),
    [client]
  )

  return {
    entries:
      useQuery({ queryKey: keys.network, queryFn: window.api.network.list, staleTime: 0 }).data ??
      [],
    exportCalls: useMutation({
      mutationFn: ({ format, action, id }: ExportRequest) =>
        window.api.network.export(format, action, id),
      onSuccess: (_, { action }) => {
        if (action === 'copy') show('Copied', 'content_copy')
      },
      onError: (error) => show(error.message, 'error')
    }),
    clear: useMutation({
      mutationFn: window.api.network.clear,
      onSuccess: () => client.setQueryData(keys.network, [])
    })
  }
}
