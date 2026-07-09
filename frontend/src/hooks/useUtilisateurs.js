import { useState, useEffect, useCallback } from 'react'
import api from '@/lib/axios'

export function useUtilisateurs() {
  const [utilisateurs, setUtilisateurs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/utilisateurs')
      setUtilisateurs(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const creer = async (dto) => {
    const { data } = await api.post('/utilisateurs', dto)
    setUtilisateurs((prev) => [...prev, data])
    return data
  }

  const modifier = async (id, dto) => {
    await api.put(`/utilisateurs/${id}`, dto)
    setUtilisateurs((prev) => prev.map((u) => (u.id === id ? { ...u, ...dto } : u)))
  }

  const supprimer = async (id) => {
    await api.delete(`/utilisateurs/${id}`)
    setUtilisateurs((prev) => prev.filter((u) => u.id !== id))
  }

  return { utilisateurs, loading, error, creer, modifier, supprimer, refresh: fetchAll }
}