import { create } from 'zustand'
import {
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
} from '@xyflow/react'

let nodeId = 0
function getNodeId() {
  return `node_${++nodeId}`
}

let edgeId = 0
function getEdgeId() {
  return `edge_${++edgeId}`
}

interface BuilderState {
  // Mode metadata
  modeName: string
  modeId: string
  uiTemplate: 'chat' | 'canvas' | 'split'

  // Graph state
  nodes: Node[]
  edges: Edge[]

  // React Flow handlers
  onNodesChange: OnNodesChange
  onEdgesChange: OnEdgesChange
  onConnect: OnConnect

  // Actions
  addNode: (type: string, position: { x: number; y: number }) => void
  updateNodeData: (nodeId: string, data: Record<string, unknown>) => void
  setModeMeta: (meta: {
    modeName?: string
    modeId?: string
    uiTemplate?: 'chat' | 'canvas' | 'split'
  }) => void
  selectedNodeId: string | null
  setSelectedNodeId: (id: string | null) => void
  reset: () => void
  loadFromManifest: (manifest: any) => void
}

export const useBuilderStore = create<BuilderState>((set, get) => ({
  modeName: 'My Mode',
  modeId: 'my-mode',
  uiTemplate: 'chat',

  nodes: [],
  edges: [],

  selectedNodeId: null,

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) })
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) })
  },

  onConnect: (connection) => {
    set({ edges: addEdge({ ...connection, id: getEdgeId() }, get().edges) })
  },

  addNode: (type, position) => {
    const id = getNodeId()
    const defaultData: Record<string, Record<string, unknown>> = {
      input: { label: 'User Input' },
      agent: {
        systemPrompt: '',
        model: 'openai/gpt-4o',
        temperature: 0.7,
      },
      tool: { toolId: '', config: {} },
      output: { format: 'markdown' },
    }

    const newNode: Node = {
      id,
      type,
      position,
      data: defaultData[type] ?? {},
    }

    set({ nodes: [...get().nodes, newNode] })
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n,
      ),
    })
  },

  setModeMeta: (meta) => {
    set({
      ...(meta.modeName !== undefined && { modeName: meta.modeName }),
      ...(meta.modeId !== undefined && { modeId: meta.modeId }),
      ...(meta.uiTemplate !== undefined && { uiTemplate: meta.uiTemplate }),
    })
  },

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  reset: () => {
    nodeId = 0
    edgeId = 0
    set({
      modeName: 'My Mode',
      modeId: 'my-mode',
      uiTemplate: 'chat',
      nodes: [],
      edges: [],
      selectedNodeId: null,
    })
  },

  loadFromManifest: (manifest) => {
    set({
      modeName: manifest.name,
      modeId: manifest.id,
      uiTemplate: manifest.uiTemplate ?? 'chat',
      nodes: manifest.graph.nodes.map((n: any) => ({
        id: n.id,
        type: n.type,
        position: n.position ?? { x: 0, y: 0 },
        data: n.data,
      })),
      edges: manifest.graph.edges.map((e: any) => ({
        id: e.id,
        source: e.source,
        target: e.target,
      })),
      selectedNodeId: null,
    })
  },
}))
