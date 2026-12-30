import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { useToastStore } from '../stores/toast'

const showError = (error: Error) => {
  // Electron prefixes errors with the channel name, which means nothing to the user.
  const message = error.message.replace(/^Error invoking remote method '[^']+': (\w*Error: )?/, '')
  useToastStore.getState().show(message, 'error')
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: showError }),
  mutationCache: new MutationCache({ onError: showError }),
  defaultOptions: {
    // IPC works offline, and main pushes changes, so nothing needs refetching on a timer.
    queries: { networkMode: 'always', staleTime: Infinity, retry: false },
    mutations: { networkMode: 'always' }
  }
})
