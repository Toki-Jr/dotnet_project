import { useLocation } from 'react-router'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { Sun, Moon } from 'lucide-react'

const navItems = [
  { to: '/dashboard',    label: 'Tableau de bord' },
  { to: '/utilisateurs', label: 'Utilisateurs' },
  { to: '/locaux',       label: 'Locaux' },
  { to: '/badges',       label: 'Badges' },
  { to: '/rapports',     label: 'Rapports' },
  { to: '/alertes',      label: 'Alertes' },
  { to: '/parametres',   label: 'Paramètres' },
  { to: '/profil',       label: 'Mon profil' },
]

const today = new Date().toLocaleDateString('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

export default function Topbar() {
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const { pathname } = useLocation()

  const title = navItems.find((item) => pathname.startsWith(item.to))?.label ?? 'Tableau de bord'

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-900 bg-white dark:bg-zinc-950 h-[60px] shrink-0">
      <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{title}</h1>

      <div className="flex items-center gap-4">
        <span className="text-xs text-zinc-400 dark:text-zinc-500 capitalize hidden sm:block">
          {today}
        </span>

        {/* Toggle thème */}
        <button
          onClick={toggleTheme}
          title={isDark ? 'Mode clair' : 'Mode sombre'}
          className="w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
        >
          {isDark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Info utilisateur */}
        <div className="flex items-center gap-2 pl-3 border-l border-zinc-200 dark:border-zinc-800">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-xs font-semibold text-white flex-shrink-0">
            {user?.prenom?.[0]}{user?.nom?.[0]}
          </div>
          <div className="min-w-0 hidden md:block">
            <p className="text-xs font-medium truncate text-zinc-900 dark:text-zinc-100">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  )
}