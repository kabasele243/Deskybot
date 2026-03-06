import type { NodeType } from '../schemas/node'
import type { EdgeType } from '../schemas/edge'

/**
 * Topologically sorts nodes based on edge dependencies.
 * Returns nodes in execution order (sources before targets).
 */
export function topologicalSort(
  nodes: NodeType[],
  edges: EdgeType[],
): NodeType[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const inDegree = new Map<string, number>()
  const adjacency = new Map<string, string[]>()

  for (const node of nodes) {
    inDegree.set(node.id, 0)
    adjacency.set(node.id, [])
  }

  for (const edge of edges) {
    adjacency.get(edge.source)?.push(edge.target)
    inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1)
  }

  const queue: string[] = []
  for (const [id, degree] of inDegree) {
    if (degree === 0) queue.push(id)
  }

  const sorted: NodeType[] = []
  while (queue.length > 0) {
    const id = queue.shift()!
    const node = nodeMap.get(id)
    if (node) sorted.push(node)

    for (const neighbor of adjacency.get(id) ?? []) {
      const newDegree = (inDegree.get(neighbor) ?? 1) - 1
      inDegree.set(neighbor, newDegree)
      if (newDegree === 0) queue.push(neighbor)
    }
  }

  return sorted
}

export interface GraphValidationResult {
  valid: boolean
  errors: string[]
}

/**
 * Validates a graph structure for common issues.
 */
export function validateGraph(
  nodes: NodeType[],
  edges: EdgeType[],
): GraphValidationResult {
  const errors: string[] = []
  const nodeIds = new Set(nodes.map((n) => n.id))

  // Check for at least one input node
  const inputNodes = findInputNodes(nodes)
  if (inputNodes.length === 0) {
    errors.push('Graph must have at least one input node')
  }

  // Check for at least one output node
  const outputNodes = findOutputNodes(nodes)
  if (outputNodes.length === 0) {
    errors.push('Graph must have at least one output node')
  }

  // Check edges reference valid nodes
  for (const edge of edges) {
    if (!nodeIds.has(edge.source)) {
      errors.push(`Edge "${edge.id}" references unknown source node "${edge.source}"`)
    }
    if (!nodeIds.has(edge.target)) {
      errors.push(`Edge "${edge.id}" references unknown target node "${edge.target}"`)
    }
  }

  // Check for cycles using topological sort
  const sorted = topologicalSort(nodes, edges)
  if (sorted.length !== nodes.length) {
    errors.push('Graph contains a cycle')
  }

  // Check all agent nodes have a systemPrompt
  for (const node of nodes) {
    if (node.type === 'agent') {
      const data = node.data as { systemPrompt?: string }
      if (!data.systemPrompt) {
        errors.push(`Agent node "${node.id}" is missing a systemPrompt`)
      }
    }
  }

  // Check for orphan nodes (not connected to any edge)
  if (nodes.length > 1) {
    const connectedNodes = new Set<string>()
    for (const edge of edges) {
      connectedNodes.add(edge.source)
      connectedNodes.add(edge.target)
    }
    for (const node of nodes) {
      if (!connectedNodes.has(node.id)) {
        errors.push(`Node "${node.id}" is not connected to any other node`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

/**
 * Finds all input nodes in the graph.
 */
export function findInputNodes(nodes: NodeType[]): NodeType[] {
  return nodes.filter((n) => n.type === 'input')
}

/**
 * Finds all output nodes in the graph.
 */
export function findOutputNodes(nodes: NodeType[]): NodeType[] {
  return nodes.filter((n) => n.type === 'output')
}
