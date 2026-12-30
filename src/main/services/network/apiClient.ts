// The one HTTP client. Every request the app makes goes through it.
import { randomUUID } from 'node:crypto'
import axios, { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'
import type { NetworkEntry } from '../../../shared/types'
import { redact, redactParams } from './redact'

const headersOf = (headers: unknown) =>
  redact(headers instanceof AxiosHeaders ? headers.toJSON() : headers)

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
      return Promise.reject(
        new Error(
          status
            ? `Request to Google failed (${status})`
            : 'Could not reach Google. Check your internet connection.'
        )
      )
    }
  )
  return client
}

export type ApiClient = ReturnType<typeof createApiClient>
