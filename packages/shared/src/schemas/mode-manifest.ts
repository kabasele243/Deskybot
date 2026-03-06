import { z } from 'zod'
import { NodeSchema } from './node'
import { EdgeSchema } from './edge'

export const ModeManifestSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  uiTemplate: z.enum(['chat', 'canvas', 'split']).default('chat'),
  icon: z.string().optional(),
  graph: z.object({
    nodes: z.array(NodeSchema),
    edges: z.array(EdgeSchema),
  }),
  version: z.string().optional().default('1.0.0'),
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
})

export type ModeManifest = z.infer<typeof ModeManifestSchema>
