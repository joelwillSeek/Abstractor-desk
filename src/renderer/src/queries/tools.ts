import { useMutation, useQuery } from '@tanstack/react-query'
import type { ToolInput, ToolView } from '../../../shared/types'
import { useToastStore } from '../stores/toast'
import { keys } from './keys'

/** Everything the screens need to know about tools, and everything they can do with them. */
export const useTools = () => {
  const list = useQuery({ queryKey: keys.tools, queryFn: window.api.tools.list })
  const statuses =
    useQuery({ queryKey: keys.statuses, queryFn: window.api.tools.statuses }).data ?? {}
  const show = useToastStore((state) => state.show)
  const tools = list.data ?? []

  const save = useMutation({
    mutationFn: ({ input, id }: { input: ToolInput; id?: string }) =>
      window.api.tools.save(input, id)
  })
  const reorder = useMutation({ mutationFn: window.api.tools.reorder })

  return {
    tools,
    loaded: list.isSuccess,
    statuses,
    running: tools.filter((tool) => statuses[tool.id]?.state === 'running'),
    queued: tools.filter((tool) => tool.trigger !== 'off'),
    servers: tools.filter((tool) => tool.kind === 'mcp'),

    save,
    remove: useMutation({ mutationFn: window.api.tools.remove }),
    start: useMutation({ mutationFn: window.api.tools.start }),
    stop: useMutation({ mutationFn: window.api.tools.stop }),
    stopAll: useMutation({ mutationFn: window.api.tools.stopAll }),
    openPort: useMutation({ mutationFn: window.api.tools.openPort }),
    approve: useMutation({
      mutationFn: ({ id, updatedAt }: ToolView) => window.api.tools.approve(id, updatedAt)
    }),
    startQueue: useMutation({
      mutationFn: window.api.tools.startQueue,
      onSuccess: (count) => show(`Started ${count} from the auto-run queue`, 'bolt')
    }),

    setAutoRun: (tool: ToolView, on: boolean) =>
      save.mutate({ id: tool.id, input: { ...tool, trigger: on ? 'launch' : 'off' } }),

    /** Moves one tool to the position of another. */
    move: (id: string, targetId: string) => {
      const ids = tools.map((tool) => tool.id)
      const from = ids.indexOf(id)
      const to = ids.indexOf(targetId)
      if (from < 0 || to < 0 || from === to) return
      ids.splice(to, 0, ...ids.splice(from, 1))
      reorder.mutate(ids)
    }
  }
}
