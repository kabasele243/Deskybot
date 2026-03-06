import { Handle, Position, type NodeProps } from '@xyflow/react'

export function AgentNode({ data }: NodeProps) {
  const agentData = data as any

  return (
    <div
      className="flex rounded-xl shadow-sm transition-transform duration-150 hover:shadow-md hover:scale-[1.02]"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        minWidth: 190,
        overflow: 'hidden',
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-[var(--color-node-agent)]" />

      <div
        className="w-1 flex-shrink-0"
        style={{ backgroundColor: 'var(--color-node-agent)' }}
      />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--color-node-agent)' }}
          />
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-node-agent)' }}
          >
            Agent
          </span>
        </div>

        <p className="mt-1.5 text-sm truncate" style={{ color: 'var(--color-text)', maxWidth: 200 }}>
          {agentData.systemPrompt
            ? agentData.systemPrompt.slice(0, 40) + (agentData.systemPrompt.length > 40 ? '...' : '')
            : 'Click to configure'}
        </p>

        {agentData.model && (
          <span
            className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: 'var(--color-surface-hover)',
              color: 'var(--color-text-muted)',
            }}
          >
            {agentData.model}
          </span>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-[var(--color-node-agent)]" />
    </div>
  )
}
