import { useMutation, useQuery } from '@tanstack/react-query'
import { useToastStore } from '../stores/toast'
import { keys } from './keys'

/** The password lock: whether it is on, and everything that changes it. */
export const useLock = () => {
  const show = useToastStore((state) => state.show)

  return {
    state: useQuery({ queryKey: keys.lock, queryFn: window.api.lock.state }).data,
    unlock: useMutation({ mutationFn: window.api.lock.unlock }),
    lockNow: useMutation({ mutationFn: window.api.lock.now }),
    setPassword: useMutation({
      mutationFn: ({ next, current }: { next: string; current?: string }) =>
        window.api.lock.setPassword(next, current),
      onSuccess: () => show('Password saved', 'lock')
    }),
    disable: useMutation({
      mutationFn: window.api.lock.disable,
      onSuccess: () => show('Password lock turned off', 'lock_open')
    })
  }
}
