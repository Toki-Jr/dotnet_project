import { useState } from 'react'
import { CreditCard, Plus, Ban, RefreshCw, UserPlus, UserMinus, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogFooter, DialogDescription,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import { useBadges } from '@/hooks/useBadges'

const STATUT_CONFIG = {
  Actif:      { cls: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', label: 'Actif' },
  Expiré:     { cls: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',         label: 'Expiré' },
  Révoqué:    { cls: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400', label: 'Révoqué' },
  NonAssigné: { cls: 'bg-muted text-muted-foreground',                                        label: 'Non assigné' },
}


// État initial des dialogues (fermé, aucune cible)
const DIALOG_INIT = { creer: false, assigner: null, renouveler: null }

export default function BadgesPage() {
  const { badges, loading, error, creer, revoquer, assigner, desassigner, modifier, refresh } = useBadges()
  const { isAdmin } = useAuth()

  const [recherche, setRecherche] = useState('')
  const [filtre, setFiltre] = useState('Tous')
  const [actionId, setActionId] = useState(null)
  const [actionError, setActionError] = useState(null)

  // Dialogues shadcn : { creer: bool, assigner: badgeId|null, renouveler: badgeId|null }
  const [dialog, setDialog] = useState(DIALOG_INIT)
  const [dialogLoading, setDialogLoading] = useState(false)

  // Formulaires des dialogues
  const [formCreer, setFormCreer] = useState({ numSerie: '', type: 'RFID', dateExpiration: '' })
  const [formAssigner, setFormAssigner] = useState('')
  const [formRenouveler, setFormRenouveler] = useState('')

  const affichés = badges.filter((b) => {
    const nom = b.nomUtilisateur || ''  
    const matchSearch =
      b.numSerie.toLowerCase().includes(recherche.toLowerCase()) ||
      nom.toLowerCase().includes(recherche.toLowerCase())
    const matchFiltre = filtre === 'Tous' || b.statut === filtre
    return matchSearch && matchFiltre
  })

  const runAction = async (id, fn) => {
    setActionError(null)
    setActionId(id)
    try {
      await fn()
    } catch (err) {
      setActionError(err.response?.data?.message || "Une erreur est survenue.")
    } finally {
      setActionId(null)
    }
  }

  const closeDialogs = () => {
    setDialog(DIALOG_INIT)
    setFormCreer({ numSerie: '', type: 'RFID', dateExpiration: '' })
    setFormAssigner('')
    setFormRenouveler('')
  }

  // --- Créer ---
  const submitCreer = async () => {
    if (!formCreer.numSerie.trim()) return
    setActionError(null)
    setDialogLoading(true)
    try {
      await creer(formCreer)
      closeDialogs()
    } catch (err) {
      setActionError(err.response?.data?.message || "Impossible de créer le badge.")
    } finally {
      setDialogLoading(false)
    }
  }

  // --- Assigner ---
  const submitAssigner = async () => {
    if (!formAssigner.trim()) return
    const id = dialog.assigner
    setDialogLoading(true)
    try {
      await assigner(id, formAssigner.trim())
      closeDialogs()
    } catch (err) {
      setActionError(err.response?.data?.message || "Impossible d'assigner ce badge.")
      closeDialogs()
    } finally {
      setDialogLoading(false)
    }
  }

  // --- Renouveler ---
  const submitRenouveler = async () => {
    if (!formRenouveler) return
    const id = dialog.renouveler
    setDialogLoading(true)
    try {
      await modifier(id, { dateExpiration: formRenouveler, actif: true })
      await refresh()
      closeDialogs()
    } catch (err) {
      setActionError(err.response?.data?.message || "Impossible de renouveler ce badge.")
      closeDialogs()
    } finally {
      setDialogLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Badges</h1>
        {isAdmin && (
          <Button size="sm" onClick={() => setDialog((d) => ({ ...d, creer: true }))}>
            <Plus className="w-4 h-4 mr-1.5" />
            Enregistrer un badge
          </Button>
        )}
      </div>

      {(error || actionError) && (
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription className="flex items-center justify-between gap-2">
            <span>{error || actionError}</span>
            {error && (
              <button onClick={refresh} className="underline underline-offset-2 hover:opacity-80 flex-shrink-0">
                Réessayer
              </button>
            )}
          </AlertDescription>
        </Alert>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Input
            placeholder="Rechercher un numéro de série..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
        {['Tous', 'Actif', 'Expiré', 'Révoqué', 'NonAssigné'].map((f) => (
          <button
            key={f}
            onClick={() => setFiltre(f)}
            className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
              filtre === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {f === 'NonAssigné' ? 'Non assignés' : f}
          </button>
        ))}
      </div>

      {/* Tableau */}
      <div className="border border-border rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            Chargement des badges...
          </div>
        ) : affichés.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Aucun badge trouvé.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Badge</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Type</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Assigné à</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">Expiration</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Statut</th>
                {isAdmin && <th className="px-4 py-font-medium text-muted-foreground v" > Actions </th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {affichés.map((b) => {
                const sc = STATUT_CONFIG[b.statut] ?? { cls: 'bg-muted text-muted-foreground', label: b.statut }
                const nom = b.nomUtilisateur   
                const busy = actionId === b.id
                return (
                  <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <CreditCard className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <span className="font-mono text-xs font-medium">{b.numSerie}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md text-xs bg-muted text-muted-foreground">{b.type}</span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                      {nom ?? <span className="text-muted-foreground/50">—</span>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs hidden lg:table-cell">
                      {b.dateExpiration ? new Date(b.dateExpiration).toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${sc.cls}`}>{sc.label}</span>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          {busy ? (
                            <Loader2 className="w-3.5 h-3.5 text-muted-foreground animate-spin m-1.5" />
                          ) : (
                            <>
                              {b.statut === 'Actif' && (
                                <button
                                  title="Révoquer"
                                  onClick={() => runAction(b.id, () => revoquer(b.id))}
                                  className="p-1.5 rounded hover:bg-muted"
                                >
                                  <Ban className="w-3.5 h-3.5 text-muted-foreground" />
                                </button>
                              )}
                              {b.statut === 'Expiré' && (
                                <button
                                  title="Renouveler"
                                  onClick={() => setDialog((d) => ({ ...d, renouveler: b.id }))}
                                  className="p-1.5 rounded hover:bg-muted"
                                >
                                  <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
                                </button>
                              )}
                              {b.statut === 'NonAssigné' && (
                                <button
                                  title="Assigner"
                                  onClick={() => setDialog((d) => ({ ...d, assigner: b.id }))}
                                  className="p-1.5 rounded hover:bg-muted"
                                >
                                  <UserPlus className="w-3.5 h-3.5 text-muted-foreground" />
                                </button>
                              )}
                              {nom && b.statut !== 'NonAssigné' && (
                                <button
                                  title="Désassigner"
                                  onClick={() => runAction(b.id, () => desassigner(b.id))}
                                  className="p-1.5 rounded hover:bg-muted"
                                >
                                  <UserMinus className="w-3.5 h-3.5 text-muted-foreground" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Dialog : Créer un badge */}
      <Dialog open={dialog.creer} onOpenChange={(open) => !open && closeDialogs()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enregistrer un badge</DialogTitle>
            <DialogDescription>Renseigne le numéro de série et le type du nouveau badge.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="numSerie">Numéro de série</Label>
              <Input
                id="numSerie"
                placeholder="RFID-0042"
                value={formCreer.numSerie}
                onChange={(e) => setFormCreer((f) => ({ ...f, numSerie: e.target.value }))}
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={formCreer.type}
                onValueChange={(v) => setFormCreer((f) => ({ ...f, type: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="RFID">RFID</SelectItem>
                  <SelectItem value="Smartcard">Smartcard</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dateExpirationCreer">Date d'expiration (optionnel)</Label>
              <Input
                id="dateExpirationCreer"
                type="date"
                value={formCreer.dateExpiration}
                onChange={(e) => setFormCreer((f) => ({ ...f, dateExpiration: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialogs} disabled={dialogLoading}>
              Annuler
            </Button>
            <Button onClick={submitCreer} disabled={dialogLoading || !formCreer.numSerie.trim()}>
              {dialogLoading && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog : Assigner un badge */}
      <Dialog open={dialog.assigner !== null} onOpenChange={(open) => !open && closeDialogs()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assigner le badge</DialogTitle>
            <DialogDescription>Indique l'identifiant de l'utilisateur à assigner.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label htmlFor="utilisateurId">ID utilisateur</Label>
            <Input
              id="utilisateurId"
              placeholder="ex. 12"
              value={formAssigner}
              onChange={(e) => setFormAssigner(e.target.value)}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialogs} disabled={dialogLoading}>
              Annuler
            </Button>
            <Button onClick={submitAssigner} disabled={dialogLoading || !formAssigner.trim()}>
              {dialogLoading && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              Assigner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog : Renouveler un badge */}
      <Dialog open={dialog.renouveler !== null} onOpenChange={(open) => !open && closeDialogs()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Renouveler le badge</DialogTitle>
            <DialogDescription>Choisis la nouvelle date d'expiration.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label htmlFor="expiration">Nouvelle expiration</Label>
            <Input
              id="expiration"
              type="date"
              value={formRenouveler}
              onChange={(e) => setFormRenouveler(e.target.value)}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialogs} disabled={dialogLoading}>
              Annuler
            </Button>
            <Button onClick={submitRenouveler} disabled={dialogLoading || !formRenouveler}>
              {dialogLoading && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              Renouveler
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}