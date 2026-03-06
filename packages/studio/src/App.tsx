import { useState } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { Canvas } from './components/Canvas'
import { Sidebar } from './components/Sidebar'
import { NodeConfigPanel } from './components/panels/NodeConfigPanel'
import { ModeSettingsPanel } from './components/panels/ModeSettingsPanel'
import { useBuilderStore } from './store/builder-store'
import { exportManifest, saveManifestToFile } from './utils/export'
import { importManifestFromFile } from './utils/import'
import { validateStudioGraph } from './utils/validate'

export function App() {
  const store = useBuilderStore()
  const [validationErrors, setValidationErrors] = useState<string[]>([])

  async function handleExport() {
    const validation = validateStudioGraph(store.nodes, store.edges)
    if (!validation.valid) {
      setValidationErrors(validation.errors)
      return
    }
    setValidationErrors([])

    try {
      const manifest = exportManifest({
        modeId: store.modeId,
        modeName: store.modeName,
        uiTemplate: store.uiTemplate,
        nodes: store.nodes,
        edges: store.edges,
      })
      await saveManifestToFile(manifest)
    } catch (err) {
      alert(`Export failed: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  async function handleImport() {
    const manifest = await importManifestFromFile()
    if (manifest) {
      store.loadFromManifest(manifest)
      setValidationErrors([])
    }
  }

  return (
    <ReactFlowProvider>
      <div className="flex h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
        {/* Left sidebar — toolbox */}
        <Sidebar />

        {/* Main content area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top bar */}
          <header
            className="flex flex-shrink-0 items-center justify-between px-5 py-2.5"
            style={{
              backgroundColor: 'var(--color-surface)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <ModeSettingsPanel />

            <div className="flex items-center gap-2">
              <button
                onClick={handleImport}
                className="rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150"
                style={{
                  color: 'var(--color-text-muted)',
                  border: '1px solid var(--color-border)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--color-text-muted)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
              >
                Import
              </button>
              <button
                onClick={handleExport}
                className="rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-opacity duration-150 hover:opacity-90"
                style={{
                  backgroundColor: 'var(--color-accent)',
                  color: 'var(--color-accent-text)',
                }}
              >
                Export
              </button>
            </div>
          </header>

          {/* Validation errors */}
          {validationErrors.length > 0 && (
            <div
              className="flex flex-shrink-0 items-start gap-2 px-5 py-2.5"
              style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderBottom: '1px solid rgba(239, 68, 68, 0.2)' }}
            >
              <ul className="flex flex-col gap-0.5">
                {validationErrors.map((err, i) => (
                  <li key={i} className="text-xs" style={{ color: '#F87171' }}>
                    {err}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Canvas + config panel */}
          <div className="flex flex-1 overflow-hidden">
            <div className="flex-1">
              <Canvas />
            </div>
            <NodeConfigPanel />
          </div>
        </div>
      </div>
    </ReactFlowProvider>
  )
}
