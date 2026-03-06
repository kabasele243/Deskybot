import { useBuilderStore } from '../../store/builder-store'

const inputStyle = {
  backgroundColor: 'var(--color-surface-2)',
  color: 'var(--color-text)',
  border: '1px solid var(--color-border)',
}

export function ModeSettingsPanel() {
  const { modeName, modeId, uiTemplate, setModeMeta } = useBuilderStore()

  return (
    <div className="flex items-center gap-3">
      <label className="flex items-center gap-1.5">
        <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
          Name
        </span>
        <input
          type="text"
          value={modeName}
          onChange={(e) => setModeMeta({ modeName: e.target.value })}
          className="rounded-md px-2.5 py-1 text-sm outline-none transition-colors duration-150"
          style={inputStyle}
        />
      </label>

      <label className="flex items-center gap-1.5">
        <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
          ID
        </span>
        <input
          type="text"
          value={modeId}
          onChange={(e) => setModeMeta({ modeId: e.target.value })}
          className="rounded-md px-2.5 py-1 text-sm outline-none transition-colors duration-150"
          style={inputStyle}
        />
      </label>

      <label className="flex items-center gap-1.5">
        <span className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
          UI
        </span>
        <select
          value={uiTemplate}
          onChange={(e) =>
            setModeMeta({ uiTemplate: e.target.value as any })
          }
          className="rounded-md px-2.5 py-1 text-sm outline-none transition-colors duration-150"
          style={inputStyle}
        >
          <option value="chat">Chat</option>
          <option value="canvas">Canvas</option>
          <option value="split">Split</option>
        </select>
      </label>
    </div>
  )
}
