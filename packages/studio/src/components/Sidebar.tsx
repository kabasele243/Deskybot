import type { DragEvent } from 'react'

const NODE_GROUPS = [
  {
    label: 'Core',
    items: [
      { type: 'input', label: 'Input', icon: '↓', color: 'var(--color-node-input)', disabled: false },
      { type: 'output', label: 'Output', icon: '↑', color: 'var(--color-node-output)', disabled: false },
    ],
  },
  {
    label: 'AI',
    items: [
      { type: 'agent', label: 'Agent', icon: '◆', color: 'var(--color-node-agent)', disabled: false },
    ],
  },
  {
    label: 'Utilities',
    items: [
      { type: 'tool', label: 'Tool', icon: '⚙', color: 'var(--color-node-tool)', disabled: true },
    ],
  },
]

export function Sidebar() {
  function onDragStart(event: DragEvent, nodeType: string) {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <aside
      className="flex h-full w-56 flex-shrink-0 flex-col"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-2.5 px-4 py-3"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <div
          className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold"
          style={{ backgroundColor: 'var(--color-accent)', color: 'var(--color-accent-text)' }}
        >
          W
        </div>
        <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
          Studio
        </span>
      </div>

      {/* Toolbox */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <p className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
          Toolbox
        </p>

        {NODE_GROUPS.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="mb-1.5 px-1 text-[10px] font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
              {group.label}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {group.items.map(({ type, label, icon, color, disabled }) => (
                <div
                  key={type}
                  draggable={!disabled}
                  onDragStart={(e) => onDragStart(e, type)}
                  className={`flex flex-col items-center gap-1.5 rounded-lg px-2 py-2.5 text-center transition-colors duration-150 ${
                    disabled
                      ? 'cursor-not-allowed opacity-35'
                      : 'cursor-grab active:cursor-grabbing hover:bg-[var(--color-surface-hover)]'
                  }`}
                  style={{ border: '1px solid transparent' }}
                  onMouseEnter={(e) => {
                    if (!disabled) e.currentTarget.style.borderColor = 'var(--color-border)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'transparent'
                  }}
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-base"
                    style={{ backgroundColor: 'var(--color-surface-2)', color }}
                  >
                    {icon}
                  </div>
                  <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                    {label}
                    {disabled && (
                      <span className="ml-0.5 text-[9px] opacity-60">(soon)</span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom section */}
      <div
        className="px-3 py-3"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <p className="text-center text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
          Drag nodes to canvas
        </p>
      </div>
    </aside>
  )
}
