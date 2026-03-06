import { describe, it, expect } from 'vitest'
import { ModeManifestSchema } from '../schemas/mode-manifest'
import { topologicalSort, validateGraph } from '../utils/graph'
import type { NodeType } from '../schemas/node'
import type { EdgeType } from '../schemas/edge'

describe('ModeManifestSchema', () => {
  it('validates a minimal valid manifest', () => {
    const manifest = {
      id: 'test-mode',
      name: 'Test Mode',
      graph: {
        nodes: [
          { id: 'input_1', type: 'input', data: {} },
          {
            id: 'agent_1',
            type: 'agent',
            data: { systemPrompt: 'You are helpful.', model: 'openai/gpt-4o' },
          },
          { id: 'output_1', type: 'output', data: {} },
        ],
        edges: [
          { id: 'e1', source: 'input_1', target: 'agent_1' },
          { id: 'e2', source: 'agent_1', target: 'output_1' },
        ],
      },
    }

    const result = ModeManifestSchema.safeParse(manifest)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.uiTemplate).toBe('chat') // default
      expect(result.data.version).toBe('1.0.0') // default
    }
  })

  it('validates a full manifest with all optional fields', () => {
    const manifest = {
      id: 'system-design-expert',
      name: 'System Design Interviewer',
      description: 'Multi-agent system design pipeline',
      uiTemplate: 'canvas',
      icon: 'brain',
      graph: {
        nodes: [
          { id: 'input_1', type: 'input', data: { label: 'User Prompt' } },
          {
            id: 'agent_hld',
            type: 'agent',
            data: {
              systemPrompt: 'You are an expert architect...',
              model: 'openai/gpt-4o',
              temperature: 0.5,
              maxTokens: 4096,
            },
          },
          { id: 'output_1', type: 'output', data: { format: 'markdown' } },
        ],
        edges: [
          { id: 'e1', source: 'input_1', target: 'agent_hld' },
          { id: 'e2', source: 'agent_hld', target: 'output_1' },
        ],
      },
      version: '2.0.0',
      createdAt: '2026-01-01T00:00:00Z',
    }

    const result = ModeManifestSchema.safeParse(manifest)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.uiTemplate).toBe('canvas')
      expect(result.data.version).toBe('2.0.0')
    }
  })

  it('rejects a manifest missing required fields', () => {
    const manifest = {
      id: 'bad-mode',
      // missing name
      graph: { nodes: [], edges: [] },
    }

    const result = ModeManifestSchema.safeParse(manifest)
    expect(result.success).toBe(false)
  })

  it('rejects invalid uiTemplate', () => {
    const manifest = {
      id: 'test',
      name: 'Test',
      uiTemplate: 'invalid-template',
      graph: { nodes: [], edges: [] },
    }

    const result = ModeManifestSchema.safeParse(manifest)
    expect(result.success).toBe(false)
  })

  it('rejects agent node with temperature out of range', () => {
    const manifest = {
      id: 'test',
      name: 'Test',
      graph: {
        nodes: [
          {
            id: 'agent_1',
            type: 'agent',
            data: { systemPrompt: 'hi', model: 'openai/gpt-4o', temperature: 5 },
          },
        ],
        edges: [],
      },
    }

    const result = ModeManifestSchema.safeParse(manifest)
    expect(result.success).toBe(false)
  })
})

