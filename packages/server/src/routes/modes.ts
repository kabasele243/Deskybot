import { Router } from 'express'
import type { ModeRegistry } from '../registry/mode-registry'

export function modesRouter(registry: ModeRegistry) {
  const router = Router()

  router.get('/modes', (_req, res) => {
    const modes = registry.getAllModes()
    // Return a summary (without full graph data) for the sidebar
    const summaries = modes.map(({ id, name, description, uiTemplate, icon }) => ({
      id,
      name,
      description,
      uiTemplate,
      icon,
    }))
    res.json(summaries)
  })

  router.get('/modes/:id', (req, res) => {
    const mode = registry.getMode(req.params.id)
    if (!mode) {
      res.status(404).json({ error: 'Mode not found' })
      return
    }
    res.json(mode)
  })

  return router
}
