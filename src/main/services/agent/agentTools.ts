// What an agent can do in the app. There is no delete and no approve: those stay with the user.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import type { ToolInput } from '../../../shared/types'
import { parseToolInput } from '../../validate'
import type { Tools } from '../tools'

const commandsShape = z
  .object({
    linux: z.string().optional(),
    macos: z.string().optional(),
    windows: z.string().optional()
  })
  .describe('One shell command per operating system')

const fields = {
  name: z.string(),
  commands: commandsShape,
  stopCommands: commandsShape.optional().describe('Only for commands that exit on their own'),
  port: z.number().int().optional().describe('Port that shows the tool is up'),
  autoStart: z.boolean().optional().describe('Start when Abstractor opens')
}

const EMPTY = { linux: '', macos: '', windows: '' }
const NEEDS_APPROVAL =
  'Saved. If its commands are new or changed, the user must approve them in Abstractor before they can run.'

const reply = (text: string) => ({ content: [{ type: 'text' as const, text }] })

export const createAgentServer = (
  version: string,
  { store, runner, actions, log }: Tools,
  isLocked: () => boolean
) => {
  const server = new McpServer({ name: 'abstractor', version })

  /** A locked app does nothing for an agent either. */
  const unlocked = () => {
    if (isLocked()) throw new Error('Abstractor is locked. Ask the user to unlock it.')
  }

  server.registerTool(
    'list_tools',
    { description: 'List the saved developer tools with their commands and state' },
    async () => {
      unlocked()
      const statuses = runner.statuses()
      const tools = store.list().map((tool) => ({
        id: tool.id,
        name: tool.name,
        commands: tool.commands,
        stopCommands: tool.stopCommands,
        port: tool.port,
        autoStart: tool.trigger === 'launch',
        needsApproval: tool.needsApproval,
        state: statuses[tool.id]?.state ?? 'stopped'
      }))
      return reply(JSON.stringify(tools, null, 2))
    }
  )

  server.registerTool(
    'add_tool',
    { description: 'Save a new tool', inputSchema: fields },
    async ({ name, commands, stopCommands, port, autoStart }) => {
      unlocked()
      const input: ToolInput = parseToolInput({
        kind: 'tool',
        presetId: null,
        transport: null,
        schedule: null,
        name,
        commands: { ...EMPTY, ...commands },
        stopCommands: { ...EMPTY, ...stopCommands },
        port: port ?? null,
        trigger: autoStart ? 'launch' : 'off'
      })
      await store.save(input, undefined, 'agent')
      return reply(NEEDS_APPROVAL)
    }
  )

  server.registerTool(
    'update_tool',
    {
      description: 'Change a saved tool. Fields left out stay as they are.',
      inputSchema: z.object(fields).partial().extend({ id: z.string() }).shape
    },
    async ({ id, name, commands, stopCommands, port, autoStart }) => {
      unlocked()
      const tool = store.get(id)
      const input = parseToolInput({
        ...tool,
        name: name ?? tool.name,
        commands: { ...tool.commands, ...commands },
        stopCommands: { ...tool.stopCommands, ...stopCommands },
        port: port ?? tool.port,
        trigger: autoStart === undefined ? tool.trigger : autoStart ? 'launch' : 'off'
      })
      await store.save(input, id, 'agent')
      return reply(NEEDS_APPROVAL)
    }
  )

  server.registerTool(
    'start_tool',
    { description: 'Start a saved tool', inputSchema: { id: z.string() } },
    async ({ id }) => {
      unlocked()
      actions.start(id, true)
      return reply('Start requested. A command with sudo waits for the user to confirm in Abstractor. Check list_tools and get_logs.')
    }
  )

  server.registerTool(
    'stop_tool',
    { description: 'Stop a running tool', inputSchema: { id: z.string() } },
    async ({ id }) => {
      unlocked()
      await actions.stop(id, true)
      return reply('Stopped.')
    }
  )

  server.registerTool(
    'get_logs',
    { description: 'Recent activity and output of a tool', inputSchema: { id: z.string() } },
    async ({ id }) => {
      unlocked()
      const records = await log.read(store.get(id).id)
      const lines = records.slice(-200).map((r) => `${r.time} ${r.type}: ${r.text}`)
      return reply(lines.join('\n') || 'No activity yet.')
    }
  )

  return server
}
