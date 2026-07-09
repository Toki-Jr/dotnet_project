import { useState } from 'react'
import { ScanLine, Loader2, CheckCircle2, XCircle, LogIn, LogOut, ListFilter } from 'lucide-react'
import { useAcces } from '@/hooks/useAcces'
import { useLocaux } from '@/hooks/useLocaux'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'

const RESULTAT_CONFIG = {
  Accorde: { cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400', label: 'Accordé' },
  RefuseBadgeInvalide:  { cls: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400', label: 'Refusé' },
}

export default function JournalAccesPage() {
  const { journal, loading, error, filtres, setFiltre, scanner } = useAcces()
  const { locaux } = useLocaux()
  const { isAdmin, isAgent } = useAuth()
  const peutScanner = isAdmin || isAgent

  const [dialogScan, setDialogScan] = useState(false)
  const [formScan, setFormScan] = useState({ numSerieBadge: '', localId: '', sens: 'Entree' })
  const [scanning, setScanning] = useState(false)
  const [resultatScan, setResultatScan] = useState(null)

  const totalPages = Math.max(1, Math.ceil(journal.total / journal.taille))

  const handleScanner = async () => {
    setScanning(true)
    setResultatScan(null)
    try {
      const res = await scanner({
        numSerieBadge: formScan.numSerieBadge,
        localId: parseInt(formScan.localId),
        sens: formScan.sens,
      })
      setResultatScan(res);
      if (res.autorise) {
        setTimeout(() => closeScanDialog(), 2000) // ← fermeture auto si accordé
      }
    } catch (err) {
      setResultatScan({ autorise: false, motif: err.response?.data?.message || 'Erreur de scan.' })
    } finally {
      setScanning(false)
    }
  }

  const closeScanDialog = () => {
    setDialogScan(false)
    setFormScan({ numSerieBadge: '', localId: '', sens: 'Entree' })
    setResultatScan(null)
  }

  return (
    <div className="p-6 space-y-5 bg-zinc-50 dark:bg-transparent min-h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Journal des accès</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {journal.total} entrée(s) enregistrée(s)
          </p>
        </div>
        {peutScanner && (
          <Button size="sm" onClick={() => setDialogScan(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
            <ScanLine className="w-4 h-4 mr-1.5" />Scanner un badge
          </Button>
        )}
      </div>

      {/* ── Filtres ── */}
      <div className="flex flex-wrap gap-2 items-center p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <ListFilter className="w-4 h-4 text-zinc-400 shrink-0" />
        <Select value={filtres.localId || 'tous'} onValueChange={(v) => setFiltre({ localId: v === 'tous' ? '' : v })}>
          <SelectTrigger className="w-44 h-8 text-xs"><SelectValue placeholder="Local" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les locaux</SelectItem>
            {locaux.map((l) => <SelectItem key={l.id} value={String(l.id)}>{l.nom}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filtres.resultat || 'tous'} onValueChange={(v) => setFiltre({ resultat: v === 'tous' ? '' : v })}>
          <SelectTrigger className="w-36 h-8 text-xs"><SelectValue placeholder="Résultat" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous</SelectItem>
            <SelectItem value="Accorde">Accordé</SelectItem>
            <SelectItem value="Refuse">Refusé</SelectItem>
          </SelectContent>
        </Select>
        <Input type="date" className="w-36 h-8 text-xs" value={filtres.dateDebut} onChange={(e) => setFiltre({ dateDebut: e.target.value })} />
        <span className="text-xs text-zinc-400">→</span>
        <Input type="date" className="w-36 h-8 text-xs" value={filtres.dateFin} onChange={(e) => setFiltre({ dateFin: e.target.value })} />
      </div>

      {/* ── Tableau ── */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-zinc-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />Chargement...
          </div>
        ) : error ? (
          <p className="text-sm text-red-600 dark:text-red-400 text-center py-8">{error}</p>
        ) : journal.items.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-12">Aucune entrée pour ces filtres.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Date / Heure</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Utilisateur</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Local</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Badge</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Sens</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Résultat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {journal.items.map((a) => {
                const rc = RESULTAT_CONFIG[a.resultat] ?? { cls: 'text-red-400', label: a.resultat }
                return (
                  <tr key={a.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition-colors">
                    <td className="px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {new Date(a.dateHeure).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-900 dark:text-zinc-100">{a.nomUtilisateur}</td>
                    <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-300">{a.nomLocal}</td>
                    <td className="px-4 py-2.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">{a.numSerieBadge ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-300">
                        {a.sens === 'Entree' ? <LogIn className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
                        {a.sens === 'Entree' ? 'Entrée' : 'Sortie'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${rc.cls}`}>{rc.label}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        {!loading && journal.items.length > 0 && (
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Page {journal.page} / {totalPages}</span>
            <div className="flex gap-1.5">
              <Button size="sm" variant="outline" className="h-7 text-xs" disabled={journal.page <= 1}
                onClick={() => setFiltre({ page: journal.page - 1 })}>Précédent</Button>
              <Button size="sm" variant="outline" className="h-7 text-xs" disabled={journal.page >= totalPages}
                onClick={() => setFiltre({ page: journal.page + 1 })}>Suivant</Button>
            </div>
          </div>
        )}
      </div>

      {/* ── Dialog : Scanner un badge ── */}
      <Dialog open={dialogScan} onOpenChange={(o) => !o && closeScanDialog()}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Scanner un badge</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Numéro de série du badge</Label>
              <Input value={formScan.numSerieBadge} onChange={(e) => setFormScan((f) => ({ ...f, numSerieBadge: e.target.value }))} placeholder="RFID-0042" autoFocus />
            </div>
            <div className="space-y-1.5">
              <Label>Local</Label>
              <Select value={formScan.localId} onValueChange={(v) => setFormScan((f) => ({ ...f, localId: v }))}>
                <SelectTrigger><SelectValue placeholder="Choisir un local" /></SelectTrigger>
                <SelectContent>
                  {locaux.map((l) => <SelectItem key={l.id} value={String(l.id)}>{l.nom}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Sens</Label>
              <Select value={formScan.sens} onValueChange={(v) => setFormScan((f) => ({ ...f, sens: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Entree">Entrée</SelectItem>
                  <SelectItem value="Sortie">Sortie</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {resultatScan && (
              <div className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                resultatScan.autorise
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
                  : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
              }`}>
                {resultatScan.autorise ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 mt-0.5 shrink-0" />}
                <span>{resultatScan.autorise ? 'Accès accordé.' : (resultatScan.motif || 'Accès refusé.')}</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeScanDialog}>Fermer</Button>
            <Button
              onClick={handleScanner}
              disabled={scanning || !formScan.numSerieBadge || !formScan.localId}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              {scanning && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Scanner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}