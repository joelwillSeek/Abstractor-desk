import { useState, type FormEvent } from 'react'
import type { ToolView } from '../../../../shared/types'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { TextField } from '../../components/ui/TextField'
import { useSudo } from '../../queries/sudo'
import { useTools } from '../../queries/tools'

interface Props {
  tool: ToolView
  action: 'start' | 'stop'
  onClose: () => void
}

/** Asks for the administrator password, or only for a go-ahead when it is already held. */
export const SudoDialog = ({ tool, action, onClose }: Props) => {
  const { remembered, unlock } = useSudo()
  const { start, stop } = useTools()
  const [password, setPassword] = useState('')

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!remembered && !(await unlock.mutateAsync(password))) return
    const run = action === 'start' ? start : stop
    run.mutate(tool.id)
    onClose()
  }

  return (
    <Modal title="Administrator access" onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <p className="text-body-md">
          “{tool.name}” needs <span className="font-mono">sudo</span> to {action}.
        </p>
        <span className="font-mono text-mono-sm break-all text-on-surface-variant">
          {(action === 'start' ? tool.commands : tool.stopCommands)[
            navigator.userAgent.includes('Mac') ? 'macos' : 'linux'
          ]}
        </span>
        {!remembered && (
          <TextField
            label="Your computer password"
            type="password"
            autoFocus
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        )}
        {unlock.data === false && <p className="text-body-sm text-error">Wrong password.</p>}
        <p className="text-body-sm text-on-surface-variant">
          Kept in memory only, until you quit or lock Abstractor.
        </p>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={unlock.isPending}>
            {action === 'start' ? 'Start' : 'Stop'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
