import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useLocaux } from '@/hooks/useLocaux'

export default function LocalAccesListePage() {
  const { getMesLocaux } = useLocaux()
  const navigate = useNavigate()

  // État géré ici, car useLocaux() ne stocke pas mesLocaux/loading en interne
  const [mesLocaux, setMesLocaux] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  useEffect(() => {
    getMesLocaux()
      .then(setMesLocaux)
      .catch(() => setError('Impossible de charger vos locaux.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <p className="p-6 text-sm text-zinc-500">Chargement...</p>
  }

  if (error) {
    return <p className="p-6 text-sm text-red-600">{error}</p>
  }

  return (
    <div className="p-6 space-y-3">
      <h1 className="text-xl font-semibold">Mes locaux</h1>
      {mesLocaux.length === 0 ? (
        <p className="text-sm text-zinc-500">Aucun local ne vous est encore autorisé.</p>
      ) : (
        mesLocaux.map((local) => (
          <button
            key={local.id}
            onClick={() => navigate(`/locaux/${local.id}/acces`)}
            className="w-full text-left p-4 rounded-xl border hover:border-blue-300 transition-all"
          >
            <p className="font-medium">{local.nom}</p>
            <p className="text-xs text-zinc-500">{local.batiment} · Niveau {local.niveauSecurite}</p>
          </button>
        ))
      )}
    </div>
  )
}