import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

export default function QrLoginPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { loginWithQr } = useAuth()
  const [statut, setStatut] = useState('loading')
  const [message, setMessage] = useState('')
  const dejaTente = useRef(false)

  useEffect(() => {
    if (dejaTente.current) return
    dejaTente.current = true

    const token = searchParams.get('token')

    if (!token) {
      setStatut('error')
      setMessage('Lien invalide : token manquant.')
      return
    }

    loginWithQr(token)
      .then(() => {
        setStatut('success')
        setTimeout(() => navigate('/dashboard', { replace: true }), 1200)
      })
      .catch((err) => {
        setStatut('error')
        setMessage(err.response?.data?.message || 'QR code invalide ou expiré.')
      })
  }, [searchParams, loginWithQr, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-4">
        {statut === 'loading' && (
          <>
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Connexion en cours...</p>
          </>
        )}
        {statut === 'success' && (
          <>
            <CheckCircle2 className="w-8 h-8 mx-auto text-green-600" />
            <p className="text-sm font-medium">Connexion réussie, redirection...</p>
          </>
        )}
        {statut === 'error' && (
          <>
            <XCircle className="w-8 h-8 mx-auto text-destructive" />
            <p className="text-sm text-destructive">{message}</p>
            <button
              onClick={() => navigate('/login')}
              className="text-sm underline text-muted-foreground"
            >
              Retour à la connexion classique
            </button>
          </>
        )}
      </div>
    </div>
  )
}