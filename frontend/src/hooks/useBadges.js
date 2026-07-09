import { useState, useEffect, useCallback } from 'react'
import api from '@/lib/axios'

export function useBadges() {
  const [badges, setBadges]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/badges')
      setBadges(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const creer = async (dto) => {
    const { data } = await api.post('/badges', dto)
    setBadges((prev) => [...prev, data])
    return data
  }

  const modifier = async (id, dto) => {
    await api.put(`/badges/${id}`, dto)
    await fetchAll()
  }

  const revoquer = async (id) => {
    await api.patch(`/badges/${id}/revoquer`)
    setBadges((prev) => prev.map((b) => b.id === id ? { ...b, statut: 'Révoqué', actif: false } : b))
  }

  const assigner = async (id, utilisateurId) => {
    await api.patch(`/badges/${id}/assigner`, { utilisateurId })
    await fetchAll()
  }

  const desassigner = async (id) => {
    await api.patch(`/badges/${id}/desassigner`)
    await fetchAll()
  }

  return {
    badges, loading, error,
    creer, modifier, revoquer, assigner, desassigner,
    refresh: fetchAll,
  }
}