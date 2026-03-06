import fs from 'fs/promises'
import path from 'path'
import chokidar from 'chokidar'
import { ModeManifestSchema, type ModeManifest } from '@wingy/shared'
import { config } from '../config'

export class ModeRegistry {
  private modes = new Map<string, ModeManifest>()
  private watcher: chokidar.FSWatcher | null = null

  async init(): Promise<void> {
    // Ensure modes directory exists
    await fs.mkdir(config.MODES_DIR, { recursive: true })

    // Load existing mode files
    const files = await fs.readdir(config.MODES_DIR)
    for (const file of files) {
      if (file.endsWith('.json')) {
        await this.loadFile(path.join(config.MODES_DIR, file))
      }
    }

    // Watch for changes
    this.watcher = chokidar.watch(config.MODES_DIR, {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 300 },
    })

    this.watcher.on('add', (filePath) => this.loadFile(filePath))
    this.watcher.on('change', (filePath) => this.loadFile(filePath))
    this.watcher.on('unlink', (filePath) => this.unloadFile(filePath))

    console.log(
      `Mode registry initialized with ${this.modes.size} mode(s) from ${config.MODES_DIR}`,
    )
  }

  getMode(id: string): ModeManifest | undefined {
    return this.modes.get(id)
  }

  getAllModes(): ModeManifest[] {
    return Array.from(this.modes.values())
  }

  private async loadFile(filePath: string): Promise<void> {
    if (!filePath.endsWith('.json')) return

    try {
      const content = await fs.readFile(filePath, 'utf-8')
      const json = JSON.parse(content)
      const manifest = ModeManifestSchema.parse(json)
      this.modes.set(manifest.id, manifest)
      console.log(`Loaded mode: ${manifest.name} (${manifest.id})`)
    } catch (err) {
      console.error(`Failed to load mode from ${filePath}:`, err)
    }
  }

  private unloadFile(filePath: string): void {
    const fileName = path.basename(filePath, '.json')
    // Try to find and remove the mode by checking all modes
    for (const [id, mode] of this.modes) {
      if (id === fileName || mode.id === fileName) {
        this.modes.delete(id)
        console.log(`Unloaded mode: ${id}`)
        return
      }
    }
  }

  async destroy(): Promise<void> {
    await this.watcher?.close()
  }
}
