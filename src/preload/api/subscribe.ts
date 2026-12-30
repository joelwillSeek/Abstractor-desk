import { ipcRenderer } from 'electron'

/** Passes only the payload to the page and returns a way to stop listening. */
export const subscribe = <A extends unknown[]>(channel: string, callback: (...args: A) => void) => {
  const listener = (_event: unknown, ...args: unknown[]) => callback(...(args as A))
  ipcRenderer.on(channel, listener)
  return () => {
    ipcRenderer.removeListener(channel, listener)
  }
}
