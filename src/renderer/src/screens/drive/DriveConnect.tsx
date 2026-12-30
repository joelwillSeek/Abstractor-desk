import { Button } from '../../components/ui/Button'
import { useDrive } from '../../queries/drive'

export const DriveConnect = ({ configured }: { configured: boolean }) => {
  const { connect } = useDrive()

  if (!configured) {
    return (
      <p className="text-body-md">
        Google Drive is not set up in this build. Add <code>MAIN_VITE_GOOGLE_CLIENT_ID</code> and{' '}
        <code>MAIN_VITE_GOOGLE_CLIENT_SECRET</code> to <code>.env</code> (see{' '}
        <code>.env.example</code>), then restart the app.
      </p>
    )
  }
  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        variant="primary"
        icon="add_to_drive"
        disabled={connect.isPending}
        onClick={() => connect.mutate()}
      >
        {connect.isPending ? 'Waiting for your browser…' : 'Connect Google Drive'}
      </Button>
    </div>
  )
}
