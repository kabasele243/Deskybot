export interface ToolInput {
  /** The accumulated context/prompt from previous layers */
  text: string
  /** Per-node config from the mode manifest's ToolNodeData.config */
  config?: Record<string, unknown>
}

export interface ToolOutput {
  /** The result text to pass to downstream nodes */
  text: string
}

export type ToolHandler = (input: ToolInput) => Promise<ToolOutput>

/**
 * Registry mapping toolId strings to executable handler functions.
 * Tools are registered programmatically at server startup.
 */
export class ToolRegistry {
  private tools = new Map<string, ToolHandler>()

  register(toolId: string, handler: ToolHandler): void {
    this.tools.set(toolId, handler)
  }

  get(toolId: string): ToolHandler | undefined {
    return this.tools.get(toolId)
  }

  has(toolId: string): boolean {
    return this.tools.has(toolId)
  }

  listToolIds(): string[] {
    return Array.from(this.tools.keys())
  }
}
