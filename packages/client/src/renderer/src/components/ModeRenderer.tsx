import type { ModeSummary } from '../hooks/useModes'
import { ChatTemplate } from './ChatTemplate'

interface ModeRendererProps {
  mode: ModeSummary
}

export function ModeRenderer({ mode }: ModeRendererProps) {
  // MVP: all modes use the chat template
  // Canvas and split templates will be added post-MVP
  switch (mode.uiTemplate) {
    case 'chat':
    case 'canvas':
    case 'split':
    default:
      return <ChatTemplate mode={mode} />
  }
}
