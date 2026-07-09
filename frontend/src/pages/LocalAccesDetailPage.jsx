import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router'
import { Loader2, ShieldAlert, KeyRound, ArrowLeft, CheckCircle2, MailCheck, DoorOpen } from 'lucide-react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useLocaux } from '@/hooks/useLocaux'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import api from '@/lib/axios'

const API_BASE_URL = api.defaults.baseURL.replace(/\/api\/?$/, '')

function resoudreUrlImage(url) {
  if (!url) return null
  if (url.startsWith('http')) return url
  return `${API_BASE_URL}${url}`
}

const SCHEMAS_PAR_TYPE = {
  Bureau: '/schemas/bureau.png',
  Laboratoire: '/schemas/laboratoire.png',
  SalleInformatique: '/schemas/salle-informatique.png',
  SalleServeurs: '/schemas/salle-serveurs.png',
  CentreDeDonnees: '/schemas/centre-de-donnees.png',
}

function getSchemaLocal(type) {
  return SCHEMAS_PAR_TYPE[type] || '/Toki.png'
}

export default function LocalAccesDetailPage() {
  const { id }      = useParams()
  const navigate    = useNavigate()
  const { getMesLocaux, validerBadge, validerOtp, confirmerSortie } = useLocaux()

  const [local,        setLocal]        = useState(null)
  const [loadingLocal, setLoadingLocal] = useState(true)
  const [erreurLocal,  setErreurLocal]  = useState(null)

  const [numeroBadge, setNumeroBadge] = useState('')
  const [contenu,     setContenu]     = useState(null)
  const [erreur,      setErreur]      = useState(null)
  const [validating,  setValidating]  = useState(false)

  // Nouvel état pour l'étape OTP
  const [otpRequis, setOtpRequis]   = useState(false)
  const [otpMessage, setOtpMessage] = useState('')
  const [codeOtp, setCodeOtp]       = useState('')
  const [erreurOtp, setErreurOtp]   = useState(null)
  const [validatingOtp, setValidatingOtp] = useState(false)

  const [confirmSortie, setConfirmSortie] = useState(false)
  const [sortingOut, setSortingOut]       = useState(false)
  const [erreurSortie, setErreurSortie]   = useState(null)

  useEffect(() => {
    if (!id || id === 'undefined') {
      setErreurLocal('Identifiant de local manquant.')
      setLoadingLocal(false)
      return
    }
    getMesLocaux()
      .then((liste) => {
        const trouve = liste.find((l) => String(l.id) === String(id))
        if (trouve) setLocal(trouve)
        else setErreurLocal('Vous n\'êtes pas autorisé à accéder à ce local.')
      })
      .catch(() => setErreurLocal('Impossible de charger les informations du local.'))
      .finally(() => setLoadingLocal(false))
  }, [id])

  const handleValider = async () => {
    if (!numeroBadge.trim()) {
      setErreur('Veuillez saisir votre numéro de badge.')
      return
    }
    setErreur(null)
    setValidating(true)
    try {
      const resultat = await validerBadge(id, { numeroBadge: numeroBadge.trim() })
      if (resultat.otpRequis) {
        // Étape intermédiaire : on affiche le formulaire OTP
        setOtpRequis(true)
        setOtpMessage(resultat.message)
      } else {
        setContenu(resultat)
      }
    } catch (err) {
      setErreur(err.response?.data?.message || 'Accès refusé.')
    } finally {
      setValidating(false)
    }
  }

  const handleValiderOtp = async () => {
    if (!codeOtp.trim()) {
      setErreurOtp('Veuillez saisir le code reçu par email.')
      return
    }
    setErreurOtp(null)
    setValidatingOtp(true)
    try {
      const resultat = await validerOtp(id, codeOtp.trim())
      setContenu(resultat)
      setOtpRequis(false)
    } catch (err) {
      setErreurOtp(err.response?.data?.message || 'Code invalide.')
    } finally {
      setValidatingOtp(false)
    }
  }

  const handleConfirmerSortie = async () => {
    setErreurSortie(null)
    setSortingOut(true)
    try {
      await confirmerSortie(id, { numeroBadge: numeroBadge.trim() })
      setConfirmSortie(false)
      setContenu(null)
      setNumeroBadge('')
      navigate('/locaux')
    } catch (err) {
      setErreurSortie(err.response?.data?.message || 'Impossible d\'enregistrer la sortie.')
    } finally {
      setSortingOut(false)
    }
  }

  // ── Chargement ──
  if (loadingLocal) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-blue-400" />
      </div>
    )
  }

  // ── Erreur d'accès ──
  if (erreurLocal) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] gap-3 text-center">
        <ShieldAlert className="w-8 h-8 text-red-500" />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{erreurLocal}</p>
        <Button variant="outline" size="sm" onClick={() => navigate('/locaux')}>
          <ArrowLeft className="w-4 h-4 mr-1.5" />Retour
        </Button>
      </div>
    )
  }

  // ── Contenu débloqué après validation complète ──
  if (contenu) {
  return (
    <div className="p-6 flex flex-col items-center min-h-[70vh]">
      <div className="w-full max-w-2xl space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">

        {/* En-tête de statut */}
        <div className="flex flex-col items-center text-center gap-3 py-4">
          <div className="relative w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Accès accordé
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              <span className="font-medium text-zinc-700 dark:text-zinc-300">{local?.nom}</span>
              <span className="mx-1.5 text-zinc-300 dark:text-zinc-600">·</span>
              {new Date(contenu.accesAccordeA).toLocaleString('fr-FR', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>

        {/* Carte photo/schéma */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
          <div className="flex items-center justify-center bg-zinc-50 dark:bg-zinc-950/40 p-4">
            <img
              src={resoudreUrlImage(contenu.schemaUrl) || getSchemaLocal(local?.type)}
              alt={`Photo de ${local?.nom}`}
              className="max-h-[420px] w-auto max-w-full rounded-lg object-contain shadow-md"
            />
          </div>
          <div className="px-5 py-3 text-center border-t border-zinc-100 dark:border-zinc-800">
            <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
              Photo de cette salle
            </p>
          </div>
        </div>

        {/* Action de sortie — dans le flux, pas flottante en dehors du conteneur */}
        <Button
          variant="outline"
          className="w-full h-11 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/40 transition-colors"
          onClick={() => setConfirmSortie(true)}
        >
          <DoorOpen className="w-4 h-4 mr-2" aria-hidden="true" />
          Sortir de cette salle
        </Button>
      </div>

      <AlertDialog open={confirmSortie} onOpenChange={setConfirmSortie}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sortir de {local?.nom} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette sortie sera enregistrée dans le journal des accès.
              {erreurSortie && (
                <span className="flex items-center gap-1.5 text-red-500 mt-3 text-sm font-medium">
                  {erreurSortie}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={sortingOut}>Rester</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmerSortie} disabled={sortingOut}>
              {sortingOut && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Oui, sortir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

  // ── Étape OTP (niveau de sécurité ≥ seuil) ──
  if (otpRequis) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
        <div className="w-full max-w-sm space-y-5">
          <button
            onClick={() => { setOtpRequis(false); setCodeOtp(''); setErreurOtp(null) }}
            className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />Retour
          </button>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 text-center shadow-sm">
            <div className="w-12 h-12 mx-auto rounded-xl bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center">
              <MailCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>

            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">Vérification en deux étapes</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{otpMessage}</p>
            </div>

            {erreurOtp && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-sm text-left">
                <ShieldAlert className="w-4 h-4 shrink-0" />{erreurOtp}
              </div>
            )}

            <div className="space-y-1.5 text-left">
              <Label>Code reçu par email</Label>
              <Input
                value={codeOtp}
                onChange={(e) => setCodeOtp(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleValiderOtp()}
                placeholder="123456"
                maxLength={6}
                autoFocus
                className="text-center text-lg tracking-widest"
              />
            </div>

            <Button
              onClick={handleValiderOtp}
              disabled={validatingOtp || !codeOtp.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {validatingOtp && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Vérifier le code
            </Button>

            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-xs text-left">
              <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
              Le code expire dans 5 minutes
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Formulaire de saisie du badge (inchangé) ──
  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-sm space-y-5">
        <button
          onClick={() => navigate('/locaux')}
          className="flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />Retour aux locaux
        </button>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center">
            <KeyRound className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>

          <div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{local?.nom}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {local?.batiment} · Niveau {local?.niveauSecurite}
            </p>
          </div>

          {erreur && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-sm text-left">
              <ShieldAlert className="w-4 h-4 shrink-0" />{erreur}
            </div>
          )}

          <div className="space-y-1.5 text-left">
            <Label>Numéro de badge</Label>
            <Input
              value={numeroBadge}
              onChange={(e) => setNumeroBadge(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleValider()}
              placeholder="Ex: RFID-0042"
              autoFocus
            />
          </div>

          <Button
            onClick={handleValider}
            disabled={validating || !numeroBadge.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            {validating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Valider le badge
          </Button>

          {local?.niveauSecurite >= 3 && (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-xs text-left">
              <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
              Zone à haute sécurité — authentification à deux facteurs requise
            </div>
          )}
        </div>
      </div>
    </div>
  )
}