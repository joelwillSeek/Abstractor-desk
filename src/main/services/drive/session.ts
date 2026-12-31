// Holds the signed-in state and hands out fresh access tokens.
import type { ApiClient } from '../network/apiClient'
import { refresh, revoke, signIn, type Client, type Tokens } from './auth'
import type { createTokenStore } from './tokenStore'

export const createSession = (
  http: ApiClient,
  client: Client | null,
  tokenStore: ReturnType<typeof createTokenStore>,
  openBrowser: (url: string) => Promise<void>,
  returnToApp: () => void
) => {
  let tokens: Tokens | null = null
  let savedToken: string | null = null

  const requireClient = () => {
    if (!client) throw new Error('Google Drive is not set up in this build')
    return client
  }
  const clear = async () => {
    tokens = null
    savedToken = null
    await tokenStore.clear()
  }

  return {
    configured: client !== null,
    isSignedIn: () => tokens !== null || savedToken !== null,
    clear,

    async restore() {
      savedToken = client ? await tokenStore.load() : null
    },

    /** Returns whether the sign-in will survive a restart. */
    async connect() {
      tokens = await signIn(http, requireClient(), openBrowser)
      returnToApp()
      return tokenStore.save(tokens.refreshToken)
    },

    async disconnect() {
      const token = tokens?.refreshToken ?? savedToken
      await clear()
      if (token) await revoke(http, token)
    },

    async accessToken() {
      const refreshToken = tokens?.refreshToken ?? savedToken
      if (!refreshToken) throw new Error('Connect Google Drive first')
      if (!tokens || tokens.expiresAt < Date.now() + 60_000) {
        tokens = await refresh(http, requireClient(), refreshToken)
      }
      return tokens.accessToken
    }
  }
}

export type Session = ReturnType<typeof createSession>
