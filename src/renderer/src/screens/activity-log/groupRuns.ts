import type { LogRecord } from '../../../../shared/types'

/** Groups lines by run, newest run first. */
export const groupRuns = (records: LogRecord[]) => {
  const runs = new Map<string, LogRecord[]>()
  for (const record of records) {
    const run = runs.get(record.runId)
    if (run) run.push(record)
    else runs.set(record.runId, [record])
  }
  return [...runs].map(([id, lines]) => ({ id, records: lines })).reverse()
}

export const localDay = (time: string) => new Date(time).toLocaleDateString('en-CA')

export const asText = (records: LogRecord[]) =>
  records
    .map((r) => `${new Date(r.time).toLocaleString()} [${r.type}] ${r.text}`)
    .join('\n')
