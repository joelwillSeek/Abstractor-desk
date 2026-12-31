import { clipboard } from 'electron'
import { TO_SYSTEM } from '../../shared/ipc'
import type { Agent } from '../services/agent'
import { oneOf } from '../validate'
import type { Handle } from './handle'

export const registerAgentHandlers = (handle: Handle, agent: Agent) => {
  handle(TO_SYSTEM.agentState, () => agent.state())
  handle(TO_SYSTEM.agentResetToken, () => agent.resetToken())
  // The page has no clipboard permission, so copying goes through here.
  handle(TO_SYSTEM.agentCopy, (what) => {
    const { url, token } = agent.state()
    const json = JSON.stringify(
      { mcpServers: { abstractor: { type: 'http', url, headers: { Authorization: `Bearer ${token}` } } } },
      null,
      2
    )
    const plain = `URL: ${url}\nHeader: Authorization: Bearer ${token}`
    clipboard.writeText(oneOf(what, ['json', 'plain'] as const, 'format') === 'json' ? json : plain)
  })
}
