import { useModes, type ModeSummary } from '../hooks/useModes'

interface SidebarProps {
  selectedMode: ModeSummary | null
  onSelectMode: (mode: ModeSummary) => void
}

export function Sidebar({ selectedMode, onSelectMode }: SidebarProps) {
  const { modes, loading, error } = useModes()

  return (
    <aside
      className="flex h-full w-64 flex-shrink-0 flex-col border-r"
      style={{
        backgroundColor: 'var(--color-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      {/* Drag region for macOS title bar */}
      <div className="drag-region h-10 flex-shrink-0" />

      <div className="px-4 pb-3">
        <h1 className="text-lg font-semibold" style={{ color: 'var(--color-accent)' }}>
          Wingy
        </h1>
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          AI Modes
        </p>
      </div>

      <nav className="no-drag flex-1 overflow-y-auto px-2">
        {loading && modes.length === 0 && (
          <p className="px-2 py-4 text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Loading modes...
          </p>
        )}

        {error && modes.length === 0 && (
          <p className="px-2 py-4 text-sm text-red-400">
            Server unavailable. Start the server and modes will appear here.
          </p>
        )}

        {modes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onSelectMode(mode)}
            className="mb-1 w-full rounded-lg px-3 py-2.5 text-left transition-colors"
            style={{
              backgroundColor:
                selectedMode?.id === mode.id
                  ? 'var(--color-surface-hover)'
                  : 'transparent',
            }}
          >
            <span className="block text-sm font-medium">{mode.name}</span>
            {mode.description && (
              <span
                className="block truncate text-xs"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {mode.description}
              </span>
            )}
          </button>
        ))}

        {!loading && !error && modes.length === 0 && (
          <p className="px-2 py-4 text-sm" style={{ color: 'var(--color-text-muted)' }}>
            No modes found. Export a mode from the Studio to get started.
          </p>
        )}
      </nav>
    </aside>
  )
}
