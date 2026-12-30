import { readFile, rename, writeFile } from 'node:fs/promises'

/** A JSON file written atomically, one write at a time. */
export const createJsonFile = <T>(path: string, parse: (value: unknown) => T) => {
  let queue: Promise<void> = Promise.resolve()

  return {
    async read(fallback: T): Promise<T> {
      let content: string
      try {
        content = await readFile(path, 'utf8')
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return fallback
        throw error
      }
      try {
        return parse(JSON.parse(content))
      } catch (error) {
        // Keep the unreadable file for the user instead of overwriting it.
        console.error(`Could not read ${path}`, error)
        await rename(path, `${path}.corrupt-${Date.now()}`)
        return fallback
      }
    },

    write(value: T): Promise<void> {
      const content = JSON.stringify(value, null, 2)
      queue = queue
        .catch(() => undefined)
        .then(async () => {
          await writeFile(`${path}.tmp`, content, { mode: 0o600 })
          await rename(`${path}.tmp`, path)
        })
      return queue
    }
  }
}
