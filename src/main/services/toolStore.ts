import { createHash, randomUUID } from 'node:crypto'
import { join } from 'node:path'
import type { Tool, ToolData, ToolInput, ToolView } from '../../shared/types'
import { parseToolData, SCHEMA_VERSION } from '../validate'
import { createJsonFile } from './jsonFile'

type Approvals = Record<string, string>

const emptyData = (): ToolData => ({
  schemaVersion: SCHEMA_VERSION,
  items: [],
  deleted: {},
  order: [],
  orderUpdatedAt: new Date(0).toISOString()
})

const commandHash = (tool: Tool) =>
  createHash('sha256')
    .update(JSON.stringify([tool.commands, tool.stopCommands]))
    .digest('hex')

const parseApprovals = (value: unknown): Approvals =>
  Object.fromEntries(
    Object.entries(value as Approvals).filter(([, hash]) => typeof hash === 'string')
  )

interface Listeners {
  /** Anything changed, including changes from sync. */
  onChange: () => void
  /** The user changed something on this device. */
  onLocalChange: () => void
}

export const createToolStore = async (folder: string, listeners: Listeners) => {
  const dataFile = createJsonFile(join(folder, 'tools.json'), parseToolData)
  // Approvals stay on this device and are never synced.
  const approvalFile = createJsonFile(join(folder, 'approvals.json'), parseApprovals)
  let data = await dataFile.read(emptyData())
  const approvals = await approvalFile.read({})

  const commit = async () => {
    await dataFile.write(data)
    listeners.onChange()
    listeners.onLocalChange()
  }
  const approveHash = (tool: Tool) => {
    approvals[tool.id] = commandHash(tool)
    return approvalFile.write(approvals)
  }
  const needsApproval = (tool: Tool) => approvals[tool.id] !== commandHash(tool)
  const find = (id: string) => data.items.find((item) => item.id === id)
  const get = (id: string): Tool => {
    const tool = find(id)
    if (!tool) throw new Error('Tool not found')
    return tool
  }
  const list = (): ToolView[] =>
    data.order.flatMap((id) => {
      const tool = find(id)
      return tool ? [{ ...tool, needsApproval: needsApproval(tool) }] : []
    })

  return {
    get,
    find,
    list,
    needsApproval,
    snapshot: (): ToolData => structuredClone(data),

    async save(input: ToolInput, id?: string) {
      const now = new Date().toISOString()
      const existing = id ? get(id) : undefined
      const tool: Tool = {
        ...input,
        id: existing?.id ?? randomUUID(),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now
      }
      // Editing a synced tool must not silently approve commands the user did not change.
      const approve = !existing || !needsApproval(existing)
      data.items = [...data.items.filter((item) => item.id !== tool.id), tool]
      if (!existing) {
        data.order = [tool.id, ...data.order]
        data.orderUpdatedAt = now
      }
      if (approve) await approveHash(tool)
      await commit()
    },

    async remove(id: string) {
      get(id)
      const now = new Date().toISOString()
      data.items = data.items.filter((item) => item.id !== id)
      data.order = data.order.filter((other) => other !== id)
      data.orderUpdatedAt = now
      data.deleted[id] = now
      delete approvals[id]
      await approvalFile.write(approvals)
      await commit()
    },

    async reorder(ids: string[]) {
      const known = new Set(data.order)
      if (ids.length !== known.size || new Set(ids).size !== ids.length) {
        throw new Error('The list changed. Try again.')
      }
      if (!ids.every((id) => known.has(id))) throw new Error('The list changed. Try again.')
      data.order = ids
      data.orderUpdatedAt = new Date().toISOString()
      await commit()
    },

    async approve(id: string, updatedAt: string) {
      const tool = get(id)
      if (tool.updatedAt !== updatedAt) throw new Error('The command changed. Review it again.')
      await approveHash(tool)
      listeners.onChange()
    },

    /** Applies the result of a sync without marking it as a local change. */
    replace(next: ToolData) {
      if (JSON.stringify(next) === JSON.stringify(data)) return
      data = next
      dataFile.write(data).catch((error) => console.error('Could not save the tools', error))
      listeners.onChange()
    }
  }
}

export type ToolStore = Awaited<ReturnType<typeof createToolStore>>
