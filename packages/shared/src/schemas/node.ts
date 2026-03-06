import { z } from 'zod'

export const InputNodeDataSchema = z.object({
  label: z.string().optional(),
})

export const AgentNodeDataSchema = z.object({
  systemPrompt: z.string(),
  model: z.string(), // e.g., "openai/gpt-4o", "anthropic/claude-3-5-sonnet"
  temperature: z.number().min(0).max(2).optional().default(0.7),
  maxTokens: z.number().positive().optional(),
})

export const ToolNodeDataSchema = z.object({
  toolId: z.string(),
  config: z.record(z.unknown()).optional(),
})

export const OutputNodeDataSchema = z.object({
  format: z.enum(['markdown', 'json', 'text']).optional().default('markdown'),
})

const PositionSchema = z
  .object({
    x: z.number(),
    y: z.number(),
  })
  .optional()

const InputNodeSchema = z.object({
  id: z.string(),
  type: z.literal('input'),
  data: InputNodeDataSchema,
  position: PositionSchema,
})

const AgentNodeSchema = z.object({
  id: z.string(),
  type: z.literal('agent'),
  data: AgentNodeDataSchema,
  position: PositionSchema,
})

const ToolNodeSchema = z.object({
  id: z.string(),
  type: z.literal('tool'),
  data: ToolNodeDataSchema,
  position: PositionSchema,
})

const OutputNodeSchema = z.object({
  id: z.string(),
  type: z.literal('output'),
  data: OutputNodeDataSchema,
  position: PositionSchema,
})

export const NodeSchema = z.discriminatedUnion('type', [
  InputNodeSchema,
  AgentNodeSchema,
  ToolNodeSchema,
  OutputNodeSchema,
])

export type NodeType = z.infer<typeof NodeSchema>
export type InputNodeData = z.infer<typeof InputNodeDataSchema>
export type AgentNodeData = z.infer<typeof AgentNodeDataSchema>
export type ToolNodeData = z.infer<typeof ToolNodeDataSchema>
export type OutputNodeData = z.infer<typeof OutputNodeDataSchema>
