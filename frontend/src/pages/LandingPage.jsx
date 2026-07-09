import { useEffect, useState } from 'react'
import { useTheme } from '@/context/ThemeContext'
import { Link } from 'react-router'
import {
  ShieldCheck,
  Nfc,
  Building2,
  FlaskConical,
  Server,
  Archive,
  Clock,
  BarChart3,
  Users,
  DoorOpen,
  Menu,
  X,
  Sun,
  Moon,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'

export default function GardiaLanding() {
  const { resetToLight, isDark, toggleTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [step, setStep] = useState(0)

  // ---- theme tokens (accent stays blue-600 in both modes) ----
  const t = isDark
    ? {
        bg: 'bg-slate-950',
        bgPanel: 'bg-slate-900',
        bgPanel2: 'bg-slate-800',
        border: 'border-slate-800',
        borderSoft: 'border-slate-800/60',
        text: 'text-slate-100',
        textMuted: 'text-slate-400',
        textFaint: 'text-slate-500',
        headerBg: 'bg-slate-950/80',
        headerScrolled: 'bg-slate-950/95 border-b border-slate-800',
      }
    : {
        bg: 'bg-white',
        bgPanel: 'bg-slate-50',
        bgPanel2: 'bg-slate-100',
        border: 'border-slate-200',
        borderSoft: 'border-slate-200',
        text: 'text-slate-900',
        textMuted: 'text-slate-600',
        textFaint: 'text-slate-400',
        headerBg: 'bg-white/80',
        headerScrolled: 'bg-white/95 border-b border-slate-200',
      }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ---- badge scan sequence ----
  const sequence = [
    { state: 'idle', text: 'EN ATTENTE DE PRÉSENTATION', duration: 1800 },
    { state: 'scan', text: 'LECTURE RFID…', duration: 1600 },
    { state: 'granted', text: 'ACCÈS AUTORISÉ', duration: 2200 },
  ]

  useEffect(() => {
    const current = sequence[step]
    const timer = setTimeout(() => {
      setStep((s) => (s + 1) % sequence.length)
    }, current.duration)
    return () => clearTimeout(timer)
  }, [step])

  const statusStyles = {
    idle: { dot: isDark ? 'bg-slate-500' : 'bg-slate-400', text: t.textMuted, border: t.border },
    scan: { dot: 'bg-blue-500 animate-pulse', text: 'text-blue-500', border: 'border-blue-500/40' },
    granted: { dot: 'bg-blue-600', text: 'text-blue-600', border: 'border-blue-600/40' },
  }
  const current = sequence[step]
  const style = statusStyles[current.state]

  const navLinks = [
    { href: '#objectifs', label: 'Objectifs' },
    { href: '#fonctionnalites', label: 'Fonctionnalité' },
    { href: '#fonctionnement', label: 'Fonctionnement' },
    { href: '#rapports', label: 'Rapports' },
  ]

  const modules = [
    {
      code: 'MOD.01',
      icon: DoorOpen,
      title: 'Contrôle des accès',
      desc: "Autoriser ou refuser l'entrée aux locaux, bâtiments, laboratoires et salles informatiques selon des règles définies pour chaque zone.",
    },
    {
      code: 'MOD.02',
      icon: Users,
      title: 'Authentification des utilisateurs',
      desc: 'Vérifier l’identité de chaque personne avant de lui accorder l’accès, via son badge.',
    },
    {
      code: 'MOD.03',
      icon: Nfc,
      title: 'Gestion des badges RFID',
      desc: 'Émettre, activer, suspendre ou révoquer les badges en quelques clics, pour un ou plusieurs utilisateurs.',
    },
    {
      code: 'MOD.04',
      icon: ShieldCheck,
      title: 'Données biométriques',
      desc: 'Enregistrer et faire correspondre les données biométriques en toute sécurité, sans jamais exposer les données brutes.',
    },
    {
      code: 'MOD.05',
      icon: Clock,
      title: 'Suivi des entrées et sorties',
      desc: 'Horodater chaque passage et reconstituer à tout moment qui se trouvait où, et quand.',
    },
    {
      code: 'MOD.06',
      icon: BarChart3,
      title: 'Rapports de sécurité',
      desc: "Générer des rapports d'accès, d'anomalies et de tentatives refusées pour vos équipes et vos audits.",
    },
  ]

  const flowSteps = [
    { num: '01', title: 'Présentation', desc: "L'utilisateur présente son badge au lecteur du point d'accès." },
    { num: '02', title: 'Vérification', desc: 'Le système confirme l’identité et consulte les autorisations de la zone demandée, en moins d’une seconde.' },
    { num: '03', title: 'Décision', desc: "L'accès est autorisé ou refusé. En cas de refus, une alerte peut être transmise à l'équipe de sécurité." },
    { num: '04', title: 'Journalisation', desc: "L'entrée ou la sortie est horodatée et archivée, disponible pour audit et rapports." },
  ]

  const locaux = [
    { icon: Building2, title: 'Bâtiments administratifs', desc: 'Halls, bureaux et espaces communs, avec autorisations par service.' },
    { icon: FlaskConical, title: 'Laboratoires', desc: "Accès restreint aux équipements et zones d'expérimentation sensibles." },
    { icon: Server, title: 'Salles informatiques', desc: 'Contrôle renforcé pour les salles serveurs et infrastructures critiques.' },
    { icon: Archive, title: 'Zones sensibles', desc: 'Archives, coffres et espaces confidentiels avec traçabilité renforcée.' },
  ]

  return (
    <div className={`${t.bg} ${t.text} min-h-screen font-sans antialiased`}>
      {/* ================= HEADER ================= */}
      <header className={`fixed top-0 left-0 right-0 z-50 backdrop-blur transition-colors ${scrolled ? t.headerScrolled : t.headerBg}`}>
        <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <div>
              <div className="font-bold text-lg leading-none tracking-tight">Gardia</div>
              <div className={`text-[10px] uppercase tracking-widest font-mono ${t.textFaint} mt-0.5`}>Contrôle d'accès</div>
            </div>
          </div>

          <ul className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className={`text-sm font-medium ${t.textMuted} hover:text-blue-600 transition-colors`}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              aria-label="Basculer le thème"
              className={`p-2 rounded-lg border ${t.border} hover:border-blue-600 transition-colors`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              className="md:hidden p-2"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Ouvrir le menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className={`md:hidden px-6 pb-6 flex flex-col gap-4 border-t ${t.borderSoft} ${t.bg}`}>
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className={`text-base font-medium ${t.textMuted} hover:text-blue-600`}
              >
                {l.label}
              </a>
            ))}
          </div>
        )}
      </header>

      <main>
        {/* ================= HERO ================= */}
        <section className="pt-40 pb-24 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-blue-600 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                Système de contrôle d'accès connecté
              </div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight tracking-tight mb-6">
                Chaque accès vérifié.
                <br />
                Chaque <span className="text-blue-600">identité</span> confirmée.
              </h1>
              <p className={`text-lg ${t.textMuted} max-w-lg mb-9`}>
                Gardia sécurise vos locaux, bâtiments, laboratoires et salles informatiques grâce au badge RFID.
                Autorisations maîtrisées, entrées et sorties tracées, en temps réel.
              </p>
              <div className="flex flex-wrap gap-4 mb-12">
                <Link to="/login">
                  <a
                    href="#fonctionnement"
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3.5 rounded-lg transition-colors"
                  >
                    Se connecter
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </Link>
              </div>
              <div className={`flex gap-10 border-t ${t.borderSoft} pt-6 font-mono`}>
                <div>
                  <div className="text-xl font-semibold text-blue-600">&lt; 1s</div>
                  <div className={`text-[11px] ${t.textFaint} tracking-wide`}>TEMPS DE VÉRIFICATION</div>
                </div>
                <div>
                  <div className="text-xl font-semibold text-blue-600">1</div>
                  <div className={`text-[11px] ${t.textFaint} tracking-wide`}>MÉTHODE D'AUTHENTIFICATION</div>
                </div>
                <div>
                  <div className="text-xl font-semibold text-blue-600">100%</div>
                  <div className={`text-[11px] ${t.textFaint} tracking-wide`}>DES ACCÈS JOURNALISÉS</div>
                </div>
              </div>
            </div>

            {/* ---- badge scan device (signature element) ---- */}
            <div className={`${t.bgPanel} border ${t.border} rounded-2xl p-6 shadow-xl`}>
              <div className="flex items-center justify-between mb-6">
                <span className={`font-mono text-[11px] uppercase tracking-widest ${t.textFaint}`}>
                  Point d'accès — Labo R&amp;D
                </span>
                <div className="flex gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${t.bgPanel2}`} />
                  <span className={`w-2 h-2 rounded-full ${t.bgPanel2}`} />
                  <span className={`w-2 h-2 rounded-full ${t.bgPanel2}`} />
                </div>
              </div>

              <div className={`${isDark ? 'bg-slate-800' : 'bg-slate-100'} border ${t.border} rounded-xl p-5`}>
                <div className="flex items-start justify-between mb-5">
                  <span className={`font-mono text-[11px] ${t.textFaint}`}>BADGE #04821</span>
                  <div className="w-8 h-6 rounded bg-blue-600/70" />
                </div>
                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-12 h-12 rounded-full ${t.bgPanel2} border ${t.border} flex items-center justify-center`}>
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold">J. Martin</div>
                    <div className={`font-mono text-[11px] ${t.textFaint}`}>LABO R&amp;D — NIVEAU 3</div>
                  </div>
                </div>

                <div className={`flex items-center gap-2.5 px-3.5 py-3 rounded-lg border ${style.border} ${t.bgPanel}`}>
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${style.dot}`} />
                  <span className={`font-mono text-xs tracking-wide ${style.text}`}>{current.text}</span>
                </div>

                <div className="h-4 mt-3">
                  {current.state === 'granted' && (
                    <span className="font-mono text-[11px] text-blue-600 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      ENTRÉE ENREGISTRÉE — {new Date().toLocaleTimeString('fr-FR')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= CONSTAT ================= */}
        <section className={`border-t ${t.borderSoft} py-24 px-6`}>
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-14">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-blue-600 mb-4">Le constat</div>
              <h2 className="text-3xl font-bold tracking-tight mb-5">
                Un badge oublié, une porte restée ouverte, un accès jamais tracé.
              </h2>
              <p className={`${t.textMuted} mb-4`}>
                Locaux administratifs, laboratoires, salles serveurs : chaque zone sensible mérite un niveau de
                contrôle adapté. Sans système unifié, il devient difficile de savoir qui est entré, quand, et si
                cette personne y était autorisée.
              </p>
              <p className={t.textMuted}>
                Gardia rassemble authentification, gestion des autorisations et journalisation dans un seul système,
                pensé pour les bâtiments qui ne peuvent pas se permettre d'accès incontrôlés.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              {[
                'Accès non tracés — sans journal d’entrées/sorties, aucune reconstitution possible en cas d’incident.',
                'Badges perdus — une identité physique seule ne garantit pas l’identité réelle de la personne.',
                'Autorisations obsolètes — un accès révoqué manuellement finit toujours par être oublié quelque part.',
              ].map((txt) => (
                <div key={txt} className={`flex gap-3 p-4 border ${t.borderSoft} rounded-lg ${t.bgPanel}`}>
                  <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className={`text-sm ${t.textMuted}`}>{txt}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= OBJECTIFS ================= */}
        <section id="objectifs" className={`${t.bgPanel} border-t border-b ${t.borderSoft} py-24 px-6`}>
          <div className="max-w-6xl mx-auto">
            <div className="max-w-xl mb-14">
              <div className="text-xs font-mono uppercase tracking-widest text-blue-600 mb-4">Objectifs du système</div>
              <h2 className="text-3xl font-bold tracking-tight mb-4">Six fonctions, un seul système.</h2>
              <p className={t.textMuted}>
                Chaque module couvre une brique du contrôle d'accès, de l'identification à la production de rapports
                pour vos équipes de sécurité.
              </p>
            </div>
            <div className={`grid md:grid-cols-3 gap-px border ${t.border} rounded-2xl overflow-hidden ${t.border.replace('border-', 'bg-')}`}>
              {modules.map((m) => {
                const Icon = m.icon
                return (
                  <div key={m.code} className={`${t.bg} p-7 hover:${t.bgPanel2} transition-colors`}>
                    <div className="flex items-center justify-between mb-5">
                      <span className={`font-mono text-[11px] ${t.textFaint} tracking-wider`}>{m.code}</span>
                      <span className="flex items-center gap-1.5 text-[10px] font-mono text-blue-600 border border-blue-600/40 rounded-full px-2 py-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                        ACTIF
                      </span>
                    </div>
                    <div className={`w-10 h-10 rounded-lg ${t.bgPanel2} border ${t.border} flex items-center justify-center mb-4 text-blue-600`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-base mb-2">{m.title}</h3>
                    <p className={`text-sm ${t.textMuted}`}>{m.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* ================= FONCTIONNALITÉ : BADGE ================= */}
        <section id="fonctionnalites" className="py-24 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-14 items-center">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-blue-600 mb-4">Méthode d'authentification</div>
              <h2 className="text-3xl font-bold tracking-tight mb-5">Le badge RFID, simple et fiable.</h2>
              <p className={`${t.textMuted} mb-6`}>
                Gardia s'appuie sur le badge RFID comme moyen d'authentification : détection sans contact et lecture
                instantanée à quelques centimètres du lecteur, pour un passage fluide à chaque point d'accès.
              </p>
              <ul className="flex flex-col gap-3">
                {[
                  'Lecture sans contact, en moins d’une seconde',
                  'Attribution, suspension ou révocation immédiate',
                  'Un badge unique par utilisateur, associé à ses autorisations',
                ].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span className={t.textMuted}>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`${t.bgPanel} border ${t.border} rounded-2xl p-10 flex items-center justify-center`}>
              <div className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center mx-auto mb-5">
                  <Nfc className="w-10 h-10 text-white" strokeWidth={1.6} />
                </div>
                <div className="font-mono text-xs uppercase tracking-widest text-blue-600">Badge RFID</div>
                <div className={`text-sm ${t.textFaint} mt-1`}>Méthode d'authentification active</div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= FONCTIONNEMENT ================= */}
        <section id="fonctionnement" className={`${t.bgPanel} border-t border-b ${t.borderSoft} py-24 px-6`}>
          <div className="max-w-6xl mx-auto">
            <div className="max-w-xl mb-14">
              <div className="text-xs font-mono uppercase tracking-widest text-blue-600 mb-4">Fonctionnement</div>
              <h2 className="text-3xl font-bold tracking-tight mb-4">De la porte au journal, en quatre étapes.</h2>
              <p className={t.textMuted}>Chaque passage suit le même parcours.</p>
            </div>
            <div className="grid md:grid-cols-4 gap-10">
              {flowSteps.map((s, i) => (
                <div key={s.num} className={i < flowSteps.length - 1 ? `md:border-r ${t.borderSoft} md:pr-8` : ''}>
                  <span className="font-mono text-sm text-blue-600 block mb-4">{s.num}</span>
                  <h3 className="font-bold text-base mb-2">{s.title}</h3>
                  <p className={`text-sm ${t.textMuted}`}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= RAPPORTS ================= */}
        <section id="rapports" className="py-24 px-6">
          <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-14 items-center">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-blue-600 mb-4">Supervision</div>
              <h2 className="text-3xl font-bold tracking-tight mb-4">Toute l'activité d'accès, en un coup d'œil.</h2>
              <p className={t.textMuted}>
                Consultez en temps réel les entrées, les sorties et les tentatives refusées. Filtrez par zone, par
                utilisateur ou par période, puis exportez un rapport pour vos audits de sécurité.
              </p>
            </div>
            <div className={`${t.bgPanel} border ${t.border} rounded-2xl overflow-hidden`}>
              <div className={`flex justify-between items-center px-5 py-4 border-b ${t.borderSoft} font-mono text-[11px] ${t.textFaint} tracking-widest`}>
                <span>JOURNAL D'ACCÈS — TEMPS RÉEL</span>
                <span>09 JUIL. 2026</span>
              </div>
              <div className="p-5">
                <div className={`grid grid-cols-4 text-[10px] font-mono uppercase tracking-wider ${t.textFaint} pb-2 border-b ${t.borderSoft}`}>
                  <span>Utilisateur</span>
                  <span>Zone</span>
                  <span>Heure</span>
                  <span>Statut</span>
                </div>
                {[
                  ['J. Martin', 'Labo R&D', '09:41:12', true],
                  ['S. Rakoto', 'Salle serveurs', '09:38:47', true],
                  ['Badge #1129', 'Salle serveurs', '09:35:03', false],
                  ['A. Rasoanaivo', 'Bâtiment A', '09:31:56', true],
                ].map(([name, zone, time, ok]) => (
                  <div key={name} className={`grid grid-cols-4 text-xs font-mono py-3 border-b ${t.borderSoft} ${t.textMuted}`}>
                    <span>{name}</span>
                    <span>{zone}</span>
                    <span>{time}</span>
                    <span className={ok ? 'text-blue-600' : 'text-red-500'}>{ok ? 'Autorisé' : 'Refusé'}</span>
                  </div>
                ))}
                <div className={`flex items-end gap-1.5 h-16 mt-4 pt-4 border-t ${t.borderSoft}`}>
                  {[35, 52, 40, 70, 85, 60, 45, 30].map((h, i) => (
                    <div key={i} className="flex-1 bg-blue-600 rounded-t opacity-80" style={{ height: `${h}%` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= LOCAUX ================= */}
        <section className={`border-t ${t.borderSoft} py-24 px-6`}>
          <div className="max-w-6xl mx-auto">
            <div className="max-w-xl mb-14">
              <div className="text-xs font-mono uppercase tracking-widest text-blue-600 mb-4">Zones protégées</div>
              <h2 className="text-3xl font-bold tracking-tight">Un système, tous vos types de locaux.</h2>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
              {locaux.map((l) => {
                const Icon = l.icon
                return (
                  <div key={l.title} className={`${t.bgPanel} border ${t.borderSoft} rounded-xl p-6`}>
                    <Icon className="w-6 h-6 text-blue-600 mb-4" strokeWidth={1.6} />
                    <h3 className="font-bold text-sm mb-1.5">{l.title}</h3>
                    <p className={`text-xs ${t.textMuted}`}>{l.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className={`border-t ${t.borderSoft} py-10 px-6`}>
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <div className="font-bold text-sm leading-none">AccesCtrl</div>
                <div className={`font-mono text-[10px] ${t.textFaint} mt-0.5`}>Contrôle d'accès</div>
              </div>
            </div>
            <ul className="flex flex-wrap gap-6">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className={`text-xs ${t.textMuted} hover:text-blue-600`}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className={`flex flex-wrap justify-between gap-3 mt-8 pt-6 border-t ${t.borderSoft} font-mono text-[11px] ${t.textFaint}`}>
            <span>© 2026 GARDIA — SYSTÈME DE CONTRÔLE D'ACCÈS CONNECTÉ</span>
            <button onClick={resetToLight} className="hover:text-blue-600 underline underline-offset-2">
              Réinitialiser en mode clair
            </button>
          </div>
        </div>
      </footer>
    </div>
  )
}