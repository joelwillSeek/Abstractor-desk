import { clipboard } from 'electron'
import { TO_SYSTEM } from '../../shared/ipc'
import type { Agent } from '../services/agent'
import { oneOf } from '../validate'
import type { Handle } from './handle'

const asJson = (url: string, token: string) => {
  const abstractor = { type: 'http', url, headers: { Authorization: `Bearer ${token}` } }
  return JSON.stringify({ mcpServers: { abstractor } }, null, 2)
}

const asPlain = (url: string, token: string) =>
  `URL: ${url}\nHeader: Authorization: Bearer ${token}`

/** A message to paste into an agent's chat, so the agent does the setup itself. */
const asMessage = (url: string, token: string) =>
  [
    'Add this MCP server to your own settings, named "abstractor", using the HTTP transport.',
    'Make it available in all my projects if you can, and do not save the token in a project file.',
    '',
    asPlain(url, token),
    '',
    'Then tell me whether it connected, and whether I need to restart you.'
  ].join('\n')

const FORMATS = { message: asMessage, json: asJson, plain: asPlain }

export const registerAgentHandlers = (handle: Handle, agent: Agent) => {
  handle(TO_SYSTEM.agentState, () => agent.state())
  handle(TO_SYSTEM.agentResetToken, () => agent.resetToken())
  // The page has no clipboard permission, so copying goes through here.
  handle(TO_SYSTEM.agentCopy, (what) => {
    const { url, token } = agent.state()
    const format = oneOf(what, ['message', 'json', 'plain'] as const, 'format')
    clipboard.writeText(FORMATS[format](url, token))
  })
}
