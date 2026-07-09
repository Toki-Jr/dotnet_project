import { useState, useEffect, useCallback } from 'react'
import api from '@/lib/axios'
import {
  Fingerprint,
  ScanFace,
  Trash2,
  Power,
  Loader2,
  UserRound,
  CheckCircle2,
  XCircle,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Types de biométrie supportés, alignés sur l'enum backend TypeBiometrie
const TYPES_BIOMETRIE = [
  { value: 'Empreinte', label: 'Empreinte digitale', icon: Fingerprint },
  { value: 'Visage', label: 'Reconnaissance faciale', icon: ScanFace },
]

// À remplacer par l'intégration réelle du SDK du capteur (WebUSB, agent local, etc.)
// Doit renvoyer le template déjà généré par le capteur, jamais l'image brute.
async function captureFromSensor(type) {
  throw new Error(
    `Capture ${type} non connectée — brancher le SDK du capteur ici.`
  )
}

export default function BiometrieGestionPage() {
  const [utilisateurs, setUtilisateurs] = useState([])
  const [recherche, setRecherche] = useState('')
  const [utilisateurId, setUtilisateurId] = useState('')
  const [enrolements, setEnrolements] = useState([])
  const [loadingListe, setLoadingListe] = useState(false)
  const [capturingType, setCapturingType] = useState(null)
  const [erreur, setErreur] = useState(null)
  const [succes, setSucces] = useState(null)

  useEffect(() => {
    api.get('/api/utilisateurs').then((res) => setUtilisateurs(res.data)).catch(() => {})
  }, [])

  const chargerEnrolements = useCallback(async (id) => {
    if (!id) return
    setLoadingListe(true)
    setErreur(null)
    try {
      const res = await api.get(`/api/biometrie/utilisateur/${id}`)
      setEnrolements(res.data)
    } catch {
      setErreur("Impossible de charger les enrôlements de cet utilisateur.")
    } finally {
      setLoadingListe(false)
    }
  }, [])

  useEffect(() => {
    if (utilisateurId) chargerEnrolements(utilisateurId)
    else setEnrolements([])
  }, [utilisateurId, chargerEnrolements])

  const utilisateursFiltres = utilisateurs.filter((u) =>
    `${u.prenom} ${u.nom} ${u.email}`.toLowerCase().includes(recherche.toLowerCase())
  )

  const dejaEnrole = (type) =>
    enrolements.some((e) => e.type === type && e.actif)

  const handleEnroler = async (type) => {
    setErreur(null)
    setSucces(null)
    setCapturingType(type)
    try {
      const gabaritBrutBase64 = await captureFromSensor(type)
      await api.post('/api/biometrie/enroler', {
        utilisateurId: Number(utilisateurId),
        type,
        gabaritBrutBase64,
        algorithmeVersion: 'v1',
      })
      setSucces(`${type === 'Empreinte' ? 'Empreinte' : 'Visage'} enrôlé avec succès.`)
      await chargerEnrolements(utilisateurId)
    } catch (err) {
      setErreur(err.response?.data?.message || err.message || "Échec de l'enrôlement.")
    } finally {
      setCapturingType(null)
    }
  }

  const handleDesactiver = async (id) => {
    try {
      await api.patch(`/api/biometrie/${id}/desactiver`)
      await chargerEnrolements(utilisateurId)
    } catch {
      setErreur("Impossible de désactiver cet enrôlement.")
    }
  }

  const handleSupprimer = async (id) => {
    if (!window.confirm('Supprimer définitivement ce gabarit biométrique ? Cette action est irréversible.')) return
    try {
      await api.delete(`/api/biometrie/${id}`)
      await chargerEnrolements(utilisateurId)
    } catch {
      setErreur('Impossible de supprimer cet enrôlement.')
    }
  }

  const utilisateurSelectionne = utilisateurs.find((u) => String(u.id) === String(utilisateurId))

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-3xl mx-auto">
        {/* En-tête */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center ring-1 ring-primary/15">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground tracking-tight">
              Données biométriques
            </h1>
            <p className="text-sm text-muted-foreground">
              Enrôler et gérer les empreintes et visages des utilisateurs
            </p>
          </div>
        </div>

        {/* Sélection utilisateur */}
        <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-sm p-6 mb-6">
          <Label className="mb-2 block">Utilisateur</Label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Rechercher un nom ou un email..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="pl-9 h-10"
              />
            </div>
            <Select value={utilisateurId} onValueChange={setUtilisateurId}>
              <SelectTrigger className="sm:w-72 h-10">
                <UserRound className="w-4 h-4 mr-1.5 text-muted-foreground shrink-0" />
                <SelectValue placeholder="Choisir un utilisateur" />
              </SelectTrigger>
              <SelectContent>
                {utilisateursFiltres.map((u) => (
                  <SelectItem key={u.id} value={String(u.id)}>
                    {u.prenom} {u.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {!utilisateurId ? (
          <div className="rounded-2xl border border-dashed border-border/60 py-16 flex flex-col items-center text-center">
            <UserRound className="w-8 h-8 text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              Sélectionnez un utilisateur pour gérer ses données biométriques
            </p>
          </div>
        ) : (
          <>
            {erreur && (
              <Alert variant="destructive" className="mb-4 animate-in fade-in slide-in-from-top-1 duration-200">
                <AlertDescription>{erreur}</AlertDescription>
              </Alert>
            )}
            {succes && (
              <Alert className="mb-4 border-primary/30 bg-primary/5 animate-in fade-in slide-in-from-top-1 duration-200">
                <AlertDescription className="text-primary">{succes}</AlertDescription>
              </Alert>
            )}

            {/* Cartes d'enrôlement */}
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              {TYPES_BIOMETRIE.map(({ value, label, icon: Icon }) => {
                const actif = dejaEnrole(value)
                const enCours = capturingType === value
                return (
                  <div
                    key={value}
                    className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-sm p-5 flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center ring-1 ring-primary/15">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      {actif && (
                        <span className="flex items-center gap-1 text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Enrôlé
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-medium text-foreground mb-1">{label}</h3>
                    <p className="text-xs text-muted-foreground mb-4">
                      {actif
                        ? "Un gabarit actif existe pour cet utilisateur."
                        : "Aucun gabarit enrôlé pour ce type."}
                    </p>
                    <Button
                      variant={actif ? 'outline' : 'default'}
                      size="sm"
                      className="w-full mt-auto"
                      disabled={enCours || capturingType !== null}
                      onClick={() => handleEnroler(value)}
                    >
                      {enCours && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      {enCours ? 'Capture en cours...' : actif ? 'Réenrôler' : 'Enrôler'}
                    </Button>
                  </div>
                )
              })}
            </div>

            {/* Liste des enrôlements */}
            <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-border/60">
                <h2 className="text-sm font-medium text-foreground">
                  Historique — {utilisateurSelectionne ? `${utilisateurSelectionne.prenom} ${utilisateurSelectionne.nom}` : ''}
                </h2>
              </div>

              {loadingListe ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : enrolements.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  Aucun enrôlement pour cet utilisateur.
                </div>
              ) : (
                <ul className="divide-y divide-border/60">
                  {enrolements.map((e) => {
                    const meta = TYPES_BIOMETRIE.find((t) => t.value === e.type)
                    const Icon = meta?.icon ?? Fingerprint
                    return (
                      <li key={e.id} className="flex items-center justify-between px-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm text-foreground">{meta?.label ?? e.type}</p>
                            <p className="text-xs text-muted-foreground">
                              Enrôlé le {new Date(e.dateEnrolement).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`hidden sm:flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                              e.actif
                                ? 'text-primary bg-primary/10'
                                : 'text-muted-foreground bg-muted'
                            }`}
                          >
                            {e.actif ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            {e.actif ? 'Actif' : 'Inactif'}
                          </span>
                          {e.actif && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              title="Désactiver"
                              onClick={() => handleDesactiver(e.id)}
                            >
                              <Power className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            title="Supprimer définitivement"
                            onClick={() => handleSupprimer(e.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}