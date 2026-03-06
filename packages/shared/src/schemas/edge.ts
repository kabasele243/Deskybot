import { z } from 'zod'

export const EdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  sourceHandle: z.string().optional(),
  targetHandle: z.string().optional(),
})

export type EdgeType = z.infer<typeof EdgeSchema>
