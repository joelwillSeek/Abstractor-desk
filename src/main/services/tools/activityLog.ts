import { appendFile, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { LogRecord } from '../../../shared/types'

const MAX_BYTES = 5 * 1024 * 1024
const KEEP_BYTES = 4 * 1024 * 1024
const MAX_READ = 5000
const FLUSH_MS = 300

/** One JSON record per line, one file per tool, capped in size. */
export const createActivityLog = (
  folder: string,
  onAppended: (toolId: string, records: LogRecord[]) => void
) => {
  const pending = new Map<string, LogRecord[]>()
  let timer: NodeJS.Timeout | null = null
  let queue: Promise<unknown> = mkdir(folder, { recursive: true })

  const file = (toolId: string) => join(folder, `${toolId}.jsonl`)
  const enqueue = <T>(task: () => Promise<T>): Promise<T> => {
    const next = queue.catch(() => undefined).then(task)
    queue = next
    return next
  }

  const trim = async (path: string) => {
    if ((await stat(path)).size <= MAX_BYTES) return
    const content = await readFile(path)
    const start = content.indexOf('\n', content.length - KEEP_BYTES) + 1
    await writeFile(path, content.subarray(start))
  }

  const flush = () => {
    if (timer) clearTimeout(timer)
    timer = null
    for (const [toolId, records] of pending) {
      pending.delete(toolId)
      onAppended(toolId, records)
      const lines = records.map((entry) => `${JSON.stringify(entry)}\n`).join('')
      enqueue(async () => {
        await appendFile(file(toolId), lines, { mode: 0o600 })
        await trim(file(toolId))
      }).catch((error) => console.error('Could not write the activity log', error))
    }
    return queue
  }

  return {
    folder,
    flush,

    add(toolId: string, entry: Omit<LogRecord, 'time'>) {
      const records = pending.get(toolId) ?? []
      records.push({ time: new Date().toISOString(), ...entry })
      pending.set(toolId, records)
      timer ??= setTimeout(flush, FLUSH_MS)
    },

    async read(toolId: string): Promise<LogRecord[]> {
      await flush()
      const content = await enqueue(() => readFile(file(toolId), 'utf8').catch(() => ''))
      return content
        .split('\n')
        .slice(-MAX_READ - 1)
        .flatMap((line) => {
          try {
            return line ? [JSON.parse(line) as LogRecord] : []
          } catch {
            return []
          }
        })
    },

    async clear(toolId: string) {
      pending.delete(toolId)
      await enqueue(() => rm(file(toolId), { force: true }))
    }
  }
}

export type ActivityLog = ReturnType<typeof createActivityLog>
