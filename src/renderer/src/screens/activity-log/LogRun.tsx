import type { LogRecord } from '../../../../shared/types'
import { cn } from '../../components/ui/cn'

const COLORS: Record<LogRecord['type'], string> = {
  event: 'text-primary',
  stdout: 'text-on-surface',
  stderr: 'text-error'
}

export const LogRun = ({ records }: { records: LogRecord[] }) => (
  <section className="rounded-control border border-outline-variant bg-muted">
    <h3 className="border-b border-outline-variant px-3 py-1 text-label-sm text-on-surface-variant">
      {new Date(records[0]!.time).toLocaleString()}
    </h3>
    <ol className="max-h-72 overflow-auto px-3 py-2 font-mono text-mono-sm select-text">
      {records.map((record, index) => (
        // Lines have no id and hold no state, so the position is good enough.
        <li key={index} className="flex gap-3">
          <time dateTime={record.time} className="shrink-0 text-on-surface-variant">
            {new Date(record.time).toLocaleTimeString()}
          </time>
          <span className={cn('break-all whitespace-pre-wrap', COLORS[record.type])}>
            {record.text}
          </span>
        </li>
      ))}
    </ol>
  </section>
)
