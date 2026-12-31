// The local address agents connect to. Only programs on this computer that hold the token get in.
import { timingSafeEqual } from 'node:crypto'
import { createServer, type IncomingMessage } from 'node:http'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'

export const AGENT_PORT = 47821
export const AGENT_URL = `http://127.0.0.1:${AGENT_PORT}/mcp`

const allowed = (request: IncomingMessage, token: string) => {
  // Web pages send an Origin header, agents do not. The Host check stops DNS rebinding.
  if (request.headers.origin) return false
  if (request.headers.host !== `127.0.0.1:${AGENT_PORT}`) return false
  const given = Buffer.from(request.headers.authorization ?? '')
  const expected = Buffer.from(`Bearer ${token}`)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

/** Resolves once listening, to a function that closes it. Rejects if the port is taken. */
export const listen = async (token: string, createMcp: () => McpServer) => {
  const http = createServer((request, response) => {
    if (!allowed(request, token)) return void response.writeHead(401).end()
    if (request.url !== '/mcp' || request.method !== 'POST') {
      return void response.writeHead(405).end()
    }
    // No sessions: each request gets its own server, so there is nothing to clean up later.
    const mcp = createMcp()
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true
    })
    response.on('close', () => void mcp.close())
    mcp
      .connect(transport)
      .then(() => transport.handleRequest(request, response))
      .catch((error) => {
        console.error('Agent request failed', error)
        if (!response.headersSent) response.writeHead(500).end()
      })
  })

  await new Promise<void>((resolve, reject) => {
    http.once('error', reject)
    http.listen(AGENT_PORT, '127.0.0.1', resolve)
  })

  return () =>
    new Promise<void>((resolve) => {
      http.close(() => resolve())
      http.closeAllConnections()
    })
}
