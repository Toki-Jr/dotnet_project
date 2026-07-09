import { useState, useEffect } from 'react'
import { Loader2, ListFilter, LogIn, QrCode, Circle } from 'lucide-react'
import { useSessions } from '@/hooks/useSessions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const MOYEN_CONFIG = {
  Login:  { icon: LogIn, label: 'Login', cls: 'text-blue-600 dark:text-blue-400' },
  QrCode: { icon: QrCode, label: 'QR code', cls: 'text-violet-600 dark:text-violet-400' },
}

// Calcule une durée lisible "1h 23min" entre deux dates (ou jusqu'à maintenant si en cours)
function formatDuree(debut, fin) {
  const finReelle = fin ? new Date(fin) : new Date()
  const ms = finReelle - new Date(debut)
  const totalMinutes = Math.max(0, Math.floor(ms / 60000))
  const heures = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (heures === 0) return `${minutes} min`
  return `${heures}h ${minutes}min`
}

export default function SessionsPage() {
  const { journal, loading, error, filtres, setFiltre } = useSessions()

  const totalPages = Math.max(1, Math.ceil(journal.total / journal.taille))

  // Rafraîchit l'affichage des durées "en cours" toutes les minutes, sans re-fetch
  const [, forceRender] = useState(0)
  useEffect(() => {
    const interval = setInterval(() => forceRender((n) => n + 1), 60_000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="p-6 space-y-5 bg-zinc-50 dark:bg-transparent min-h-full">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Journal des sessions</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          {journal.total} session(s) enregistrée(s)
        </p>
      </div>

      {/* ── Filtres ── */}
      <div className="flex flex-wrap gap-2 items-center p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <ListFilter className="w-4 h-4 text-zinc-400 shrink-0" />
        <Input
          type="number"
          placeholder="ID Utilisateur"
          className="w-36 h-8 text-xs"
          value={filtres.utilisateurId}
          onChange={(e) => setFiltre({ utilisateurId: e.target.value })}
        />
        <Input
          type="date"
          className="w-36 h-8 text-xs"
          value={filtres.dateDebut}
          onChange={(e) => setFiltre({ dateDebut: e.target.value })}
        />
        <span className="text-xs text-zinc-400">→</span>
        <Input
          type="date"
          className="w-36 h-8 text-xs"
          value={filtres.dateFin}
          onChange={(e) => setFiltre({ dateFin: e.target.value })}
        />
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
          <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-12">Aucune session pour ces filtres.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60">
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Utilisateur</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Connecté à</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Déconnecté à</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Durée</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Moyen</th>
                <th className="text-left px-4 py-2.5 font-medium text-zinc-500 dark:text-zinc-400 text-xs">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {journal.items.map((s) => {
                const mc = MOYEN_CONFIG[s.moyenConnexion] ?? { icon: LogIn, label: s.moyenConnexion, cls: 'text-zinc-500' }
                const Icon = mc.icon
                const enCours = !s.deconnecteLe
                return (
                  <tr key={s.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition-colors">
                    <td className="px-4 py-2.5 text-zinc-900 dark:text-zinc-100 font-medium">{s.nomUtilisateur}</td>
                    <td className="px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {new Date(s.connecteLe).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                      {enCours ? '—' : new Date(s.deconnecteLe).toLocaleString('fr-FR')}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-zinc-600 dark:text-zinc-300">
                      {formatDuree(s.connecteLe, s.deconnecteLe)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`inline-flex items-center gap-1 text-xs ${mc.cls}`}>
                        <Icon className="w-3.5 h-3.5" />{mc.label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      {enCours ? (
                        <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                          <Circle className="w-2 h-2 fill-current" />En ligne
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-md font-medium bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          Terminée
                        </span>
                      )}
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
    </div>
  )
}