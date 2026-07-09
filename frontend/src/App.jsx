import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import ProtectedRoute from '@/shared/ProtectedRoute'
import AdminLayout from '@/layouts/AdminLayout'
import { Loader2 } from 'lucide-react'

// ── Lazy loading : chaque page n'est chargée que si l'utilisateur la visite ──
const LoginPage             = lazy(() => import('@/pages/LoginPage'))
const QrLoginPage           = lazy(() => import('@/pages/QrLoginPage'))
const DashboardPage         = lazy(() => import('@/pages/DashboardPage'))
const UtilisateursPage      = lazy(() => import('@/pages/UtilisateursPage'))
const LocauxPage            = lazy(() => import('@/pages/LocauxPage'))
const LocalAccesListePage   = lazy(() => import('@/pages/LocalAccesListePage')) // AJOUT
const LocalAccesDetailPage  = lazy(() => import('@/pages/LocalAccesDetailPage'))
const BadgesPage            = lazy(() => import('@/pages/BadgesPage'))
const RapportsPage          = lazy(() => import('@/pages/RapportsPage'))
const JournalAccesPage      = lazy(() => import('@/pages/JournalAccesPage'))
const NotFoundPage          = lazy(() => import('@/pages/NotFoundPage'))
const SessionsPage          = lazy(() => import('@/pages/SessionsPage'))
const GardiaLanding         = lazy(() => import('@/pages/LandingPage')) 
const BiometrieGestionPage  = lazy(() => import('@/pages/BiometriePage')) 
const ParametresPage        = lazy(() => import('@/pages/SettingsPage')) 

// ── Fallback affiché pendant le chargement d'une page lazy ──
function PageLoader() {
  return (
    <div className="flex items-center justify-center h-screen bg-background">
      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
    </div>
  )
}

// AJOUT : petit composant interne pour pouvoir appeler useAuth()
// (user n'est disponible qu'à l'intérieur de AuthProvider)
// confirmé : le rôle vit dans user.role (cf. Sidebar.jsx)
function RouteLocaux() {
  const { user } = useAuth()
  return user?.role === 'Admin' ? <LocauxPage /> : <LocalAccesListePage />
}

export default function App() {
  console.log('API URL:', import.meta.env.VITE_API_URL)
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Page publique */}
            <Route path="/" element={<GardiaLanding />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/qr-login" element={<QrLoginPage />} /> 

            {/* Routes protégées : authentification requise */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />

                {/* MODIFIÉ : une seule route /locaux, conditionnelle selon le rôle */}
                <Route path="/locaux" element={<RouteLocaux />} />
                <Route path="/locaux/:id/acces" element={<LocalAccesDetailPage />} />

                <Route path="/badges"   element={<BadgesPage />} />
                <Route path="/rapports" element={<RapportsPage />} />
                <Route path="/acces"    element={<JournalAccesPage />} />
                <Route path="/bio" element={<BiometrieGestionPage />} />
                <Route path="/sessions" element={<SessionsPage />} />
                <Route path="/settings" element={<ParametresPage />} />

                {/* Routes Admin uniquement */}
                <Route element={<ProtectedRoute requiredRole="Admin" />}>
                  <Route path="/utilisateurs" element={<UtilisateursPage />} />
                </Route>
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}