import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AgentState } from '../../../shared/types'
import { useToastStore } from '../stores/toast'
import { keys } from './keys'

/** The connection agents use to control the app. */
export const useAgent = () => {
  const client = useQueryClient()
  const show = useToastStore((state) => state.show)
  const onSuccess = (state: AgentState) => client.setQueryData(keys.agent, state)

  return {
    agent: useQuery({ queryKey: keys.agent, queryFn: window.api.agent.state }).data,
    resetToken: useMutation({
      mutationFn: window.api.agent.resetToken,
      onSuccess: (state) => {
        onSuccess(state)
        show('New token made. Copy it to your agent again.', 'key')
      }
    }),
    copy: useMutation({
      mutationFn: window.api.agent.copy,
      onSuccess: () => show('Copied. It contains your token, so keep it private.', 'content_copy')
    })
  }
}
