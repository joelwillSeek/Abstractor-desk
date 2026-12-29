import { contextBridge } from 'electron'

// Everything exposed here is available in React as window.api
const api = {
  electronVersion: process.versions.electron
}

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
