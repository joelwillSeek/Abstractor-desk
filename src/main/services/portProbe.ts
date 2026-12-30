import { connect } from 'node:net'

const tryConnect = (port: number, host: string) =>
  new Promise<boolean>((resolve) => {
    const socket = connect({ port, host })
    const done = (open: boolean) => {
      socket.destroy()
      resolve(open)
    }
    socket.setTimeout(800, () => done(false))
    socket.once('connect', () => done(true))
    socket.once('error', () => done(false))
  })

/** `localhost` servers may listen on IPv4 or IPv6 only. */
export const isPortOpen = async (port: number, host = 'localhost') => {
  if (host !== 'localhost') return tryConnect(port, host)
  const results = await Promise.all([tryConnect(port, '127.0.0.1'), tryConnect(port, '::1')])
  return results.some(Boolean)
}
