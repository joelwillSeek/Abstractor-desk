// Combines two copies of the data. Pure, so both devices reach the same result.
import type { Tool, ToolData } from '../../../shared/types'

const newerTool = (a: Tool, b: Tool) => {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt > b.updatedAt ? a : b
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b
}

export const mergeData = (local: ToolData, remote: ToolData): ToolData => {
  const deleted: Record<string, string> = { ...remote.deleted }
  for (const [id, date] of Object.entries(local.deleted)) {
    if (!deleted[id] || date > deleted[id]) deleted[id] = date
  }

  const items = new Map<string, Tool>()
  for (const tool of [...local.items, ...remote.items]) {
    const other = items.get(tool.id)
    items.set(tool.id, other ? newerTool(other, tool) : tool)
  }
  for (const [id, date] of Object.entries(deleted)) {
    const tool = items.get(id)
    if (!tool) continue
    // An edit made after the delete brings the tool back.
    if (tool.updatedAt > date) delete deleted[id]
    else items.delete(id)
  }

  const [newest, oldest] =
    local.orderUpdatedAt >= remote.orderUpdatedAt ? [local, remote] : [remote, local]
  const ids = new Set([...newest.order, ...oldest.order, ...items.keys()])
  const order = [...ids].filter((id) => items.has(id))

  return {
    schemaVersion: local.schemaVersion,
    items: order.map((id) => items.get(id)!),
    deleted: Object.fromEntries(Object.entries(deleted).sort()),
    order,
    orderUpdatedAt: newest.orderUpdatedAt
  }
}
