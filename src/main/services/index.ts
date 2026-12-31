// Builds the services and connects them. Each folder here sets up its own part.
import { app, type BrowserWindow } from 'electron'
import { createAgent } from './agent'
import { createBackground } from './background'
import { createDrive } from './drive'
import { createLock } from './lock'
import { keychain } from './lock/keychain'
import { createNetwork } from './network'
import { createPageSender } from './pageSender'
import { createSettings } from './storage/settingsStore'
import { createStorage } from './storage/storage'
import { createSudo } from './sudo'
import { createTools } from './tools'
import { createUpdates } from './updates'

export const createServices = async (win: () => BrowserWindow) => {
  const storage = createStorage(app.getPath('userData'))
  const page = createPageSender(win)

  const lock = await createLock(storage, page)
  const settings = await createSettings(storage)
  const { http, networkLog } = createNetwork(page, lock)
  const drive = await createDrive(storage, page, lock, settings, http)
  const sudo = await createSudo()
  lock.onLock(sudo.forget)
  const showWindow = () => {
    win().show()
    win().focus()
  }
  const tools = await createTools(storage, page, lock, drive, sudo, showWindow)
  const agent = await createAgent(storage.agent, keychain, tools, lock.isLocked)
  const updates = createUpdates(http, page, lock, settings)
  const background = createBackground({ lock, settings, drive, tools, updates })

  return { agent, sudo, lock, settings, networkLog, sync: drive.sync, updates, ...tools, ...background }
}

export type Services = Awaited<ReturnType<typeof createServices>>
