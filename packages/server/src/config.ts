import { z } from 'zod'
import path from 'path'
import os from 'os'

const ConfigSchema = z.object({
  PORT: z.coerce.number().default(4111),
  MODES_DIR: z
    .string()
    .default('~/.wingy/modes')
    .transform((dir) =>
      dir.startsWith('~') ? path.join(os.homedir(), dir.slice(1)) : dir,
    ),
})

export const config = ConfigSchema.parse({
  PORT: process.env.PORT,
  MODES_DIR: process.env.MODES_DIR,
})
