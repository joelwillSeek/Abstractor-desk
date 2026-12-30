import { useState } from 'react'
import type { ToolView } from '../../../../shared/types'
import { Button } from '../../components/ui/Button'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { TextField } from '../../components/ui/TextField'
import { useLogs } from '../../queries/logs'
import { asText, groupRuns, localDay } from './groupRuns'
import { LogRun } from './LogRun'

export const ActivityLogModal = ({ tool, onClose }: { tool: ToolView; onClose: () => void }) => {
  const [day, setDay] = useState('')
  const { records, clear, copy } = useLogs(tool.id)
  const shown = day ? records.filter((record) => localDay(record.time) === day) : records
  const runs = groupRuns(shown)

  return (
    <Modal title={`${tool.name} activity`} description="Newest run first." onClose={onClose}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <TextField label="Date" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
        <div className="flex gap-2">
          <Button icon="content_copy" disabled={!shown.length} onClick={() => copy.mutate(asText(shown))}>
            Copy
          </Button>
          <Button icon="folder_open" onClick={() => void window.api.logs.openFolder()}>
            Open folder
          </Button>
          <Button variant="danger" icon="delete" onClick={() => clear.mutate()}>
            Clear
          </Button>
        </div>
      </div>
      {runs.length === 0 && <EmptyState message="No activity recorded." />}
      {runs.map((run) => (
        <LogRun key={run.id} records={run.records} />
      ))}
    </Modal>
  )
}
