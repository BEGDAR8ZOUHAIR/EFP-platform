import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

/**
 * Loads a collection from the API with an instant local fallback so the UI
 * still works when the backend is offline (static preview mode).
 */
export function useCollection(path, fallback = [], deps = []) {
  const [items, setItems] = useState(fallback)
  const [loading, setLoading] = useState(true)
  const [offline, setOffline] = useState(false)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api(path)
      setItems(data)
      setOffline(false)
    } catch {
      setItems(fallback)
      setOffline(true)
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => { reload() }, [reload, ...deps])

  const create = async (data) => {
    try {
      const item = await api(path, { method: 'POST', body: data })
      setItems((prev) => [item, ...prev])
      return item
    } catch {
      const item = { ...data, id: data.id || `LOCAL-${Date.now()}` }
      setItems((prev) => [item, ...prev])
      return item
    }
  }

  const update = async (id, patch) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
    try {
      await api(`${path}/${id}`, { method: 'PUT', body: patch })
    } catch { /* stay with optimistic local value */ }
  }

  const remove = async (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
    try {
      await api(`${path}/${id}`, { method: 'DELETE' })
    } catch { /* stay with optimistic local value */ }
  }

  return { items, setItems, loading, offline, reload, create, update, remove }
}
