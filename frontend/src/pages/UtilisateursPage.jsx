import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, Loader2, QrCode, Mail } from 'lucide-react'
import { useUtilisateurs } from '@/hooks/useUtilisateurs'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import api from '@/lib/axios'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

const ROLE_COLORS = {
  Admin:    'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  Agent:    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  Visiteur: 'bg-muted text-muted-foreground',
}
const STATUT_COLORS = {
  Actif:    'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  Suspendu: 'bg-muted text-muted-foreground',
}

function initiales(nom, prenom) {
  return `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`.toUpperCase()
}

export default function UtilisateursPage() {
  const { utilisateurs, loading, error, creer, modifier, supprimer } = useUtilisateurs()
  const { isAdmin } = useAuth()

  const [recherche, setRecherche] = useState('')
  const [filtreRole, setFiltreRole] = useState('Tous')

  // Dialog création/modification
  const [dialogOuvert, setDialogOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState(null) // null = création, objet = modification
  const [formData, setFormData] = useState({ nom: '', prenom: '', email: '', motDePasse: '', role: 'Visiteur' })
  const [saving, setSaving] = useState(false)
  const [erreurForm, setErreurForm] = useState(null)

  // Dialog suppression
  const [aSupprimer, setASupprimer] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const [qrDialogUser, setQrDialogUser] = useState(null)
  const [qrCodeImage, setQrCodeImage] = useState(null)
  const [qrLoading, setQrLoading] = useState(false)
  const [emailSending, setEmailSending] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  // ✏️ MODIF — nouvelles fonctions, avant le return
  const ouvrirQrDialog = async (u) => {
    setQrDialogUser(u)
    setQrCodeImage(null)
    setEmailSent(false)
    setQrLoading(true)
    try {
      const res = await api.post(`/auth/generate-qrcode/${u.id}`)
      setQrCodeImage(res.data.qrCodeImage)
    } catch (err) {
      // gérer l'erreur (toast, etc.)
    } finally {
      setQrLoading(false)
    }
  }

  const envoyerParEmail = async () => {
    if (!qrDialogUser) return
    setEmailSending(true)
    try {
      await api.post(`/auth/send-qrcode/${qrDialogUser.id}`)
      setEmailSent(true)
    } catch (err) {
      // gérer l'erreur
    } finally {
      setEmailSending(false)
    }
  }

  // Filtres
  const affichés = utilisateurs.filter((u) => {
    const matchRecherche = `${u.nom} ${u.prenom} ${u.email}`.toLowerCase().includes(recherche.toLowerCase())
    const matchRole = filtreRole === 'Tous' || u.role === filtreRole
    return matchRecherche && matchRole
  })

  // Ouvrir dialog création
  const ouvrirCreation = () => {
    setEnEdition(null)
    setFormData({ nom: '', prenom: '', email: '', motDePasse: '', role: 'Visiteur' })
    setErreurForm(null)
    setDialogOuvert(true)
  }

  // Ouvrir dialog modification
  const ouvrirEdition = (u) => {
    setEnEdition(u)
    setFormData({ nom: u.nom, prenom: u.prenom, email: u.email, motDePasse: '', role: u.role })
    setErreurForm(null)
    setDialogOuvert(true)
  }

  // Soumettre le formulaire
  const handleSubmit = async () => {
    setErreurForm(null)
    setSaving(true)
    try {
      if (enEdition) {
        await modifier(enEdition.id, { nom: formData.nom, prenom: formData.prenom, email: formData.email })
      } else {
        await creer(formData)
      }
      setDialogOuvert(false)
    } catch (err) {
      setErreurForm(err.response?.data?.message || 'Une erreur est survenue.')
    } finally {
      setSaving(false)
    }
  }

  // Confirmer la suppression
  const handleSupprimer = async () => {
    if (!aSupprimer) return
    setDeleting(true)
    try {
      await supprimer(aSupprimer.id)
      setASupprimer(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="p-6 space-y-5">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        {isAdmin && (
          <Button size="sm" onClick={ouvrirCreation}>
            <Plus className="w-4 h-4 mr-1.5" />
            Ajouter
          </Button>
        )}
      </div>

      {/* Barre de recherche + filtres */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-48 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            className="pl-9"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
        </div>
        {['Tous', 'Admin', 'Agent', 'Visiteur'].map((r) => (
          <button
            key={r}
            onClick={() => setFiltreRole(r)}
            className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
              filtreRole === r
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Tableau */}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : error ? (
        <p className="text-sm text-destructive py-8 text-center">{error}</p>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Utilisateur</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Rôle</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">Email</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Statut</th>
                {isAdmin && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {affichés.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-10 text-muted-foreground">Aucun utilisateur trouvé.</td></tr>
              ) : affichés.map((u) => (
                <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold flex-shrink-0">
                        {initiales(u.nom, u.prenom)}
                      </div>
                      <span className="font-medium">{u.prenom} {u.nom}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${ROLE_COLORS[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${STATUT_COLORS[u.statut]}`}>
                      {u.statut}
                    </span>
                  </td>
                  {/* {isAdmin && (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => ouvrirEdition(u)} className="p-1.5 rounded hover:bg-muted transition-colors">
                          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button onClick={() => setASupprimer(u)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors">
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>
                    </td>
                  )} */}
                  {isAdmin && (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => ouvrirQrDialog(u)} className="p-1.5 rounded hover:bg-muted transition-colors">
                          <QrCode className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button onClick={() => ouvrirEdition(u)} className="p-1.5 rounded hover:bg-muted transition-colors">
                          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button onClick={() => setASupprimer(u)} className="p-1.5 rounded hover:bg-destructive/10 transition-colors">
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Dialog Création / Modification ── */}
      <Dialog open={dialogOuvert} onOpenChange={setDialogOuvert}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{enEdition ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {erreurForm && <p className="text-sm text-destructive">{erreurForm}</p>}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Prénom</Label>
                <Input value={formData.prenom} onChange={(e) => setFormData((f) => ({ ...f, prenom: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Nom</Label>
                <Input value={formData.nom} onChange={(e) => setFormData((f) => ({ ...f, nom: e.target.value }))} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input type="email" value={formData.email} onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))} />
            </div>

            {!enEdition && (
              <div className="space-y-1.5">
                <Label>Mot de passe</Label>
                <Input type="password" value={formData.motDePasse} onChange={(e) => setFormData((f) => ({ ...f, motDePasse: e.target.value }))} />
              </div>
            )}

            {!enEdition && (
              <div className="space-y-1.5">
                <Label>Rôle</Label>
                <Select value={formData.role} onValueChange={(v) => setFormData((f) => ({ ...f, role: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Agent">Agent</SelectItem>
                    <SelectItem value="Visiteur">Visiteur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOuvert(false)}>Annuler</Button>
            <Button onClick={handleSubmit} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {enEdition ? 'Enregistrer' : 'Créer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={!!qrDialogUser} onOpenChange={(o) => !o && setQrDialogUser(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>QR code — {qrDialogUser?.prenom} {qrDialogUser?.nom}</DialogTitle>
          </DialogHeader>

          <div className="flex flex-col items-center gap-3 py-2">
            {qrLoading ? (
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            ) : qrCodeImage ? (
              <>
                <img src={qrCodeImage} alt="QR Code" className="w-56 h-56 border rounded" />
                <p className="text-xs text-muted-foreground text-center">
                  Valide 15 minutes — usage unique
                </p>
              </>
            ) : null}
          </div>

          <DialogFooter className="sm:justify-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => ouvrirQrDialog(qrDialogUser)}
              disabled={qrLoading}
            >
              Régénérer le QR code
            </Button>
            <Button
              variant="outline"
              onClick={envoyerParEmail}
              disabled={emailSending || !qrCodeImage || emailSent}
            >
              {emailSending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Mail className="w-4 h-4 mr-1.5" />
              {emailSent ? 'Envoyé ✓' : 'Envoyer par email'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Dialog Confirmation Suppression ── */}
      <AlertDialog open={!!aSupprimer} onOpenChange={(o) => !o && setASupprimer(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet utilisateur ?</AlertDialogTitle>
            <AlertDialogDescription>
              {aSupprimer?.prenom} {aSupprimer?.nom} sera définitivement supprimé. Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleSupprimer} className="bg-destructive hover:bg-destructive/90" disabled={deleting}>
              {deleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}