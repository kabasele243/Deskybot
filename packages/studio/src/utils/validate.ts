import type { Node, Edge } from '@xyflow/react'

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

export function validateStudioGraph(nodes: Node[], edges: Edge[]): ValidationResult {
  const errors: string[] = []

  const inputNodes = nodes.filter((n) => n.type === 'input')
  const outputNodes = nodes.filter((n) => n.type === 'output')
  const agentNodes = nodes.filter((n) => n.type === 'agent')

  if (inputNodes.length === 0) {
    errors.push('Add at least one Input node')
  }

  if (outputNodes.length === 0) {
    errors.push('Add at least one Output node')
  }

  if (agentNodes.length === 0) {
    errors.push('Add at least one Agent node')
  }

  // Check agent nodes have system prompts
  for (const node of agentNodes) {
    if (!(node.data as any).systemPrompt) {
      errors.push(`Agent node "${node.id}" needs a system prompt`)
    }
  }

  // Check connectivity
  if (nodes.length > 1 && edges.length === 0) {
    errors.push('Connect your nodes with edges')
  }

  // Check for orphan nodes
  if (nodes.length > 1) {
    const connectedIds = new Set<string>()
    for (const edge of edges) {
      connectedIds.add(edge.source)
      connectedIds.add(edge.target)
    }
    for (const node of nodes) {
      if (!connectedIds.has(node.id)) {
        errors.push(`Node "${node.id}" is not connected`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}
