import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('wingyAPI', {
  getModesDir: () => ipcRenderer.invoke('get-modes-dir'),
})
