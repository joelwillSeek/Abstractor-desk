import { AUTO_LOCK_MINUTES } from '../../../../shared/types'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PanelHeader } from '../../components/ui/PanelHeader'
import { SelectField } from '../../components/ui/SelectField'
import { useLock } from '../../queries/lock'
import { useSettings } from '../../queries/settings'
import { useSudo } from '../../queries/sudo'
import { PasswordForm } from './PasswordForm'

export const SecuritySection = () => {
  const { state, lockNow } = useLock()
  const { settings, update } = useSettings()
  const sudo = useSudo()
  if (!state) return null

  return (
    <Card>
      <PanelHeader title="Security" description="Ask for a password before showing the app.">
        {state.enabled && (
          <Button icon="lock" onClick={() => lockNow.mutate()}>
            Lock now
          </Button>
        )}
      </PanelHeader>
      <div className="flex flex-col items-start gap-4 p-4">
        <PasswordForm enabled={state.enabled} />
        {sudo.remembered && (
          <Button icon="key_off" onClick={() => sudo.forget.mutate()}>
            Forget administrator password
          </Button>
        )}
        {state.enabled && (
          <SelectField
            label="Lock when the computer is idle"
            className="w-60"
            value={settings.autoLockMinutes}
            onChange={(event) => update({ autoLockMinutes: Number(event.target.value) })}
          >
            {AUTO_LOCK_MINUTES.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes ? `After ${minutes} min` : 'Never'}
              </option>
            ))}
          </SelectField>
        )}
        {!state.secureStore && (
          <p className="text-body-sm text-error">
            No system keychain was found, so the password hash is stored without encryption.
          </p>
        )}
        <p className="text-body-sm text-on-surface-variant">
          The lock protects this window. It does not encrypt your saved files, and running tools and
          schedules continue while locked.
        </p>
      </div>
    </Card>
  )
}
