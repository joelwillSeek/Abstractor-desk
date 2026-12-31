// Lets an agent such as Claude control the app. Off until the user turns it on, on this device only.
import { randomBytes } from 'node:crypto'
import { app } from 'electron'
import type { AgentState } from '../../../shared/types'
import type { Keychain } from '../lock/keychain'
import type { Storage } from '../storage/storage'
import type { Tools } from '../tools'
import { createAgentServer } from './agentTools'
import { AGENT_URL, listen } from './httpServer'

export const createAgent = async (
  file: Storage['agent'],
  keychain: Keychain,
  tools: Tools,
  isLocked: () => boolean
) => {
  const saved = await file.read({ enabled: false, token: null })
  let enabled = saved.enabled
  let token = ''
  let error: string | null = null
  let close: (() => Promise<void>) | undefined

  const newToken = () => randomBytes(32).toString('base64url')
  if (saved.token && (await keychain.available())) {
    token = await keychain.decrypt(Buffer.from(saved.token, 'base64')).catch(() => '')
  }
  token ||= newToken()

  /** Without a system secret store the token is not saved, so it changes at each start. */
  const persist = async () => {
    const secret = (await keychain.available())
      ? (await keychain.encrypt(token)).toString('base64')
      : null
    await file.write({ enabled, token: secret })
  }

  /** Makes the server match the setting. */
  const apply = async () => {
    await close?.()
    close = undefined
    error = null
    if (!enabled) return
    try {
      close = await listen(token, () => createAgentServer(app.getVersion(), tools, isLocked))
    } catch (failure) {
      error = (failure as Error).message
    }
  }

  const state = (): AgentState => ({ enabled, url: AGENT_URL, token, error })

  return {
    state,
    async setEnabled(next: boolean) {
      enabled = next
      await persist()
      await apply()
      return state()
    },
    /** Disconnects every agent that has the old one. */
    async resetToken() {
      token = newToken()
      await persist()
      await apply()
      return state()
    },
    async start() {
      if (!enabled) return
      await persist()
      await apply()
    },
    stop: async () => close?.()
  }
}

export type Agent = Awaited<ReturnType<typeof createAgent>>
