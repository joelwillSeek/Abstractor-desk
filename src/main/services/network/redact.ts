// Removes sign-in secrets before a call is kept or shown.
const SECRET =
  /^(authorization|cookie|set-cookie|client_secret|refresh_token|access_token|id_token|token|code|code_verifier|passwordSalt|passwordHash)$/i
const HIDDEN = '[hidden]'
const MAX_LENGTH = 20_000

const clean = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(clean)
  if (typeof value !== 'object' || value === null) return value
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) =>
      // A number is never a secret: Google puts the HTTP status in `code`.
      [key, SECRET.test(key) && typeof item !== 'number' ? HIDDEN : clean(item)]
    )
  )
}

export const redactParams = (params: URLSearchParams) =>
  [...params].map(([key, value]) => `${key}=${SECRET.test(key) ? HIDDEN : value}`).join('\n')

/** Axios turns a form into text before the log sees it. */
const FORM = /^[\w.~-]+=[^\s]*$/

/** Headers or a body as readable text, without secrets. */
export const redact = (data: unknown): string => {
  if (data === undefined || data === null || data === '') return ''
  let text: string
  if (data instanceof URLSearchParams) text = redactParams(data)
  else {
    let value = data
    if (typeof data === 'string') {
      try {
        value = JSON.parse(data)
      } catch {
        const plain = FORM.test(data) ? redactParams(new URLSearchParams(data)) : data
        return plain.slice(0, MAX_LENGTH)
      }
    }
    text = JSON.stringify(clean(value), null, 2)
  }
  return text.slice(0, MAX_LENGTH)
}
