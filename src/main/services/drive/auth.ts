// Google sign-in for desktop apps: system browser, loopback redirect and PKCE.
import { createHash, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const REVOKE_URL = 'https://oauth2.googleapis.com/revoke'
const SCOPE = 'https://www.googleapis.com/auth/drive.file'

export interface Client {
  id: string
  secret: string
}

export interface Tokens {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

export class SignInExpired extends Error {}

const requestToken = async (client: Client, params: Record<string, string>) => {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({ client_id: client.id, client_secret: client.secret, ...params }),
    signal: AbortSignal.timeout(20_000)
  })
  const body = (await response.json()) as Record<string, string>
  if (body.error === 'invalid_grant') {
    throw new SignInExpired('Your Google sign-in expired. Connect again.')
  }
  if (!response.ok) throw new Error(`Google sign-in failed: ${body.error_description ?? body.error}`)
  return body
}

export const refresh = async (client: Client, refreshToken: string): Promise<Tokens> => {
  const body = await requestToken(client, {
    grant_type: 'refresh_token',
    refresh_token: refreshToken
  })
  return {
    accessToken: body.access_token!,
    refreshToken,
    expiresAt: Date.now() + Number(body.expires_in) * 1000
  }
}

export const revoke = (token: string) =>
  fetch(REVOKE_URL, { method: 'POST', body: new URLSearchParams({ token }) }).catch(() => undefined)

const waitForCode = (state: string, open: (redirectUri: string) => Promise<void>) =>
  new Promise<{ code: string; redirectUri: string }>((resolve, reject) => {
    let redirectUri = ''
    const finish = (error: Error | null, code = '') => {
      clearTimeout(timeout)
      server.close()
      server.closeAllConnections()
      if (error) reject(error)
      else resolve({ code, redirectUri })
    }
    const server = createServer((request, response) => {
      const url = new URL(request.url ?? '/', redirectUri)
      // Ignore anything that is not our redirect, such as a favicon request.
      if (url.searchParams.get('state') !== state) return void response.writeHead(404).end()
      const code = url.searchParams.get('code')
      response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' })
      response.end('You can close this tab and return to Abstractor.', () => {
        if (code) finish(null, code)
        else finish(new Error('Google sign-in was cancelled'))
      })
    })
    const timeout = setTimeout(() => finish(new Error('Google sign-in timed out')), 5 * 60_000)
    server.on('error', (error) => finish(error))
    server.listen(0, '127.0.0.1', () => {
      redirectUri = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
      open(redirectUri).catch((error: Error) => finish(error))
    })
  })

export const signIn = async (
  client: Client,
  openBrowser: (url: string) => Promise<void>
): Promise<Tokens> => {
  const verifier = randomBytes(48).toString('base64url')
  const state = randomBytes(16).toString('base64url')
  const { code, redirectUri } = await waitForCode(state, (redirectUri) => {
    const query = new URLSearchParams({
      client_id: client.id,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: SCOPE,
      state,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
      access_type: 'offline',
      prompt: 'consent'
    })
    return openBrowser(`${AUTH_URL}?${query}`)
  })
  const body = await requestToken(client, {
    grant_type: 'authorization_code',
    code,
    code_verifier: verifier,
    redirect_uri: redirectUri
  })
  return {
    accessToken: body.access_token!,
    refreshToken: body.refresh_token!,
    expiresAt: Date.now() + Number(body.expires_in) * 1000
  }
}
