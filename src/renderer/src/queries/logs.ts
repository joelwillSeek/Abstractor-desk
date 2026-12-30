import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { LogRecord } from '../../../shared/types'
import { useToastStore } from '../stores/toast'
import { keys } from './keys'

/** One tool's stored log, with new lines added while it is open. */
export const useLogs = (toolId: string) => {
  const client = useQueryClient()
  const show = useToastStore((state) => state.show)

  useEffect(
    () =>
      window.api.logs.onAppended((id, records) => {
        if (id !== toolId) return
        client.setQueryData<LogRecord[]>(keys.logs(toolId), (old) =>
          old ? [...old, ...records].slice(-5000) : old
        )
      }),
    [client, toolId]
  )

  const records = useQuery({
    queryKey: keys.logs(toolId),
    queryFn: () => window.api.logs.read(toolId),
    staleTime: 0,
    gcTime: 0
  }).data

  return {
    records: records ?? [],
    clear: useMutation({
      mutationFn: () => window.api.logs.clear(toolId),
      onSuccess: () => client.setQueryData(keys.logs(toolId), [])
    }),
    copy: useMutation({
      mutationFn: window.api.logs.copy,
      onSuccess: () => show('Copied', 'content_copy')
    })
  }
}
