import { ipcRenderer } from 'electron'
import { TO_SYSTEM, type AgentApi } from '../../shared/ipc'

export const agentApi: AgentApi = {
  state: () => ipcRenderer.invoke(TO_SYSTEM.agentState),
  resetToken: () => ipcRenderer.invoke(TO_SYSTEM.agentResetToken),
  copy: (what) => ipcRenderer.invoke(TO_SYSTEM.agentCopy, what)
}
