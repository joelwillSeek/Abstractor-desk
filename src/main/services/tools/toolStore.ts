// The saved tools and MCP servers: kept in memory, written to disk after every change.
import { createHash, randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import type { Tool, ToolData, ToolInput, ToolView } from '../../../shared/types'
import { emptyToolData } from '../../validate'
import type { Storage } from '../storage/storage'

type Files = Pick<Storage, 'tools' | 'approvals'>

interface Listeners {
  /** Anything changed, including changes from sync. */
  onChange: () => void
  /** The user changed something on this device. */
  onLocalChange: () => void
}

export class ToolStore {
  private constructor(
    private data: ToolData,
    /** For each tool id, a fingerprint of the commands trusted on this device. */
    private readonly approvals: Record<string, string>,
    private readonly files: Files,
    private readonly listeners: Listeners
  ) {}

  /** Reads the saved tools. Use this instead of `new`, which cannot wait for files. */
  static async open(files: Files, listeners: Listeners): Promise<ToolStore> {
    const data = await files.tools.read(emptyToolData())
    const approvals = await files.approvals.read({})
    return new ToolStore(data, approvals, files, listeners)
  }

  // ----- Reading -----

  /** All tools in the order shown on screen. */
  list(): ToolView[] {
    return this.data.order.flatMap((id) => {
      const tool = this.find(id)
      return tool ? [{ ...tool, needsApproval: this.needsApproval(tool) }] : []
    })
  }

  /** The tool with this id, or undefined. */
  find(id: string): Tool | undefined {
    return this.data.items.find((item) => item.id === id)
  }

  /** The tool with this id. Throws when there is none. */
  get(id: string): Tool {
    const tool = this.find(id)
    if (!tool) throw new Error('Tool not found')
    return tool
  }

  /** True when its commands changed elsewhere and were not approved on this device. */
  needsApproval(tool: Tool): boolean {
    return this.approvals[tool.id] !== fingerprint(tool)
  }

  // ----- Changes made by the user -----

  /** Adds a tool, or edits the one with the given id. */
  async save(input: ToolInput, id?: string, by: 'user' | 'agent' = 'user') {
    const now = new Date().toISOString()
    const existing = id ? this.get(id) : undefined
    const tool: Tool = {
      ...input,
      id: existing?.id ?? randomUUID(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      changedByAgent: by === 'agent'
    }
    // Commands typed here are trusted. Editing an unapproved tool does not approve it.
    // An agent's new or changed commands wait for the user; unchanged ones stay approved.
    const trusted = by === 'user' && (!existing || !this.needsApproval(existing))

    this.data.items = [...this.data.items.filter((item) => item.id !== tool.id), tool]
    if (!existing) this.setOrder([tool.id, ...this.data.order], now)
    if (trusted) await this.trust(tool)
    await this.commit()
  }

  /** Deletes a tool and remembers the deletion, so sync does not bring it back. */
  async remove(id: string) {
    this.get(id)
    const now = new Date().toISOString()

    this.data.items = this.data.items.filter((item) => item.id !== id)
    this.data.deleted[id] = now
    this.setOrder(
      this.data.order.filter((other) => other !== id),
      now
    )
    delete this.approvals[id]
    await this.files.approvals.write(this.approvals)
    await this.commit()
  }

  /** Puts the tools in a new order. The ids must be exactly the current ones. */
  async reorder(ids: string[]) {
    const current = new Set(this.data.order)
    const sameTools =
      ids.length === current.size &&
      new Set(ids).size === ids.length &&
      ids.every((id) => current.has(id))
    if (!sameTools) throw new Error('The list changed. Try again.')

    this.setOrder(ids, new Date().toISOString())
    await this.commit()
  }

  /** Trusts a synced command. `updatedAt` is the version the user looked at. */
  async approve(id: string, updatedAt: string) {
    const tool = this.get(id)
    if (tool.updatedAt !== updatedAt) throw new Error('The command changed. Review it again.')
    await this.trust(tool)
    this.listeners.onChange()
  }

  // ----- Used by sync -----

  /** A copy of everything, to merge with the copy on Drive. */
  snapshot(): ToolData {
    return structuredClone(this.data)
  }

  /** Takes the merged result. Not a local change, so it does not start another sync. */
  replace(next: ToolData) {
    if (isDeepStrictEqual(next, this.data)) return
    this.data = next
    this.files.tools.write(next).catch((error) => console.error('Could not save the tools', error))
    this.listeners.onChange()
  }

  // ----- Helpers -----

  private async commit() {
    await this.files.tools.write(this.data)
    this.listeners.onChange()
    this.listeners.onLocalChange()
  }

  private setOrder(ids: string[], when: string) {
    this.data.order = ids
    this.data.orderUpdatedAt = when
  }

  private trust(tool: Tool) {
    this.approvals[tool.id] = fingerprint(tool)
    return this.files.approvals.write(this.approvals)
  }
}

function fingerprint(tool: Tool) {
  const commands = JSON.stringify([tool.commands, tool.stopCommands])
  return createHash('sha256').update(commands).digest('hex')
}
