// Asks GitHub for the newest release, and installs it when the user asks.
import { DEFAULT_SETTINGS, type UpdateState } from '../../../shared/types'
import type { ApiClient } from '../network/apiClient'
import type { Installer } from './installer'

interface Release {
  tag_name?: unknown
  body?: unknown
}

const VERSION = /^v?(\d+)\.(\d+)\.(\d+)$/

export const isNewer = (latest: string, current: string) => {
  const [a, b] = [latest, current].map((version) => VERSION.exec(version)?.slice(1).map(Number))
  if (!a || !b) return false
  const part = a.findIndex((number, index) => number !== b[index])
  return part !== -1 && a[part]! > b[part]!
}

export const createUpdateChecker = (
  http: ApiClient,
  current: string,
  repo: () => string,
  openBrowser: (url: string) => Promise<void>,
  onState: (state: UpdateState) => void,
  installer?: Installer
) => {
  let state: UpdateState = {
    current,
    latest: null,
    available: false,
    notes: '',
    checking: false,
    checkedAt: null,
    canInstall: false,
    progress: null,
    error: null
  }
  /** Built here from the checked repository and tag, never taken from the response. */
  let page: string | null = null

  const update = (patch: Partial<UpdateState>) => {
    state = { ...state, ...patch }
    onState(state)
  }

  return {
    state: () => state,

    async check() {
      if (state.checking || state.progress !== null) return state
      const name = repo()
      page = null
      update({
        checking: true,
        error: null,
        latest: null,
        available: false,
        canInstall: false,
        notes: ''
      })
      try {
        const { data, status } = await http.get<Release>(
          `https://api.github.com/repos/${name}/releases/latest`,
          { validateStatus: (code) => code === 200 || code === 404 }
        )
        if (status === 404) {
          throw new Error(`No release found in ${name}. It has none yet, or it is private.`)
        }
        const tag = String(data.tag_name ?? '')
        if (!VERSION.test(tag)) throw new Error(`The release is not named like v1.2.3: ${tag}`)
        page = `https://github.com/${name}/releases/tag/${tag}`
        update({
          latest: tag.replace(/^v/, ''),
          available: isNewer(tag, current),
          // Only our own releases install themselves. Another repository gets a link.
          canInstall:
            Boolean(installer?.supported) &&
            name === DEFAULT_SETTINGS.updateRepo &&
            isNewer(tag, current),
          notes: typeof data.body === 'string' ? data.body.slice(0, 5000) : '',
          checkedAt: new Date().toISOString()
        })
      } catch (error) {
        update({ error: (error as Error).message })
      } finally {
        update({ checking: false })
      }
      return state
    },

    async install() {
      const { canInstall, latest, progress } = state
      if (!installer || !canInstall || !latest || progress !== null) return
      // The repository may have been changed since the check.
      if (repo() !== DEFAULT_SETTINGS.updateRepo) return
      update({ progress: 0, error: null })
      try {
        await installer.install(latest, (percent) => update({ progress: percent }))
      } catch (error) {
        update({ progress: null, error: (error as Error).message })
      }
    },

    async openRelease() {
      if (page) await openBrowser(page)
    }
  }
}

export type UpdateChecker = ReturnType<typeof createUpdateChecker>
