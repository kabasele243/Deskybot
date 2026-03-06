export interface ExecuteRequest {
  modeId: string
  input: string
  conversationId?: string
}

export interface ExecuteStreamEvent {
  type:
    | 'step-start'
    | 'step-chunk'
    | 'step-complete'
    | 'workflow-complete'
    | 'error'
  stepId?: string
  data: string
  timestamp: number
}
