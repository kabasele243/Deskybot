import { useBuilderStore } from '../../store/builder-store'
import { AgentConfigForm } from './AgentConfigForm'

export function NodeConfigPanel() {
  const { selectedNodeId, nodes, setSelectedNodeId } = useBuilderStore()

  const node = nodes.find((n) => n.id === selectedNodeId)

  if (!node) return null

  return (
    <div
      className="flex w-80 flex-shrink-0 flex-col overflow-y-auto"
      style={{
        backgroundColor: 'var(--color-surface)',
        boxShadow: '-4px 0 16px rgba(0, 0, 0, 0.3)',
        borderLeft: '1px solid var(--color-border)',
      }}
    >
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <h3 className="text-sm font-semibold capitalize" style={{ color: 'var(--color-text)' }}>
          {node.type} Node
        </h3>
        <button
          onClick={() => setSelectedNodeId(null)}
          className="rounded-lg px-2.5 py-1 text-xs font-medium transition-colors duration-150"
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          style={{ color: 'var(--color-text-muted)' }}
        >
          Close
        </button>
      </div>

      <div className="p-5">
        {node.type === 'agent' && <AgentConfigForm nodeId={node.id} data={node.data} />}

        {node.type === 'input' && (
          <InputConfigForm nodeId={node.id} data={node.data} />
        )}

        {node.type === 'output' && (
          <OutputConfigForm nodeId={node.id} data={node.data} />
        )}

        {node.type === 'tool' && (
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Tool nodes are coming soon.
          </p>
        )}
      </div>
    </div>
  )
}

function InputConfigForm({ nodeId, data }: { nodeId: string; data: any }) {
  const { updateNodeData } = useBuilderStore()

  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
        Label
      </span>
      <input
        type="text"
        value={data.label ?? ''}
        onChange={(e) => updateNodeData(nodeId, { label: e.target.value })}
        className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-150 focus:ring-2"
        style={{
          backgroundColor: 'var(--color-surface-2)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
        }}
      />
    </label>
  )
}

function OutputConfigForm({ nodeId, data }: { nodeId: string; data: any }) {
  const { updateNodeData } = useBuilderStore()

  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
        Output Format
      </span>
      <select
        value={data.format ?? 'markdown'}
        onChange={(e) => updateNodeData(nodeId, { format: e.target.value })}
        className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-150 focus:ring-2"
        style={{
          backgroundColor: 'var(--color-surface-2)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
        }}
      >
        <option value="markdown">Markdown</option>
        <option value="json">JSON</option>
        <option value="text">Plain Text</option>
      </select>
    </label>
  )
}
