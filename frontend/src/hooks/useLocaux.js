import { useState, useEffect, useCallback } from 'react'
import api from '@/lib/axios'
import { useAuth } from '@/context/AuthContext'

export function useLocaux() {
  const { user } = useAuth() // confirmé : le rôle vit dans user.role (cf. Sidebar.jsx)
  const peutListerTout = user?.role === 'Admin' || user?.role === 'Agent'

  const [locaux, setLocaux]   = useState([])
  const [loading, setLoading] = useState(peutListerTout) // pas de chargement si on ne fetch pas
  const [error, setError]     = useState(null)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/locaux')
      setLocaux(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement.')
    } finally {
      setLoading(false)
    }
  }, [])

  // MODIFIÉ : on ne fetch /locaux que si le rôle y a droit
  // (évite un 403 inutile pour un Visiteur qui n'utilise que getMesLocaux)
  useEffect(() => {
    if (peutListerTout) fetchAll()
  }, [fetchAll, peutListerTout])

  const getDetail = async (id) => {
    const { data } = await api.get(`/locaux/${id}`)
    return data
  }

  const creer = async (data) => {
    const response = await api.post('/locaux', data)
    setLocaux((prev) => [...prev, response.data])
    return response.data   
  }

  const modifier = async (id, dto) => {
    await api.put(`/locaux/${id}`, dto)
    await fetchAll()
  }

  const supprimer = async (id) => {
    await api.delete(`/locaux/${id}`)
    setLocaux((prev) => prev.filter((l) => l.id !== id))
  }

  const ajouterAutorisation = async (localId, dto) => {
    const { data } = await api.post(`/locaux/${localId}/autorisations`, dto)
    return data
  }

  const supprimerAutorisation = async (autorisationId) => {
    await api.delete(`/locaux/autorisations/${autorisationId}`)
  }

  const getMesLocaux = async () => {
    const { data } = await api.get('/locaux/mes-locaux')
    return data
  }

  const validerBadge = async (localId, dto) => {
    const { data } = await api.post(`/locaux/${localId}/valider-badge`, dto)
    return data // { schemaUrl, description, equipements }
  }

  // Dans useLocaux.js — ajoutez cette fonction
  const getById = async (id) => {
    const { data } = await api.get(`/locaux/${id}/public`)
    return data
  }

  // dans useLocaux.js
  const uploaderPhoto = async (localId, fichier) => {
    const formData = new FormData()
    formData.append('fichier', fichier)
    const response = await api.post(`/locaux/${localId}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data.photoUrl
  }

  const validerOtp = async (localId, code) => {
    const { data } = await api.post(`/locaux/${localId}/valider-otp`, { code })
    return data
  }

  const confirmerSortie = async (localId, data) => {
    const res = await api.post(`/locaux/${localId}/sortie`, data)
    return res.data
  }

  return {
    locaux, loading, error,
    creer, modifier, supprimer, getById, validerBadge, confirmerSortie,
    getDetail, ajouterAutorisation, supprimerAutorisation,
    refresh: fetchAll, getMesLocaux, validerOtp, uploaderPhoto
  }
}