import { clipboard } from 'electron'
import { TO_SYSTEM } from '../../shared/ipc'
import type { Agent } from '../services/agent'
import { oneOf } from '../validate'
import type { Handle } from './handle'

export const registerAgentHandlers = (handle: Handle, agent: Agent) => {
  handle(TO_SYSTEM.agentState, () => agent.state())
  handle(TO_SYSTEM.agentSetEnabled, (enabled) => agent.setEnabled(enabled === true))
  handle(TO_SYSTEM.agentResetToken, () => agent.resetToken())
  // The page has no clipboard permission, so copying goes through here.
  handle(TO_SYSTEM.agentCopy, (what) => {
    const { url, token } = agent.state()
    const command = `claude mcp add --transport http abstractor ${url} --header "Authorization: Bearer ${token}"`
    const json = JSON.stringify(
      { mcpServers: { abstractor: { url, headers: { Authorization: `Bearer ${token}` } } } },
      null,
      2
    )
    clipboard.writeText(oneOf(what, ['command', 'json'] as const, 'format') === 'json' ? json : command)
  })
}
