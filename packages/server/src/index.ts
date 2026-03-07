import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { config } from './config'
import { ModeRegistry } from './registry/mode-registry'
import { ToolRegistry } from './registry/tool-registry'
import { healthRouter } from './routes/health'
import { modesRouter } from './routes/modes'
import { executeRouter } from './routes/execute'

async function main() {
  const app = express()
  app.use(cors())
  app.use(express.json())

  // Initialize registries
  const registry = new ModeRegistry()
  await registry.init()

  const toolRegistry = new ToolRegistry()
  // Register built-in tools here:
  // toolRegistry.register('web-search', webSearchHandler)

  // Mount routes
  app.use('/api', healthRouter())
  app.use('/api', modesRouter(registry))
  app.use('/api', executeRouter(registry, toolRegistry))

  app.listen(config.PORT, () => {
    console.log(`Wingy server running on http://localhost:${config.PORT}`)
  })

  // Graceful shutdown
  process.on('SIGINT', async () => {
    await registry.destroy()
    process.exit(0)
  })
}

main().catch(console.error)
