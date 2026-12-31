// The one HTTP client. Every request the app makes goes through it.
import { randomUUID } from 'node:crypto'
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net'
import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import type { NetworkEntry } from '../../../shared/types'
import { redact, redactParams } from './redact'

const headersOf = (headers: unknown) =>
  redact(headers instanceof AxiosHeaders ? headers.toJSON() : headers)

// Node gives each address of a server only a fraction of a second to answer before it gives up
// on it, which a slow connection can miss. IPv4 and IPv6 are still both tried.
setDefaultAutoSelectFamilyAttemptTimeout(5000)

/** `record` receives every finished call; leave it out to keep nothing. */
export const createApiClient = (record?: (entry: NetworkEntry) => void) => {
  const client = axios.create({ timeout: 30_000 })
  const started = new WeakMap<InternalAxiosRequestConfig, number>()

  const report = (
    config: InternalAxiosRequestConfig,
    response: AxiosError['response'],
    error: string | null
  ) => {
    if (!record) return
    const url = new URL(config.url ?? '', config.baseURL)
    const since = started.get(config) ?? Date.now()
    record({
      id: randomUUID(),
      time: new Date(since).toISOString(),
      method: (config.method ?? 'get').toUpperCase(),
      url: url.origin + url.pathname,
      query: redactParams(url.searchParams),
      requestHeaders: headersOf(config.headers),
      requestBody: redact(config.data),
      status: response?.status ?? null,
      durationMs: Date.now() - since,
      responseHeaders: headersOf(response?.headers),
      responseBody: redact(response?.data),
      error
    })
  }

  client.interceptors.request.use((config) => {
    started.set(config, Date.now())
    return config
  })
  client.interceptors.response.use(
    (response) => {
      report(response.config, response, null)
      return response
    },
    (error: AxiosError) => {
      if (error.config) report(error.config, error.response, error.message)
      // A plain error: the axios one carries the request, tokens included.
      const status = error.response?.status
      // The server often says what is wrong, such as an API that is not enabled.
      const reason = (error.response?.data as { error?: { message?: unknown } })?.error?.message
      return Promise.reject(
        new Error(
          status
            ? `Request failed (${status})${typeof reason === 'string' ? `: ${reason}` : ''}`
            : 'Could not reach the server. Check your internet connection.'
        )
      )
    }
  )
  return client
}

export type ApiClient = ReturnType<typeof createApiClient>
