import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useRapports } from '@/hooks/useRapports'

const PERIODES = ['7 jours', '30 jours', 'Trimestre']

const ROLE_CLS = {
  'Accordés': 'bg-green-500',
  'Refusés (badge invalide)': 'bg-red-500',
  'Refusés (hors horaire)': 'bg-amber-500',
  'Refusés (autre)': 'bg-muted-foreground',
}

export default function RapportsPage() {
  const [periode, setPeriode] = useState('30 jours')
  const { data, loading, error, exporter } = useRapports(periode) 

  const maxVal = data ? Math.max(...data.accesParJour.map(j => j.total), 1) : 1 

  return (
    <div className="p-6 space-y-5">
      <div className="flex flex-wrap gap-2 items-center">
        {PERIODES.map((p) => (
          <button
            key={p}
            onClick={() => setPeriode(p)}
            className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
              periode === p ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {p}
          </button>
        ))}
        <Button size="sm" variant="outline" className="ml-auto" onClick={exporter}> 
          <Download className="w-4 h-4 mr-1.5" />
          Exporter
        </Button>
      </div>

      {loading ? ( 
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : error ? (
        <p className="text-sm text-destructive py-8 text-center">{error}</p>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Accès par jour (semaine en cours)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.accesParJour.map((j, i) => ( 
                  <div key={j.jour} className="flex items-center gap-3 text-sm">
                    <span className="text-muted-foreground w-8 flex-shrink-0">{j.jour}</span>
                    <div className="flex-1 h-4 bg-muted rounded-sm overflow-hidden">
                      <div
                        className={`h-full rounded-sm transition-all ${i >= 5 ? 'bg-muted-foreground/40' : 'bg-primary'}`}
                        style={{ width: `${(j.total / maxVal) * 100}%` }}
                      />
                    </div>
                    <span className="text-muted-foreground text-xs w-8 text-right">{j.total}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Répartition des résultats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.repartition.map(({ label, pct }) => ( 
                  <div key={label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${ROLE_CLS[label]}`} />
                        <span className="text-muted-foreground">{label}</span>
                      </div>
                      <span className="font-medium">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${ROLE_CLS[label]}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
                <p className="text-xs text-muted-foreground pt-2">{data.totalEvenements} événements sur {periode}</p> 
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Locaux avec le plus d'accès refusés</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {data.topLocaux.map(({ local, refus }) => (
                  <div key={local} className="flex items-center justify-between px-6 py-3 text-sm">
                    <span>{local}</span>
                    <span className="font-medium text-destructive">{refus} refus</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}