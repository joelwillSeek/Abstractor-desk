// The saved tools and MCP servers: kept in memory, written to disk after every change.
import { createHash, randomUUID } from 'node:crypto'
import type { Tool, ToolData, ToolInput, ToolView } from '../../../shared/types'
import { SCHEMA_VERSION } from '../../validate'
import type { Storage } from '../storage/storage'

interface Listeners {
  /** Anything changed, including changes from sync. */
  onChange: () => void
  /** The user changed something on this device. */
  onLocalChange: () => void
}

export const createToolStore = async (
  files: Pick<Storage, 'tools' | 'approvals'>,
  listeners: Listeners
) => {
  let data = await files.tools.read(emptyData())
  /** For each tool id, a fingerprint of the commands trusted on this device. */
  const approvals = await files.approvals.read({})

  // Everything the store can do. Hover a name to read what it does.
  return { list, find, get, needsApproval, save, remove, reorder, approve, snapshot, replace }

  // ----- Reading -----

  /** All tools in the order shown on screen. */
  function list(): ToolView[] {
    return data.order.flatMap((id) => {
      const tool = find(id)
      return tool ? [{ ...tool, needsApproval: needsApproval(tool) }] : []
    })
  }

  /** The tool with this id, or undefined. */
  function find(id: string): Tool | undefined {
    return data.items.find((item) => item.id === id)
  }

  /** The tool with this id. Throws when there is none. */
  function get(id: string): Tool {
    const tool = find(id)
    if (!tool) throw new Error('Tool not found')
    return tool
  }

  /** True when its commands changed elsewhere and were not approved on this device. */
  function needsApproval(tool: Tool): boolean {
    return approvals[tool.id] !== fingerprint(tool)
  }

  // ----- Changes made by the user -----

  /** Adds a tool, or edits the one with the given id. */
  async function save(input: ToolInput, id?: string) {
    const now = new Date().toISOString()
    const existing = id ? get(id) : undefined
    const tool: Tool = {
      ...input,
      id: existing?.id ?? randomUUID(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now
    }
    // Commands typed here are trusted. Editing an unapproved tool does not approve it.
    const trusted = !existing || !needsApproval(existing)

    data.items = [...data.items.filter((item) => item.id !== tool.id), tool]
    if (!existing) setOrder([tool.id, ...data.order], now)
    if (trusted) await trust(tool)
    await commit()
  }

  /** Deletes a tool and remembers the deletion, so sync does not bring it back. */
  async function remove(id: string) {
    get(id)
    const now = new Date().toISOString()

    data.items = data.items.filter((item) => item.id !== id)
    data.deleted[id] = now
    setOrder(
      data.order.filter((other) => other !== id),
      now
    )
    delete approvals[id]
    await files.approvals.write(approvals)
    await commit()
  }

  /** Puts the tools in a new order. The ids must be exactly the current ones. */
  async function reorder(ids: string[]) {
    const current = new Set(data.order)
    const sameTools =
      ids.length === current.size &&
      new Set(ids).size === ids.length &&
      ids.every((id) => current.has(id))
    if (!sameTools) throw new Error('The list changed. Try again.')

    setOrder(ids, new Date().toISOString())
    await commit()
  }

  /** Trusts a synced command. `updatedAt` is the version the user looked at. */
  async function approve(id: string, updatedAt: string) {
    const tool = get(id)
    if (tool.updatedAt !== updatedAt) throw new Error('The command changed. Review it again.')
    await trust(tool)
    listeners.onChange()
  }

  // ----- Used by sync -----

  /** A copy of everything, to merge with the copy on Drive. */
  function snapshot(): ToolData {
    return structuredClone(data)
  }

  /** Takes the merged result. Not a local change, so it does not start another sync. */
  function replace(next: ToolData) {
    if (JSON.stringify(next) === JSON.stringify(data)) return
    data = next
    files.tools.write(data).catch((error) => console.error('Could not save the tools', error))
    listeners.onChange()
  }

  // ----- Helpers -----

  async function commit() {
    await files.tools.write(data)
    listeners.onChange()
    listeners.onLocalChange()
  }

  function setOrder(ids: string[], when: string) {
    data.order = ids
    data.orderUpdatedAt = when
  }

  function trust(tool: Tool) {
    approvals[tool.id] = fingerprint(tool)
    return files.approvals.write(approvals)
  }
}

function fingerprint(tool: Tool) {
  const commands = JSON.stringify([tool.commands, tool.stopCommands])
  return createHash('sha256').update(commands).digest('hex')
}

function emptyData(): ToolData {
  return {
    schemaVersion: SCHEMA_VERSION,
    items: [],
    deleted: {},
    order: [],
    orderUpdatedAt: new Date(0).toISOString()
  }
}

export type ToolStore = Awaited<ReturnType<typeof createToolStore>>
