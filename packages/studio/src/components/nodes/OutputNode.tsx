import { Handle, Position, type NodeProps } from '@xyflow/react'

export function OutputNode({ data }: NodeProps) {
  return (
    <div
      className="flex rounded-xl shadow-sm transition-transform duration-150 hover:shadow-md hover:scale-[1.02]"
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        minWidth: 160,
        overflow: 'hidden',
      }}
    >
      <Handle type="target" position={Position.Top} className="!bg-[var(--color-node-output)]" />

      <div
        className="w-1 flex-shrink-0"
        style={{ backgroundColor: 'var(--color-node-output)' }}
      />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: 'var(--color-node-output)' }}
          />
          <span
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--color-node-output)' }}
          >
            Output
          </span>
        </div>
        <p className="mt-1.5 text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {(data as any).format || 'markdown'}
        </p>
      </div>
    </div>
  )
}
