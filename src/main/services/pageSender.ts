import type { BrowserWindow } from 'electron'
import type { RendererChannel } from '../../shared/ipc'

/** Pushes messages to the page, if there is one. */
export const createPageSender =
  (win: () => BrowserWindow) =>
  (channel: RendererChannel, ...args: unknown[]) => {
    const target = win()
    if (target && !target.isDestroyed()) target.webContents.send(channel, ...args)
  }

export type PageSender = ReturnType<typeof createPageSender>
