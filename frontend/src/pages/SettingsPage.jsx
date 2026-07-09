import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import api from '@/lib/axios'
import {
  Sun, Moon, Monitor, User, Lock, ShieldCheck,
  Loader2, CheckCircle2, Eye, EyeOff, Info
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// ── Composant section card ──
function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
        <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
          {subtitle && <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

// ── Bouton de choix de thème ──
function ThemeBtn({ label, icon: Icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex flex-col items-center gap-2 py-4 px-3 rounded-xl border text-sm font-medium transition-all ${
        active
          ? 'border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400'
          : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'
      }`}
    >
      <Icon className="w-5 h-5" />
      {label}
    </button>
  )
}

export default function ParametresPage() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme, theme, setTheme } = useTheme()

  // ── Modifier mot de passe ──
  const [pwForm, setPwForm]     = useState({ actuel: '', nouveau: '', confirm: '' })
  const [pwLoading, setPwLoading] = useState(false)
  const [pwSuccess, setPwSuccess] = useState(false)
  const [pwErreur, setPwErreur] = useState(null)
  const [showPw, setShowPw]     = useState({ actuel: false, nouveau: false, confirm: false })

  const handleChangePw = async () => {
    setPwErreur(null)
    setPwSuccess(false)
    if (!pwForm.actuel || !pwForm.nouveau || !pwForm.confirm) {
      setPwErreur('Tous les champs sont requis.')
      return
    }
    if (pwForm.nouveau !== pwForm.confirm) {
      setPwErreur('Les deux nouveaux mots de passe ne correspondent pas.')
      return
    }
    if (pwForm.nouveau.length < 8) {
      setPwErreur('Le nouveau mot de passe doit contenir au moins 8 caractères.')
      return
    }
    setPwLoading(true)
    try {
      await api.put('/utilisateurs/moi/mot-de-passe', {
        motDePasseActuel: pwForm.actuel,
        nouveauMotDePasse: pwForm.nouveau,
      })
      setPwSuccess(true)
      setPwForm({ actuel: '', nouveau: '', confirm: '' })
    } catch (err) {
      setPwErreur(err.response?.data?.message || 'Erreur lors du changement de mot de passe.')
    } finally {
      setPwLoading(false)
    }
  }

  // ── Récupération de compte (envoi email) ──
  const [recupEmail, setRecupEmail]     = useState('')
  const [recupLoading, setRecupLoading] = useState(false)
  const [recupSuccess, setRecupSuccess] = useState(false)
  const [recupErreur, setRecupErreur]   = useState(null)

  const handleRecupCompte = async () => {
    setRecupErreur(null)
    setRecupSuccess(false)
    if (!recupEmail.trim()) {
      setRecupErreur('Veuillez saisir votre email.')
      return
    }
    setRecupLoading(true)
    try {
      await api.post('/auth/recuperation', { email: recupEmail.trim() })
      setRecupSuccess(true)
      setRecupEmail('')
    } catch (err) {
      setRecupErreur(err.response?.data?.message || 'Erreur lors de la demande de récupération.')
    } finally {
      setRecupLoading(false)
    }
  }

  const initiales = `${user?.prenom?.[0] ?? ''}${user?.nom?.[0] ?? ''}`.toUpperCase()

  return (
    <div className="p-6 space-y-5 bg-zinc-50 dark:bg-transparent min-h-full max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Paramètres</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">Gérez vos préférences et la sécurité de votre compte</p>
      </div>

      {/* ── Infos système ── */}
      <Section icon={Info} title="Informations système" subtitle="Version et détails de l'application">
        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            { label: 'Application',   value: 'AccessCtrl' },
            { label: 'Version',       value: '1.0.0' },
            { label: 'Backend',       value: 'ASP.NET Core 8' },
            { label: 'Base de données', value: 'PostgreSQL 16' },
            { label: 'Frontend',      value: 'React + Vite' },
            { label: 'Environnement', value: 'Développement' },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-0.5 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
              <span className="text-xs text-zinc-400 dark:text-zinc-500">{label}</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-100">{value}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Profil ── */}
      <Section icon={User} title="Mon profil" subtitle="Informations de votre compte">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-white text-lg font-bold shrink-0">
            {initiales}
          </div>
          <div className="space-y-0.5">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{user?.prenom} {user?.nom}</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{user?.role}</p>
          </div>
        </div>
      </Section>

      {/* ── Thème ── */}
      <Section icon={Sun} title="Apparence" subtitle="Choisissez le thème de l'interface">
        <div className="flex gap-3">
          <ThemeBtn
            label="Clair"
            icon={Sun}
            active={!isDark}
            onClick={() => { if (isDark) toggleTheme() }}
          />
          <ThemeBtn
            label="Sombre"
            icon={Moon}
            active={isDark}
            onClick={() => { if (!isDark) toggleTheme() }}
          />
          <ThemeBtn
            label="Système"
            icon={Monitor}
            active={false}
            onClick={() => {
              const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
              if (prefersDark !== isDark) toggleTheme()
            }}
          />
        </div>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-3">
          Thème actuel : <span className="font-medium">{isDark ? 'Sombre' : 'Clair'}</span>
        </p>
      </Section>

      {/* ── Changer mot de passe ── */}
      <Section icon={Lock} title="Changer le mot de passe" subtitle="Modifiez votre mot de passe de connexion">
        <div className="space-y-3">
          {pwErreur && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-sm">
              <ShieldCheck className="w-4 h-4 shrink-0" />{pwErreur}
            </div>
          )}
          {pwSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />Mot de passe modifié avec succès.
            </div>
          )}

          {/* Mot de passe actuel */}
          <div className="space-y-1.5">
            <Label>Mot de passe actuel</Label>
            <div className="relative">
              <Input
                type={showPw.actuel ? 'text' : 'password'}
                value={pwForm.actuel}
                onChange={(e) => setPwForm((f) => ({ ...f, actuel: e.target.value }))}
                placeholder="••••••••"
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => ({ ...s, actuel: !s.actuel }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                {showPw.actuel ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Nouveau mot de passe */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Nouveau mot de passe</Label>
              <div className="relative">
                <Input
                  type={showPw.nouveau ? 'text' : 'password'}
                  value={pwForm.nouveau}
                  onChange={(e) => setPwForm((f) => ({ ...f, nouveau: e.target.value }))}
                  placeholder="••••••••"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => ({ ...s, nouveau: !s.nouveau }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                >
                  {showPw.nouveau ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Confirmer</Label>
              <div className="relative">
                <Input
                  type={showPw.confirm ? 'text' : 'password'}
                  value={pwForm.confirm}
                  onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))}
                  placeholder="••••••••"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => ({ ...s, confirm: !s.confirm }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                >
                  {showPw.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Indicateur de force */}
          {pwForm.nouveau.length > 0 && (
            <div className="space-y-1">
              <div className="flex gap-1">
                {[1,2,3,4].map((n) => (
                  <div key={n} className={`h-1 flex-1 rounded-full transition-colors ${
                    pwForm.nouveau.length >= n * 3
                      ? n <= 1 ? 'bg-red-400'
                      : n <= 2 ? 'bg-amber-400'
                      : n <= 3 ? 'bg-blue-400'
                      : 'bg-emerald-500'
                      : 'bg-zinc-200 dark:bg-zinc-700'
                  }`} />
                ))}
              </div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                {pwForm.nouveau.length < 6 ? 'Trop court'
                  : pwForm.nouveau.length < 9 ? 'Faible'
                  : pwForm.nouveau.length < 12 ? 'Moyen'
                  : 'Fort'}
              </p>
            </div>
          )}

          <Button
            onClick={handleChangePw}
            disabled={pwLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {pwLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Modifier le mot de passe
          </Button>
        </div>
      </Section>

      {/* ── Récupération de compte ── */}
      <Section icon={ShieldCheck} title="Récupération de compte" subtitle="Recevez un lien de réinitialisation par email">
        <div className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Si vous avez oublié votre mot de passe ou perdu l'accès à votre compte, saisissez votre adresse email pour recevoir un lien de récupération.
          </p>

          {recupErreur && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 text-sm">
              <ShieldCheck className="w-4 h-4 shrink-0" />{recupErreur}
            </div>
          )}
          {recupSuccess && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Un email de récupération a été envoyé si ce compte existe.
            </div>
          )}

          <div className="flex gap-2">
            <Input
              type="email"
              value={recupEmail}
              onChange={(e) => setRecupEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRecupCompte()}
              placeholder="votre@email.mg"
              className="flex-1"
            />
            <Button
              onClick={handleRecupCompte}
              disabled={recupLoading}
              variant="outline"
            >
              {recupLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Envoyer
            </Button>
          </div>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            Pour des raisons de sécurité, un email est envoyé même si le compte n'existe pas.
          </p>
        </div>
      </Section>
    </div>
  )
}