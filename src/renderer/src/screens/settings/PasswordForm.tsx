import { useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/TextField'
import { useLock } from '../../queries/lock'
import { useToastStore } from '../../stores/toast'

const EMPTY = { current: '', next: '', repeat: '' }

/** Sets, changes or removes the password. */
export const PasswordForm = ({ enabled }: { enabled: boolean }) => {
  const [fields, setFields] = useState(EMPTY)
  const { setPassword, disable } = useLock()
  const show = useToastStore((state) => state.show)
  const clear = () => setFields(EMPTY)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (fields.next !== fields.repeat) return show('The new passwords do not match', 'error')
    setPassword.mutate(fields, { onSuccess: clear })
  }

  const field = (name: keyof typeof EMPTY, label: string) => (
    <TextField
      label={label}
      type="password"
      required
      minLength={name === 'current' ? undefined : 4}
      maxLength={128}
      value={fields[name]}
      onChange={(event) => setFields({ ...fields, [name]: event.target.value })}
    />
  )

  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-2">
      {enabled && field('current', 'Current password')}
      {field('next', 'New password')}
      {field('repeat', 'Repeat new password')}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={setPassword.isPending}>
          {enabled ? 'Change password' : 'Turn on password lock'}
        </Button>
        {enabled && (
          <Button
            variant="danger"
            disabled={!fields.current || disable.isPending}
            onClick={() => disable.mutate(fields.current, { onSuccess: clear })}
          >
            Turn off
          </Button>
        )}
      </div>
    </form>
  )
}
