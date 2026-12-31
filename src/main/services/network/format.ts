// Writes calls as Markdown or plain text. Secrets were already removed by redact.ts.
import type { ExportFormat, NetworkEntry } from '../../../shared/types'

const SECTIONS = [
  ['error', 'Error'],
  ['query', 'Query'],
  ['requestHeaders', 'Request headers'],
  ['requestBody', 'Request body'],
  ['responseHeaders', 'Response headers'],
  ['responseBody', 'Response body']
] as const

const formatEntry = (entry: NetworkEntry, format: ExportFormat) => {
  const markdown = format === 'markdown'
  const title = `${entry.method} ${entry.url}`
  const summary = `${entry.status ?? 'Failed'} · ${entry.durationMs} ms · ${entry.time}`
  const sections = SECTIONS.filter(([key]) => entry[key]).map(([key, name]) =>
    // Tildes, so a body containing ``` does not end the block early.
    markdown ? `### ${name}\n\n~~~~\n${entry[key]}\n~~~~` : `${name}:\n${entry[key]}`
  )
  return [markdown ? `## ${title}` : title, summary, ...sections].join('\n\n')
}

export const formatEntries = (entries: NetworkEntry[], format: ExportFormat) =>
  entries
    .map((entry) => formatEntry(entry, format))
    .join(format === 'markdown' ? '\n\n' : `\n\n${'-'.repeat(60)}\n\n`) + '\n'
