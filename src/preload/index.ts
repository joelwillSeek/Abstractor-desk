import { contextBridge } from 'electron'
import type { Api } from '../shared/ipc'
import { agentApi } from './api/agent'
import { lockApi } from './api/lock'
import { logsApi } from './api/logs'
import { networkApi } from './api/network'
import { settingsApi } from './api/settings'
import { sudoApi } from './api/sudo'
import { syncApi } from './api/sync'
import { toolsApi } from './api/tools'
import { updatesApi } from './api/updates'
import { windowApi } from './api/window'

// Everything exposed here is available in React as window.api
const api: Api = {
  window: windowApi,
  tools: toolsApi,
  agent: agentApi,
  sudo: sudoApi,
  settings: settingsApi,
  sync: syncApi,
  lock: lockApi,
  network: networkApi,
  updates: updatesApi,
  logs: logsApi
}

contextBridge.exposeInMainWorld('api', api)
