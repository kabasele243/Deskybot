import { useState, type KeyboardEvent } from 'react'

interface MessageInputProps {
  onSend: (message: string) => void
  disabled: boolean
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [value, setValue] = useState('')

  function handleSend() {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div
      className="flex-shrink-0 border-t p-4"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <div
        className="flex items-end gap-2 rounded-xl px-4 py-2"
        style={{ backgroundColor: 'var(--color-surface)' }}
      >
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={disabled}
          rows={1}
          className="flex-1 resize-none bg-transparent py-2 text-sm outline-none"
          style={{ color: 'var(--color-text)', maxHeight: '120px' }}
        />
        <button
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className="rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-40"
          style={{ backgroundColor: 'var(--color-accent)' }}
        >
          Send
        </button>
      </div>
    </div>
  )
}
