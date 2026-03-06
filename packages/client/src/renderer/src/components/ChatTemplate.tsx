import { useExecute } from '../hooks/useExecute'
import { MessageList } from './MessageList'
import { MessageInput } from './MessageInput'
import type { ModeSummary } from '../hooks/useModes'

interface ChatTemplateProps {
  mode: ModeSummary
}

export function ChatTemplate({ mode }: ChatTemplateProps) {
  const { messages, isStreaming, execute, clearMessages } = useExecute()

  function handleSend(input: string) {
    execute(mode.id, input)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div
        className="drag-region flex flex-shrink-0 items-center justify-between border-b px-6"
        style={{
          borderColor: 'var(--color-border)',
          height: '52px',
          paddingTop: '10px',
        }}
      >
        <div className="no-drag">
          <h2 className="text-sm font-semibold">{mode.name}</h2>
          {mode.description && (
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {mode.description}
            </p>
          )}
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearMessages}
            className="no-drag rounded px-2 py-1 text-xs transition-colors hover:bg-white/10"
            style={{ color: 'var(--color-text-muted)' }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <MessageList messages={messages} isStreaming={isStreaming} />

      {/* Input */}
      <MessageInput onSend={handleSend} disabled={isStreaming} />
    </div>
  )
}
