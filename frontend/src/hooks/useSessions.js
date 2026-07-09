import { useState, useEffect, useCallback } from 'react'
import api from '@/lib/axios'

export function useSessions() {
  const [journal, setJournal] = useState({ items: [], total: 0, page: 1, taille: 25 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [filtres, setFiltres] = useState({
    utilisateurId: '', dateDebut: '', dateFin: '', page: 1,
  })

  const fetchJournal = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = Object.fromEntries(
        Object.entries(filtres).filter(([, v]) => v !== '' && v != null)
      )
      const { data } = await api.get('/auth/sessions', { params })
      setJournal(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des sessions.')
    } finally {
      setLoading(false)
    }
  }, [filtres])

  useEffect(() => { fetchJournal() }, [fetchJournal])

  const setFiltre = (patch) => setFiltres((f) => ({ ...f, ...patch, page: patch.page ?? 1 }))

  return { journal, loading, error, filtres, setFiltre, refresh: fetchJournal }
}