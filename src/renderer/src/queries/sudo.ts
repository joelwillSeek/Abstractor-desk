import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { keys } from './keys'

/** The administrator password the app holds for `sudo` commands. */
export const useSudo = () => {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries({ queryKey: keys.sudo })

  return {
    remembered: useQuery({ queryKey: keys.sudo, queryFn: window.api.sudo.remembered }).data ?? false,
    unlock: useMutation({ mutationFn: window.api.sudo.unlock, onSuccess: refresh }),
    forget: useMutation({ mutationFn: window.api.sudo.forget, onSuccess: refresh })
  }
}
