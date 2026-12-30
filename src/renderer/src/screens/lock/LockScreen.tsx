import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Logo } from '../../components/ui/Logo'
import { fadeUp } from '../../components/ui/motion'
import { TextField } from '../../components/ui/TextField'
import { useLock } from '../../queries/lock'

export const LockScreen = () => {
  const [password, setPassword] = useState('')
  const { unlock } = useLock()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    unlock.mutate(password, { onError: () => setPassword('') })
  }

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <motion.form {...fadeUp} onSubmit={submit} className="flex w-72 flex-col items-center gap-4">
        <Logo className="size-16" />
        <h2 className="font-headline text-headline-md">Abstractor is locked</h2>
        <TextField
          label="Password"
          type="password"
          autoFocus
          required
          className="w-full"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button type="submit" variant="primary" icon="lock_open" disabled={unlock.isPending}>
          {unlock.isPending ? 'Checking…' : 'Unlock'}
        </Button>
        <p className="text-center text-body-sm text-on-surface-variant">
          Running tools and schedules continue while locked.
        </p>
      </motion.form>
    </main>
  )
}
