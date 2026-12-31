import type { NetworkEntry } from '../../../../shared/types'
import { Badge } from '../../components/ui/Badge'
import { ExportMenu } from './ExportMenu'

const SECTIONS: { key: keyof NetworkEntry; title: string }[] = [
  { key: 'error', title: 'Error' },
  { key: 'query', title: 'Query' },
  { key: 'requestHeaders', title: 'Request headers' },
  { key: 'requestBody', title: 'Request body' },
  { key: 'responseHeaders', title: 'Response headers' },
  { key: 'responseBody', title: 'Response body' }
]

export const NetworkItem = ({ entry }: { entry: NetworkEntry }) => {
  const ok = entry.status !== null && entry.status < 400

  return (
    <li>
      <details>
        <summary className="flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-hover">
          <Badge variant="primary">{entry.method}</Badge>
          <Badge variant={ok ? 'success' : 'error'}>{entry.status ?? 'Failed'}</Badge>
          <span className="min-w-0 flex-1 truncate font-mono text-mono-sm">{entry.url}</span>
          <span className="shrink-0 text-label-sm text-on-surface-variant tabular-nums">
            {entry.durationMs} ms · {new Date(entry.time).toLocaleTimeString()}
          </span>
        </summary>
        <div className="flex flex-col gap-3 px-4 pt-1 pb-3">
          <div className="flex items-start justify-between gap-3">
            <code className="font-mono text-mono-sm break-all">{entry.url}</code>
            <ExportMenu id={entry.id} />
          </div>
          {SECTIONS.map(({ key, title }) =>
            entry[key] ? (
              <section key={key} className="flex flex-col gap-1">
                <h3 className="text-label-sm text-on-surface-variant">{title}</h3>
                <pre className="max-h-72 overflow-auto rounded-control bg-muted p-2 font-mono text-mono-sm break-all whitespace-pre-wrap select-text">
                  {entry[key]}
                </pre>
              </section>
            ) : null
          )}
        </div>
      </details>
    </li>
  )
}
