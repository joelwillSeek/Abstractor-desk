import { useMutation, useQuery } from '@tanstack/react-query'
import { keys } from './keys'

/** New releases of the app. */
export const useUpdates = () => ({
  updates: useQuery({ queryKey: keys.updates, queryFn: window.api.updates.state }).data,
  check: useMutation({ mutationFn: window.api.updates.check }),
  install: useMutation({ mutationFn: window.api.updates.install }),
  openRelease: useMutation({ mutationFn: window.api.updates.openRelease })
})
