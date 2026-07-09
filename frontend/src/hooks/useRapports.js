import { useState, useEffect, useCallback } from 'react'
import axios from '@/lib/axios'

const PERIODE_JOURS = { '7 jours': 7, '30 jours': 30, 'Trimestre': 90 }

export function useRapports(periodeLabel) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const nbJours = PERIODE_JOURS[periodeLabel] ?? 30

  const fetchResume = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get('/rapports/resume', { params: { periode: nbJours } })
      setData(res.data)
    } catch (err) {
      setError("Impossible de charger les rapports.")
    } finally {
      setLoading(false)
    }
  }, [nbJours])

  useEffect(() => {
    fetchResume()
  }, [fetchResume])

  const exporter = useCallback(async () => {
    const res = await axios.get('/rapports/export', {
      params: { periode: nbJours },
      responseType: 'blob',
    })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `rapport_acces_${nbJours}j.csv`)
    document.body.appendChild(link)
    link.click()
    link.remove()
  }, [nbJours])

  return { data, loading, error, exporter }
}