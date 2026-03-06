import { ModeManifestSchema, type ModeManifest } from '@wingy/shared'
import type { Node, Edge } from '@xyflow/react'

interface ExportInput {
  modeId: string
  modeName: string
  uiTemplate: 'chat' | 'canvas' | 'split'
  nodes: Node[]
  edges: Edge[]
}

export function exportManifest(input: ExportInput): ModeManifest {
  const manifest = {
    id: input.modeId,
    name: input.modeName,
    uiTemplate: input.uiTemplate,
    graph: {
      nodes: input.nodes.map((n) => ({
        id: n.id,
        type: n.type as 'input' | 'agent' | 'tool' | 'output',
        data: n.data,
        position: { x: n.position.x, y: n.position.y },
      })),
      edges: input.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
      })),
    },
    version: '1.0.0',
    createdAt: new Date().toISOString(),
  }

  // Validate against shared schema
  return ModeManifestSchema.parse(manifest)
}

export async function saveManifestToFile(manifest: ModeManifest): Promise<void> {
  const json = JSON.stringify(manifest, null, 2)

  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `${manifest.id}.json`,
        types: [
          {
            description: 'JSON',
            accept: { 'application/json': ['.json'] },
          },
        ],
      })
      const writable = await handle.createWritable()
      await writable.write(json)
      await writable.close()
      return
    } catch (err: any) {
      // User cancelled the picker
      if (err.name === 'AbortError') return
      // Fall through to download fallback
    }
  }

  // Fallback: download as file
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${manifest.id}.json`
  a.click()
  URL.revokeObjectURL(url)
}
