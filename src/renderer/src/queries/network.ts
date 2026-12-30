import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { NetworkEntry } from '../../../shared/types'
import { keys } from './keys'

/** The calls main has made, with new ones added while the page is open. Development only. */
export const useNetworkLog = () => {
  const client = useQueryClient()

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
    clear: useMutation({
      mutationFn: window.api.network.clear,
      onSuccess: () => client.setQueryData(keys.network, [])
    })
  }
}
