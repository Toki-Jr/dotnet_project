import { useEffect, useState } from 'react'
import { Users, DoorOpen, ShieldAlert, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import api from '@/lib/axios'

const stats = [
  { label: 'Accès aujourd\'hui',  icon: CheckCircle,  color: 'text-green-500',  key: 'accesAujourdhui' },
  { label: 'Utilisateurs actifs', icon: Users,       color: 'text-blue-500',   key: 'utilisateursActifs' },
  { label: 'Accès refusés',       icon: ShieldAlert, color: 'text-red-500',    key: 'accesRefuses' },
  { label: 'Locaux surveillés',   icon: DoorOpen,    color: 'text-purple-500', key: 'locauxSurveilles' },
]

// Données fictives en attendant les vrais endpoints
const MOCK = { accesAujourdhui: 30, utilisateursActifs: 4, accesRefuses: 7, locauxSurveilles: 14 }

const ACTIVITE_MOCK = [
  { id: 1, nom: 'Toky Jr ',    local: 'Salle informatique A', heure: '09:42', resultat: 'Accordé' },
  { id: 2, nom: 'Mandresy Jacquis',   local: 'Laboratoire',          heure: '09:38', resultat: 'Accordé' },
  { id: 3, nom: 'Rafast Jr',         local: 'Salle serveurs',       heure: '09:31', resultat: 'Refusé'  },
  { id: 4, nom: 'Hanitra Marilah',       local: 'Bureau accueil',       heure: '09:15', resultat: 'Accordé' },
]

export default function DashboardPage() {
  const [data] = useState(MOCK)

  return (
    <div className="p-6 space-y-6">

      {/* Métriques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, icon: Icon, color, key }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className={`w-4 h-4 ${color}`} />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold">{data[key]}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Activité récente */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Activité récente</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {ACTIVITE_MOCK.map((a) => (
              <div key={a.id} className="flex items-center gap-3 px-6 py-3 text-sm">
                <span
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    a.resultat === 'Accordé' ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
                <span className="flex-1 font-medium">{a.nom}</span>
                <span className="text-muted-foreground">{a.local}</span>
                <span className="text-muted-foreground text-xs min-w-10 text-right">{a.heure}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}