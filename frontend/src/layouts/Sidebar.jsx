import { NavLink, useNavigate, useLocation } from 'react-router'
import { useAuth } from '@/context/AuthContext'
import {
  LayoutDashboard, Users, DoorOpen, CreditCard, FileBarChart,
  Settings, LogOut, ShieldCheck, ChevronLeft, ChevronDown,
  UserCircle, Fingerprint, ScanLine,Activity
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

// ── Navigation par groupes, filtrée par rôle ──
const NAV_GROUPS = [
  {
    label: 'Tableau de bord',
    icon: <LayoutDashboard size={17} />,
    single: true,
    to: '/dashboard',
    roles: ['Admin'],
  },
  {
    label: 'Administration',
    icon: <Users size={17} />,
    roles: ['Admin', 'Agent', 'Visiteur'],
    items: [
      { to: '/utilisateurs', icon: <Users size={15} />,       label: 'Utilisateurs', roles: ['Admin'] },
      { to: '/locaux',       icon: <DoorOpen size={15} />,    label: 'Locaux',       roles: ['Admin', 'Agent', 'Visiteur'] },
      { to: '/badges',       icon: <CreditCard size={15} />,  label: 'Badges',       roles: ['Admin', 'Agent'] },
    ],
  },
  {
    label: 'Sécurité',
    icon: <Fingerprint size={17} />,
    roles: ['Admin', 'Agent'],
    items: [
      { to: '/acces',     icon: <ScanLine size={15} />,     label: 'Journal des accès',  roles: ['Admin'] },
      { to: '/rapports',  icon: <FileBarChart size={15} />, label: 'Rapports',           roles: ['Admin'] },
      { to: '/sessions', icon: <Activity    size={15} />, label: 'Suivi de sessions', roles: ['Admin'] },
      // { to: '/bio',      icon: <Fingerprint size={15} />, label: 'Biométriques',      roles: ['Admin'] },
    ],
  },
  {
    label: 'Système',
    icon: <Settings size={17} />,
    roles: ['Admin', 'Agent', 'Visiteur'],
    items: [
      { to: '/settings', icon: <Settings size={15} />, label: 'Paramètres', roles: ['Admin', 'Agent', 'Visiteur'] },
    ],
  },
]

// ── Classes réutilisables ──
const ITEM_BASE =
  'flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 text-sm'
const ITEM_INACTIVE =
  'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-zinc-100'
const ITEM_ACTIVE =
  'bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold'

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()

  const [menuOpen,        setMenuOpen]        = useState(false)
  const [showLogoutModal, setShowLogoutModal] = useState(false)
  const [openGroups,      setOpenGroups]      = useState({
    Administration: true,
    Sécurité: true,
    Système: false,
  })

  const menuRef = useRef(null)

  // ── Auto-collapse sur petits écrans ──
  const [autoCollapsed, setAutoCollapsed] = useState(() => window.innerWidth < 768)
  useEffect(() => {
    const handleResize = () => setAutoCollapsed(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  const collapsedEffective = collapsed || autoCollapsed

  // ── Ouvrir le groupe contenant la route active ──
  useEffect(() => {
    NAV_GROUPS.forEach((group) => {
      if (!group.single && group.items?.some((i) => location.pathname.startsWith(i.to))) {
        setOpenGroups((prev) => ({ ...prev, [group.label]: true }))
      }
    })
  }, [location.pathname])

  // ── Fermer le menu profil au clic extérieur ──
  useEffect(() => {
    const onClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    if (menuOpen) document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [menuOpen])

  const toggleGroup = (label) => {
    if (collapsedEffective) return
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }))
  }

  const isGroupActive = (group) =>
    !group.single && group.items?.some((i) => location.pathname.startsWith(i.to))

  const initiales = `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase()

  return (
    <>
      <aside
        className="h-screen flex flex-col sticky top-0 shrink-0 select-none transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] bg-white dark:bg-zinc-950 border-r border-zinc-200 dark:border-zinc-900"
        style={{ width: collapsedEffective ? 64 : 240 }}
      >
        {/* ── LOGO ── */}
        <div className="p-4 flex items-center justify-between gap-3 h-[60px] border-b border-zinc-100 dark:border-zinc-900">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.35)] dark:shadow-[0_0_12px_rgba(37,99,235,0.5)]">
              <ShieldCheck size={16}/>
            </div>
            {!collapsedEffective && (
              <p className="font-bold leading-tight truncate animate-in fade-in duration-200 text-sm text-zinc-900 dark:text-zinc-100">
                Access<span className="text-blue-600 dark:text-blue-400">Ctrl</span>
              </p>
            )}
          </div>
          {!autoCollapsed && (
            <button
              onClick={onToggle}
              className="w-6 h-6 flex items-center justify-center rounded-md shrink-0 cursor-pointer border-none bg-transparent text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
            >
              <ChevronLeft
                size={16}
                className={`transition-transform duration-300 ${collapsedEffective ? 'rotate-180' : ''}`}
              />
            </button>
          )}
        </div>

        {/* ── NAVIGATION ── */}
        <nav className="flex flex-col gap-1 p-2 flex-1 overflow-y-auto overflow-x-hidden scrollbar-none">
          {NAV_GROUPS.map((group) => {
            if (!group.roles.includes(user?.role)) return null

            // ── Lien simple (Dashboard) ──
            if (group.single) {
              const isActive = location.pathname === group.to
              return (
                <NavLink
                  key={group.to}
                  to={group.to}
                  title={collapsedEffective ? group.label : undefined}
                  className="no-underline group mb-0.5"
                >
                  <div
                    className={`${ITEM_BASE} ${isActive ? ITEM_ACTIVE : ITEM_INACTIVE} ${
                      collapsedEffective ? 'justify-center' : ''
                    }`}
                  >
                    <span className="shrink-0">{group.icon}</span>
                    {!collapsedEffective && (
                      <span className="flex-1 truncate">{group.label}</span>
                    )}
                    {isActive && !collapsedEffective && (
                      <span className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse bg-blue-600 dark:bg-blue-400" />
                    )}
                  </div>
                </NavLink>
              )
            }

            // ── Groupe avec sous-items ──
            const visibleItems = group.items.filter(
              (i) => !i.roles || i.roles.includes(user?.role)
            )
            if (visibleItems.length === 0) return null

            const groupActive = isGroupActive(group)
            const isOpen      = openGroups[group.label]

            return (
              <div key={group.label} className="flex flex-col">
                <button
                  onClick={() => toggleGroup(group.label)}
                  title={collapsedEffective ? group.label : undefined}
                  className={`w-full ${ITEM_BASE} cursor-pointer border-none bg-transparent ${
                    groupActive
                      ? collapsedEffective
                        ? ITEM_ACTIVE
                        : 'text-blue-600 dark:text-blue-400 font-semibold'
                      : ITEM_INACTIVE
                  } ${collapsedEffective ? 'justify-center' : ''}`}
                >
                  <span className="shrink-0">{group.icon}</span>
                  {!collapsedEffective && (
                    <>
                      <span className="flex-1 text-left truncate">{group.label}</span>
                      <ChevronDown
                        size={13}
                        className="shrink-0 transition-transform duration-200"
                        style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      />
                    </>
                  )}
                </button>

                {!collapsedEffective && isOpen && (
                  <div className="flex flex-col gap-0.5 ml-3.5 pl-3.5 mb-1 border-l border-zinc-200 dark:border-zinc-800">
                    {visibleItems.map((item) => (
                      <NavLink key={item.to} to={item.to} className="no-underline group">
                        {({ isActive }) => (
                          <div
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg font-medium transition-all duration-150 text-sm ${
                              isActive ? ITEM_ACTIVE : ITEM_INACTIVE
                            }`}
                          >
                            <span className="shrink-0 transition-colors">
                              {item.icon}
                            </span>
                            <span className="flex-1 truncate">{item.label}</span>
                            {isActive && (
                              <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-blue-600 dark:bg-blue-400" />
                            )}
                          </div>
                        )}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* ── PROFIL UTILISATEUR ── */}
        <div ref={menuRef} className="relative p-2 border-t border-zinc-200 dark:border-zinc-900">
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`w-full flex items-center gap-3 p-2 rounded-xl cursor-pointer transition-colors duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-900 ${
              collapsedEffective ? 'justify-center' : ''
            }`}
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold shrink-0 text-sm bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400">
              {initiales}
            </div>
            {!collapsedEffective && (
              <>
                <div className="flex flex-col min-w-0 flex-1 text-left">
                  <span className="text-xs font-semibold truncate leading-tight text-zinc-900 dark:text-zinc-100">
                    {user?.prenom} {user?.nom}
                  </span>
                  <span className="text-xs truncate mt-0.5 text-zinc-500 dark:text-zinc-400">
                    {user?.role}
                  </span>
                </div>
                <ChevronLeft
                  size={14}
                  className={`transition-transform duration-200 text-zinc-400 ${
                    menuOpen ? '-rotate-90' : 'rotate-180'
                  }`}
                />
              </>
            )}
          </button>

          {/* Menu profil */}
          {menuOpen && (
            <div
              className={`absolute rounded-xl overflow-hidden z-50 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-150 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 ${
                collapsedEffective
                  ? 'left-[72px] bottom-2 w-48'
                  : 'left-2 right-2 bottom-[calc(100%+8px)]'
              }`}
            >
              {!collapsedEffective && (
                <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400">
                    {initiales}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold truncate text-zinc-900 dark:text-zinc-100">
                      {user?.prenom} {user?.nom}
                    </span>
                    <span className="text-xs truncate text-zinc-500 dark:text-zinc-400">
                      {user?.role}
                    </span>
                  </div>
                </div>
              )}

              <div className="p-1 flex flex-col gap-0.5">
                <button
                  onClick={() => { setMenuOpen(false); navigate('/profil') }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 font-medium rounded-lg text-left border-none cursor-pointer bg-transparent text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <UserCircle size={15} className="text-zinc-400 dark:text-zinc-500" />
                  Mon profil
                </button>

                <div className="pt-1 mt-1 border-t border-zinc-200 dark:border-zinc-800">
                  <button
                    onClick={() => { setMenuOpen(false); setShowLogoutModal(true) }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 font-medium rounded-lg text-left border-none cursor-pointer bg-transparent text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut size={15} className="text-red-500" />
                    Déconnexion
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── MODAL DE DÉCONNEXION ── */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-[340px] rounded-xl p-5 border flex flex-col gap-4 shadow-2xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-red-50 dark:bg-red-500/10">
                <LogOut size={18} className="text-red-500" />
              </div>
              <div>
                <h3 className="text-sm font-semibold leading-tight m-0 text-zinc-900 dark:text-zinc-100">
                  Déconnexion
                </h3>
                <p className="text-xs mt-0.5 m-0 text-zinc-500 dark:text-zinc-400">
                  Souhaitez-vous quitter l'application ?
                </p>
              </div>
            </div>

            <p className="text-sm leading-normal m-0 text-zinc-600 dark:text-zinc-400">
              Vous devrez vous réauthentifier pour accéder au système de contrôle d'accès.
            </p>

            <div className="flex gap-2 mt-1">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2 rounded-lg text-sm font-medium cursor-pointer border bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => { setShowLogoutModal(false); logout(); navigate('/login') }}
                className="flex-1 py-2 rounded-lg text-sm font-semibold text-white border-none cursor-pointer bg-red-600 hover:bg-red-700 transition-colors"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}