import { useState, useEffect } from 'react'
import { Plus, AlertTriangle, Loader2, Trash2, UserPlus, Building2, ShieldAlert, X } from 'lucide-react'
import { useLocaux } from '@/hooks/useLocaux'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import api from '@/lib/axios'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const TYPES_LOCAL = ['Bureau', 'Laboratoire', 'SalleInformatique', 'SalleServeurs', 'CentreDeDonnees']

function niveauConfig(n) {
  if (n <= 1) return { cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' }
  if (n <= 3) return { cls: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' }
  return { cls: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400' }
}

export default function LocauxPage() {
  const { locaux, loading, error, creer, supprimer, getDetail, ajouterAutorisation, supprimerAutorisation, uploaderPhoto } = useLocaux()
  const { isAdmin } = useAuth()

  const [selectionne, setSelectionne]     = useState(null)
  const [detail, setDetail]               = useState(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [fichierPhoto, setFichierPhoto] = useState(null)
  const [dialogLocal, setDialogLocal] = useState(false)
  const [formLocal, setFormLocal]     = useState({ nom: '', batiment: '', etage: '', niveauSecurite: '1', type: 'Bureau' })
  const [savingLocal, setSavingLocal] = useState(false)
  const [erreurLocal, setErreurLocal] = useState(null)

  const [dialogAuth, setDialogAuth] = useState(false)
  const [formAuth, setFormAuth] = useState({
    utilisateurId: '',
    heureDebut: '',
    heureFin: '',
    dateDebut: '',
    dateFin: '',
  })
  const [savingAuth, setSavingAuth] = useState(false)
  const [erreurAuth, setErreurAuth] = useState(null)

  const [aSupprimer, setASupprimer] = useState(null)
  const [deleting, setDeleting]     = useState(false)

  // Date du jour au format YYYY-MM-DD, pour bloquer les dates passées dans le date picker
  const aujourdHui = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!selectionne) return
    setLoadingDetail(true)
    getDetail(selectionne.id)
      .then(setDetail)
      .catch(() => setDetail(null))
      .finally(() => setLoadingDetail(false))
  }, [selectionne])

  const handleCreerLocal = async () => {
    setErreurLocal(null); setSavingLocal(true)
    try {
      const nouveauLocal = await creer({
        nom: formLocal.nom,
        batiment: formLocal.batiment || null,
        etage: formLocal.etage ? parseInt(formLocal.etage) : null,
        niveauSecurite: parseInt(formLocal.niveauSecurite),
        type: formLocal.type,
      })

      if (!nouveauLocal?.id) {
        throw new Error('La création du local n\'a pas renvoyé d\'identifiant.')
      }

      if (fichierPhoto) {
        await uploaderPhoto(nouveauLocal.id, fichierPhoto)   // ✅ utilise la fonction du hook
      }

      setDialogLocal(false)
      setFormLocal({ nom: '', batiment: '', etage: '', niveauSecurite: '1', type: 'Bureau' })
      setFichierPhoto(null)
    } catch (err) {
      setErreurLocal(err.response?.data?.message || err.message || 'Erreur lors de la création.')
    } finally { setSavingLocal(false) }
  }

  const handleAjouterAuth = async () => {
    if (!selectionne) return
    setErreurAuth(null)

    // ── Validations côté client ──
    if (!formAuth.utilisateurId) {
      setErreurAuth('Veuillez indiquer un utilisateur.')
      return
    }

    if (formAuth.dateDebut && formAuth.dateDebut < aujourdHui) {
      setErreurAuth('La date de début ne peut pas être dans le passé.')
      return
    }

    if (formAuth.dateFin && formAuth.dateDebut && formAuth.dateFin < formAuth.dateDebut) {
      setErreurAuth('La date de fin doit être postérieure à la date de début.')
      return
    }

    if ((formAuth.heureDebut && !formAuth.heureFin) || (!formAuth.heureDebut && formAuth.heureFin)) {
      setErreurAuth('Veuillez renseigner les deux heures (début et fin) de la plage horaire.')
      return
    }

    if (formAuth.heureDebut && formAuth.heureFin && formAuth.heureFin <= formAuth.heureDebut) {
      setErreurAuth("L'heure de fin doit être après l'heure de début.")
      return
    }

    // Construit la chaîne "08:00-10:00" attendue par le backend, ou null si pas de restriction
    const plageHoraire = formAuth.heureDebut && formAuth.heureFin
      ? `${formAuth.heureDebut}-${formAuth.heureFin}`
      : null

    setSavingAuth(true)
    try {
      await ajouterAutorisation(selectionne.id, {
        utilisateurId: parseInt(formAuth.utilisateurId),
        plageHoraire,
        dateDebut: formAuth.dateDebut || new Date().toISOString(),
        dateFin: formAuth.dateFin || null,
      })
      const updated = await getDetail(selectionne.id)
      setDetail(updated)
      setDialogAuth(false)
      setFormAuth({ utilisateurId: '', heureDebut: '', heureFin: '', dateDebut: '', dateFin: '' })
    } catch (err) {
      setErreurAuth(err.response?.data?.message || "Erreur lors de l'ajout.")
    } finally {
      setSavingAuth(false)
    }
  }

  const handleSupprimerAuth = async (autorisationId) => {
    try {
      await supprimerAutorisation(autorisationId)
      const updated = await getDetail(selectionne.id)
      setDetail(updated)
    } catch {}
  }

  const handleSupprimer = async () => {
    if (!aSupprimer) return
    setDeleting(true)
    try {
      await supprimer(aSupprimer.id)
      if (selectionne?.id === aSupprimer.id) { setSelectionne(null); setDetail(null) }
      setASupprimer(null)
    } finally { setDeleting(false) }
  }

  return (
    <div className="p-6 space-y-5 bg-zinc-50 dark:bg-transparent min-h-full">
      {/* ── En-tête ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Locaux</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {locaux.length} local(aux) enregistré(s)
          </p>
        </div>
        {isAdmin && (
          <Button
            size="sm"
            onClick={() => setDialogLocal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4 mr-1.5" />Ajouter un local
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-blue-400" />
        </div>
      ) : error ? (
        <p className="text-sm text-red-600 dark:text-red-400 text-center py-8">{error}</p>
      ) : (
        <div className="flex gap-5">
          {/* ── Liste des locaux ── */}
          <div className="flex-1 space-y-2">
            {locaux.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-800">
                <Building2 className="w-8 h-8 text-zinc-300 dark:text-zinc-700 mb-2" />
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Aucun local enregistré.</p>
              </div>
            ) : locaux.map((local) => {
              const { cls } = niveauConfig(local.niveauSecurite)
              const isSelected = selectionne?.id === local.id
              return (
                <div
                  key={local.id}
                  onClick={() => setSelectionne(local)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? 'border-blue-300 dark:border-blue-500/40 bg-blue-50 dark:bg-blue-500/10 shadow-sm'
                      : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                      }`}>
                        <Building2 className="w-4 h-4" />
                      </div>
                      <p className="font-medium text-sm text-zinc-900 dark:text-zinc-100">{local.nom}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${cls}`}>
                        Niveau {local.niveauSecurite}
                      </span>
                      {isAdmin && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setASupprimer(local) }}
                          className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-zinc-400 hover:text-red-600 dark:hover:text-red-400" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 pl-10.5">
                    {local.batiment} · {local.type} · {local.nombreAutorisations} autorisation(s)
                  </p>
                </div>
              )
            })}
          </div>

          {/* ── Panneau de détail ── */}
          {selectionne && (
            <div className="w-72 flex-shrink-0 self-start rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{selectionne.nom}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {selectionne.batiment} · Niveau {selectionne.niveauSecurite}
                  </p>
                </div>
                <button
                  onClick={() => { setSelectionne(null); setDetail(null) }}
                  className="p-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                  Utilisateurs autorisés
                </p>

                {loadingDetail ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400" />
                  </div>
                ) : detail?.autorisations?.length === 0 ? (
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 py-1">Aucune autorisation.</p>
                ) : (
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {detail?.autorisations?.map((a) => (
                      <div key={a.id} className="flex items-center justify-between py-2.5 first:pt-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 flex items-center justify-center text-[10px] font-bold shrink-0">
                            {a.nomUtilisateur?.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">{a.nomUtilisateur}</p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{a.plageHoraire ?? '24h/24'}</p>
                          </div>
                        </div>
                        {isAdmin && (
                          <button
                            onClick={() => handleSupprimerAuth(a.id)}
                            className="p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-500/10 shrink-0 transition-colors"
                          >
                            <Trash2 className="w-3 h-3 text-zinc-400 hover:text-red-600 dark:hover:text-red-400" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {isAdmin && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full text-xs border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                    onClick={() => setDialogAuth(true)}
                  >
                    <UserPlus className="w-3.5 h-3.5 mr-1.5" />Ajouter une autorisation
                  </Button>
                )}

                {selectionne.niveauSecurite >= 4 && (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-xs">
                    <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
                    Authentification multi-facteur recommandée
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Dialog: Créer un local ── */}
      <Dialog open={dialogLocal} onOpenChange={setDialogLocal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Ajouter un local</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            {erreurLocal && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2">
                {erreurLocal}
              </p>
            )}
            <div className="space-y-1.5">
              <Label>Nom du local</Label>
              <Input value={formLocal.nom} onChange={(e) => setFormLocal((f) => ({ ...f, nom: e.target.value }))} placeholder="Ex: Salle informatique A" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Bâtiment</Label><Input value={formLocal.batiment} onChange={(e) => setFormLocal((f) => ({ ...f, batiment: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Étage</Label><Input type="number" value={formLocal.etage} onChange={(e) => setFormLocal((f) => ({ ...f, etage: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Niveau sécurité (1-5)</Label>
                <Select value={formLocal.niveauSecurite} onValueChange={(v) => setFormLocal((f) => ({ ...f, niveauSecurite: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{[1,2,3,4,5].map((n) => <SelectItem key={n} value={String(n)}>Niveau {n}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={formLocal.type} onValueChange={(v) => setFormLocal((f) => ({ ...f, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TYPES_LOCAL.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Photo / Schéma</Label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={(e) => setFichierPhoto(e.target.files?.[0] ?? null)}
                  className="text-sm text-zinc-600 dark:text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700 dark:file:bg-blue-500/10 dark:file:text-blue-400 file:text-sm hover:file:bg-blue-100"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogLocal(false)}>Annuler</Button>
            <Button onClick={handleCreerLocal} disabled={savingLocal} className="bg-blue-600 hover:bg-blue-700 text-white">
              {savingLocal && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Créer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Dialog: Ajouter une autorisation ── */}
      <Dialog open={dialogAuth} onOpenChange={setDialogAuth}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Ajouter une autorisation</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            {erreurAuth && (
              <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 rounded-lg px-3 py-2">
                {erreurAuth}
              </p>
            )}

            <div className="space-y-1.5">
              <Label>ID Utilisateur</Label>
              <Input
                type="number"
                value={formAuth.utilisateurId}
                onChange={(e) => setFormAuth((f) => ({ ...f, utilisateurId: e.target.value }))}
                placeholder="Ex: 2"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Plage horaire (optionnel)</Label>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="time"
                  value={formAuth.heureDebut}
                  onChange={(e) => setFormAuth((f) => ({ ...f, heureDebut: e.target.value }))}
                />
                <Input
                  type="time"
                  value={formAuth.heureFin}
                  onChange={(e) => setFormAuth((f) => ({ ...f, heureFin: e.target.value }))}
                />
              </div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                Laisser vide pour un accès autorisé 24h/24.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date début</Label>
                <Input
                  type="date"
                  min={aujourdHui}
                  value={formAuth.dateDebut}
                  onChange={(e) => setFormAuth((f) => ({ ...f, dateDebut: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Date fin (optionnel)</Label>
                <Input
                  type="date"
                  min={formAuth.dateDebut || aujourdHui}
                  value={formAuth.dateFin}
                  onChange={(e) => setFormAuth((f) => ({ ...f, dateFin: e.target.value }))}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogAuth(false)}>Annuler</Button>
            <Button onClick={handleAjouterAuth} disabled={savingAuth} className="bg-blue-600 hover:bg-blue-700 text-white">
              {savingAuth && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Confirmation suppression ── */}
      <AlertDialog open={!!aSupprimer} onOpenChange={(o) => !o && setASupprimer(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce local ?</AlertDialogTitle>
            <AlertDialogDescription>{aSupprimer?.nom} sera désactivé. Les journaux d'accès sont conservés.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleSupprimer} className="bg-red-600 hover:bg-red-700 text-white" disabled={deleting}>
              {deleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}