import { Router } from 'express'
import type { ModeRegistry } from '../registry/mode-registry'
import type { ToolRegistry } from '../registry/tool-registry'
import { GraphCompiler } from '../compiler/graph-compiler'

export function executeRouter(registry: ModeRegistry, toolRegistry: ToolRegistry) {
  const router = Router()
  const compiler = new GraphCompiler(toolRegistry)

  router.post('/execute', async (req, res) => {
    const { modeId, input } = req.body

    if (!modeId || !input) {
      res.status(400).json({ error: 'modeId and input are required' })
      return
    }

    const manifest = registry.getMode(modeId)
    if (!manifest) {
      res.status(404).json({ error: `Mode "${modeId}" not found` })
      return
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders()

    try {
      const execute = compiler.compile(manifest)

      for await (const event of execute(input)) {
        res.write(`data: ${JSON.stringify(event)}\n\n`)
      }

      res.end()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      res.write(
        `data: ${JSON.stringify({ type: 'error', data: message, timestamp: Date.now() })}\n\n`,
      )
      res.end()
    }
  })

  return router
}
