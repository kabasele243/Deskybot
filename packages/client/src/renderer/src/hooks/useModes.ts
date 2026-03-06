import { useState, useEffect } from 'react'

const SERVER_URL = 'http://localhost:4111'

export interface ModeSummary {
  id: string
  name: string
  description?: string
  uiTemplate: string
  icon?: string
}

export function useModes() {
  const [modes, setModes] = useState<ModeSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function fetchModes() {
    try {
      setLoading(true)
      const res = await fetch(`${SERVER_URL}/api/modes`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setModes(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch modes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchModes()
    // Poll for new modes every 5 seconds
    const interval = setInterval(fetchModes, 5000)
    return () => clearInterval(interval)
  }, [])

  return { modes, loading, error, refetch: fetchModes }
}
