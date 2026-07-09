import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '@/context/AuthContext'
import { ShieldCheck, Loader2, Mail, Lock, Eye, EyeOff, Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useTheme } from '@/context/ThemeContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', motDePasse: '' })
  const [loading, setLoading] = useState(false)
  const [erreur, setErreur] = useState(null)
  const [showPassword, setShowPassword] = useState(false)
  const { resetToLight, isDark, toggleTheme } = useTheme()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErreur(null)
    setLoading(true)
    try {
      await login(form.email, form.motDePasse)
      resetToLight()
      navigate('/dashboard')
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur de connexion.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      {/* Ambiance de fond subtile */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-[480px] h-[480px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      {/* Toggle thème */}
      <button
        onClick={toggleTheme}
        className={`fixed top-5 right-5 w-10 h-10 flex items-center justify-center rounded-full border transition-all duration-200 cursor-pointer z-50
          ${isDark
            ? 'border-white/10 hover:border-[#4ade80]/40 bg-[#0d1510] text-gray-400 hover:text-[#4ade80]'
            : 'border-black/5 hover:border-[#16a34a]/30 bg-white text-gray-500 hover:text-[#16a34a] shadow-sm'}`}
        title={isDark ? 'Mode clair' : 'Mode sombre'}
      >
        {isDark ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      <div className="w-full max-w-sm relative z-10">
        {/* Carte */}
        <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-sm shadow-xl shadow-black/[0.03] p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 text-blue-600 rounded-xl bg-primary/10 flex items-center justify-center mb-4 ring-1 ring-primary/15">
              <ShieldCheck className="w-6 h-6 text-primary" strokeWidth={2} />
            </div>
            <h1 className="text-xl font-semibold text-foreground tracking-tight text-blue-600">Contrôle d'accès</h1>
            <p className="text-sm text-muted-foreground mt-1">Connectez-vous pour continuer</p>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {erreur && (
              <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-1 duration-200">
                <AlertDescription>{erreur}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="email"
                  type="email"
                  placeholder="nom@univ.mg"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  required
                  autoFocus
                  className="pl-9 h-10 transition-shadow focus-visible:ring-2 focus-visible:ring-primary/30"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="motDePasse">Mot de passe</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="motDePasse"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.motDePasse}
                  onChange={(e) => setForm((f) => ({ ...f, motDePasse: e.target.value }))}
                  required
                  className="pl-9 pr-9 h-10 transition-shadow focus-visible:ring-2 focus-visible:ring-primary/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-10 mt-2 bg-blue-700 text-white font-medium transition-all"
              disabled={loading}
            >
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {loading ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Accès réservé au personnel autorisé
        </p>
      </div>
    </div>
  )
}