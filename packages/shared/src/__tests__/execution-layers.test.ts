import { describe, it, expect } from 'vitest'
import { buildExecutionLayers, validateGraph } from '../utils/graph'
import type { NodeType } from '../schemas/node'
import type { EdgeType } from '../schemas/edge'

const agent = (id: string, prompt: string) =>
  ({
    id,
    type: 'agent',
    data: { systemPrompt: prompt, model: 'openai/gpt-4o', temperature: 0.7 },
  }) as NodeType

const input = (id: string) =>
  ({ id, type: 'input', data: {} }) as NodeType

const output = (id: string) =>
  ({ id, type: 'output', data: { format: 'markdown' as const } }) as NodeType

const tool = (id: string, toolId: string) =>
  ({ id, type: 'tool', data: { toolId } }) as NodeType

describe('buildExecutionLayers', () => {
  it('produces one layer per node for a linear chain', () => {
    const nodes: NodeType[] = [input('input_1'), agent('agent_1', 'hi'), output('output_1')]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'agent_1' },
      { id: 'e2', source: 'agent_1', target: 'output_1' },
    ]

    const layers = buildExecutionLayers(nodes, edges)
    expect(layers).toHaveLength(3)
    expect(layers[0].map((n) => n.id)).toEqual(['input_1'])
    expect(layers[1].map((n) => n.id)).toEqual(['agent_1'])
    expect(layers[2].map((n) => n.id)).toEqual(['output_1'])
  })

  it('groups independent siblings into the same layer (diamond graph)', () => {
    const nodes: NodeType[] = [
      input('input_1'),
      agent('agent_a', 'a'),
      agent('agent_b', 'b'),
      agent('agent_merge', 'merge'),
      output('output_1'),
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'agent_a' },
      { id: 'e2', source: 'input_1', target: 'agent_b' },
      { id: 'e3', source: 'agent_a', target: 'agent_merge' },
      { id: 'e4', source: 'agent_b', target: 'agent_merge' },
      { id: 'e5', source: 'agent_merge', target: 'output_1' },
    ]

    const layers = buildExecutionLayers(nodes, edges)
    expect(layers).toHaveLength(4)

    expect(layers[0].map((n) => n.id)).toEqual(['input_1'])

    const layer1Ids = layers[1].map((n) => n.id).sort()
    expect(layer1Ids).toEqual(['agent_a', 'agent_b'])

    expect(layers[2].map((n) => n.id)).toEqual(['agent_merge'])
    expect(layers[3].map((n) => n.id)).toEqual(['output_1'])
  })

  it('handles mixed agent and tool nodes in parallel', () => {
    const nodes: NodeType[] = [
      input('input_1'),
      agent('agent_a', 'analyze'),
      tool('tool_b', 'web-search'),
      agent('agent_merge', 'merge'),
      output('output_1'),
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'agent_a' },
      { id: 'e2', source: 'input_1', target: 'tool_b' },
      { id: 'e3', source: 'agent_a', target: 'agent_merge' },
      { id: 'e4', source: 'tool_b', target: 'agent_merge' },
      { id: 'e5', source: 'agent_merge', target: 'output_1' },
    ]

    const layers = buildExecutionLayers(nodes, edges)

    const layer1Ids = layers[1].map((n) => n.id).sort()
    expect(layer1Ids).toEqual(['agent_a', 'tool_b'])
    expect(layers[1].map((n) => n.type).sort()).toEqual(['agent', 'tool'])
  })

  it('handles nodes with no edges (all in one layer)', () => {
    const nodes: NodeType[] = [input('a'), output('b')]

    const layers = buildExecutionLayers(nodes, [])
    expect(layers).toHaveLength(1)
    expect(layers[0]).toHaveLength(2)
  })

  it('returns empty layers for empty input', () => {
    const layers = buildExecutionLayers([], [])
    expect(layers).toHaveLength(0)
  })

  it('handles a wide fan-out graph', () => {
    const nodes: NodeType[] = [
      input('input_1'),
      agent('agent_a', 'a'),
      agent('agent_b', 'b'),
      agent('agent_c', 'c'),
      output('output_1'),
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'agent_a' },
      { id: 'e2', source: 'input_1', target: 'agent_b' },
      { id: 'e3', source: 'input_1', target: 'agent_c' },
      { id: 'e4', source: 'agent_a', target: 'output_1' },
      { id: 'e5', source: 'agent_b', target: 'output_1' },
      { id: 'e6', source: 'agent_c', target: 'output_1' },
    ]

    const layers = buildExecutionLayers(nodes, edges)
    expect(layers).toHaveLength(3)

    const layer1Ids = layers[1].map((n) => n.id).sort()
    expect(layer1Ids).toEqual(['agent_a', 'agent_b', 'agent_c'])
  })
})

describe('validateGraph - tool node validation', () => {
  it('reports tool node with empty toolId', () => {
    const nodes: NodeType[] = [
      input('input_1'),
      tool('tool_1', ''),
      output('output_1'),
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'tool_1' },
      { id: 'e2', source: 'tool_1', target: 'output_1' },
    ]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('toolId'))).toBe(true)
  })

  it('accepts tool node with valid toolId', () => {
    const nodes: NodeType[] = [
      input('input_1'),
      tool('tool_1', 'web-search'),
      output('output_1'),
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'tool_1' },
      { id: 'e2', source: 'tool_1', target: 'output_1' },
    ]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(true)
  })
})