describe('topologicalSort', () => {
  it('sorts a linear chain correctly', () => {
    const nodes: NodeType[] = [
      { id: 'c', type: 'output', data: {} },
      { id: 'a', type: 'input', data: {} },
      { id: 'b', type: 'agent', data: { systemPrompt: 'test', model: 'openai/gpt-4o' } },
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'a', target: 'b' },
      { id: 'e2', source: 'b', target: 'c' },
    ]

    const sorted = topologicalSort(nodes, edges)
    const ids = sorted.map((n) => n.id)
    expect(ids).toEqual(['a', 'b', 'c'])
  })

  it('handles a graph with no edges', () => {
    const nodes: NodeType[] = [
      { id: 'a', type: 'input', data: {} },
      { id: 'b', type: 'output', data: {} },
    ]
    const sorted = topologicalSort(nodes, [])
    expect(sorted).toHaveLength(2)
  })

  it('detects cycles (returns fewer nodes than input)', () => {
    const nodes: NodeType[] = [
      { id: 'a', type: 'agent', data: { systemPrompt: 'a', model: 'openai/gpt-4o' } },
      { id: 'b', type: 'agent', data: { systemPrompt: 'b', model: 'openai/gpt-4o' } },
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'a', target: 'b' },
      { id: 'e2', source: 'b', target: 'a' },
    ]

    const sorted = topologicalSort(nodes, edges)
    expect(sorted.length).toBeLessThan(nodes.length)
  })
})

describe('validateGraph', () => {
  it('validates a correct graph', () => {
    const nodes: NodeType[] = [
      { id: 'input_1', type: 'input', data: {} },
      { id: 'agent_1', type: 'agent', data: { systemPrompt: 'You are helpful.', model: 'openai/gpt-4o' } },
      { id: 'output_1', type: 'output', data: {} },
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'agent_1' },
      { id: 'e2', source: 'agent_1', target: 'output_1' },
    ]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('reports missing input node', () => {
    const nodes: NodeType[] = [
      { id: 'agent_1', type: 'agent', data: { systemPrompt: 'hi', model: 'openai/gpt-4o' } },
      { id: 'output_1', type: 'output', data: {} },
    ]
    const edges: EdgeType[] = [{ id: 'e1', source: 'agent_1', target: 'output_1' }]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Graph must have at least one input node')
  })

  it('reports missing output node', () => {
    const nodes: NodeType[] = [
      { id: 'input_1', type: 'input', data: {} },
      { id: 'agent_1', type: 'agent', data: { systemPrompt: 'hi', model: 'openai/gpt-4o' } },
    ]
    const edges: EdgeType[] = [{ id: 'e1', source: 'input_1', target: 'agent_1' }]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Graph must have at least one output node')
  })

  it('reports cycles', () => {
    const nodes: NodeType[] = [
      { id: 'input_1', type: 'input', data: {} },
      { id: 'a', type: 'agent', data: { systemPrompt: 'a', model: 'openai/gpt-4o' } },
      { id: 'b', type: 'agent', data: { systemPrompt: 'b', model: 'openai/gpt-4o' } },
      { id: 'output_1', type: 'output', data: {} },
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'a' },
      { id: 'e2', source: 'a', target: 'b' },
      { id: 'e3', source: 'b', target: 'a' }, // cycle
      { id: 'e4', source: 'b', target: 'output_1' },
    ]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(false)
    expect(result.errors).toContain('Graph contains a cycle')
  })

  it('reports orphan nodes', () => {
    const nodes: NodeType[] = [
      { id: 'input_1', type: 'input', data: {} },
      { id: 'agent_1', type: 'agent', data: { systemPrompt: 'hi', model: 'openai/gpt-4o' } },
      { id: 'orphan', type: 'agent', data: { systemPrompt: 'orphan', model: 'openai/gpt-4o' } },
      { id: 'output_1', type: 'output', data: {} },
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'agent_1' },
      { id: 'e2', source: 'agent_1', target: 'output_1' },
    ]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('orphan'))).toBe(true)
  })

  it('reports agent node missing systemPrompt', () => {
    const nodes: NodeType[] = [
      { id: 'input_1', type: 'input', data: {} },
      { id: 'agent_1', type: 'agent', data: { model: 'openai/gpt-4o' } as any },
      { id: 'output_1', type: 'output', data: {} },
    ]
    const edges: EdgeType[] = [
      { id: 'e1', source: 'input_1', target: 'agent_1' },
      { id: 'e2', source: 'agent_1', target: 'output_1' },
    ]

    const result = validateGraph(nodes, edges)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('systemPrompt'))).toBe(true)
  })
})
