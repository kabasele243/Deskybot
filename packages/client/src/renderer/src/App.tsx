import { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { ModeRenderer } from './components/ModeRenderer'
import type { ModeSummary } from './hooks/useModes'

export function App() {
  const [selectedMode, setSelectedMode] = useState<ModeSummary | null>(null)

  return (
    <div className="flex h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
      <Sidebar selectedMode={selectedMode} onSelectMode={setSelectedMode} />

      <main className="flex flex-1 flex-col">
        {selectedMode ? (
          <ModeRenderer key={selectedMode.id} mode={selectedMode} />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <div className="drag-region absolute top-0 right-0 left-64 h-10" />
            <h2
              className="text-2xl font-bold"
              style={{ color: 'var(--color-accent)' }}
            >
              Wingy
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              Select a mode from the sidebar to get started.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
