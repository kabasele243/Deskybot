import { ModeManifestSchema, type ModeManifest } from '@wingy/shared'

export async function importManifestFromFile(): Promise<ModeManifest | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'

    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) {
        resolve(null)
        return
      }

      try {
        const text = await file.text()
        const json = JSON.parse(text)
        const manifest = ModeManifestSchema.parse(json)
        resolve(manifest)
      } catch (err) {
        alert(`Invalid manifest file: ${err instanceof Error ? err.message : 'Parse error'}`)
        resolve(null)
      }
    }

    input.oncancel = () => resolve(null)
    input.click()
  })
}
