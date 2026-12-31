// Builds the services and connects them. Each folder here sets up its own part.
import { app, type BrowserWindow } from 'electron'
import { createBackground } from './background'
import { createDrive } from './drive'
import { createLock } from './lock'
import { createNetwork } from './network'
import { createPageSender } from './pageSender'
import { createSettings } from './storage/settingsStore'
import { createStorage } from './storage/storage'
import { createTools } from './tools'
import { createUpdates } from './updates'

export const createServices = async (win: () => BrowserWindow) => {
  const storage = createStorage(app.getPath('userData'))
  const page = createPageSender(win)

  const lock = await createLock(storage, page)
  const settings = await createSettings(storage)
  const { http, networkLog } = createNetwork(page, lock)
  const drive = await createDrive(storage, page, lock, settings, http)
  const tools = await createTools(storage, page, lock, drive)
  const updates = createUpdates(http, page, lock, settings)
  const background = createBackground({ lock, settings, drive, tools, updates })

  return { lock, settings, networkLog, sync: drive.sync, updates, ...tools, ...background }
}

export type Services = Awaited<ReturnType<typeof createServices>>
