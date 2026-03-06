import { useBuilderStore } from '../../store/builder-store'

const MODELS = [
  'openai/gpt-4o',
  'openai/gpt-4o-mini',
  'openai/gpt-4.1',
  'openai/gpt-4.1-mini',
  'anthropic/claude-sonnet-4-5',
  'anthropic/claude-3-5-sonnet',
  'anthropic/claude-3-5-haiku',
  'google/gemini-2.5-pro',
  'google/gemini-2.5-flash',
]

interface AgentConfigFormProps {
  nodeId: string
  data: any
}

const fieldStyle = {
  backgroundColor: 'var(--color-surface-2)',
  color: 'var(--color-text)',
  border: '1px solid var(--color-border)',
}

export function AgentConfigForm({ nodeId, data }: AgentConfigFormProps) {
  const { updateNodeData } = useBuilderStore()

  return (
    <div className="flex flex-col gap-5">
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
          System Prompt
        </span>
        <textarea
          value={data.systemPrompt ?? ''}
          onChange={(e) => updateNodeData(nodeId, { systemPrompt: e.target.value })}
          placeholder="Describe the agent's role and behavior..."
          rows={6}
          className="w-full resize-y rounded-lg px-3 py-2 text-sm outline-none transition-all duration-150 focus:ring-2"
          style={fieldStyle}
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
          Model
        </span>
        <select
          value={data.model ?? 'openai/gpt-4o'}
          onChange={(e) => updateNodeData(nodeId, { model: e.target.value })}
          className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-150 focus:ring-2"
          style={fieldStyle}
        >
          {MODELS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
          Temperature ({data.temperature ?? 0.7})
        </span>
        <input
          type="range"
          min={0}
          max={2}
          step={0.1}
          value={data.temperature ?? 0.7}
          onChange={(e) =>
            updateNodeData(nodeId, { temperature: parseFloat(e.target.value) })
          }
          className="w-full"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
          Max Tokens (optional)
        </span>
        <input
          type="number"
          value={data.maxTokens ?? ''}
          onChange={(e) =>
            updateNodeData(nodeId, {
              maxTokens: e.target.value ? parseInt(e.target.value, 10) : undefined,
            })
          }
          placeholder="Default"
          className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-150 focus:ring-2"
          style={fieldStyle}
        />
      </label>
    </div>
  )
}
