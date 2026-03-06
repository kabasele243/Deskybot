import { Handle, Position, type NodeProps } from '@xyflow/react'

export function ToolNode({ data }: NodeProps) {
  return (
    <div
      className="flex rounded-xl shadow-sm opacity-50"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        minWidth: 160,
        overflow: 'hidden',
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-[var(--color-node-tool)]" />

      <div
        className="w-1 flex-shrink-0"
        style={{ backgroundColor: 'var(--color-node-tool)' }}
      />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--color-node-tool)' }}
          />
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-node-tool)' }}
          >
            Tool
          </span>
        </div>
        <p className="mt-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
          Coming Soon
        </p>
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-[var(--color-node-tool)]" />
    </div>
  )
}
