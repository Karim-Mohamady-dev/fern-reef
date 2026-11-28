import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowCounterClockwise,
  Check,
  Copy,
  Drop,
  Fish,
  HandTap,
  Heart,
  Leaf,
  Sparkle,
  Waves,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

type CoralKind = 'branch' | 'fan' | 'tube' | 'brain'
type Coral = { id: number; x: number; y: number; kind: CoralKind; color: string; scale: number }
type Ripple = { id: number; x: number; y: number }
type Freq = 'once' | 'monthly'

const STORAGE_KEY = 'fern-reef-progress'
const NAME_KEY = 'fern-reef-card-name'
const KINDS: CoralKind[] = ['branch', 'fan', 'tube', 'brain']
const PALETTE = ['#fb7185', '#f472b6', '#fb923c', '#facc15', '#a78bfa', '#34d399', '#f97316']
const FISH_COLORS = ['#fb923c', '#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#34d399']
const TIERS = [5, 15, 30, 50]
const MAX_CORALS = 80

const STAGE_GRADIENTS = [
  'linear-gradient(180deg, #9db8c4 0%, #7d9aa8 45%, #5d7d8c 100%)',
  'linear-gradient(180deg, #6fb3c4 0%, #3f93a8 45%, #2a6f84 100%)',
  'linear-gradient(180deg, #38bdf8 0%, #0e7490 50%, #155e75 100%)',
  'linear-gradient(180deg, #22d3ee 0%, #0891b2 45%, #0e7490 75%, #164e63 100%)',
]
const STAGE_BAR = ['#94a3b8', '#5eead4', '#22d3ee', '#34d399']
const STAGE_KEYS = ['stageBleached', 'stageRecovering', 'stageThriving', 'stageFlourishing']
const STAGE_DESC_KEYS = ['stageDescBleached', 'stageDescRecovering', 'stageDescThriving', 'stageDescFlourishing']

const CREATURES = [1, 2, 3, 4, 5, 6] as const
const CREATURE_COLORS = ['#fb923c', '#34d399', '#f472b6', '#facc15', '#94a3b8', '#a78bfa']

function loadProgress(): { taps: number; corals: Coral[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { taps: 0, corals: [] }
    const parsed = JSON.parse(raw) as { taps?: number; corals?: Coral[] }
    return {
      taps: typeof parsed.taps === 'number' ? parsed.taps : 0,
      corals: Array.isArray(parsed.corals) ? parsed.corals : [],
    }
  } catch {
    return { taps: 0, corals: [] }
  }
}

function loadName(): string {
  try {
    return localStorage.getItem(NAME_KEY) || ''
  } catch {
    return ''
  }
}

function CoralSvg({ kind, color }: { kind: CoralKind; color: string }) {
  if (kind === 'branch') {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <path d="M50 98 Q46 70 50 45 M50 80 Q34 62 26 44 M50 72 Q66 54 74 38 M50 60 Q40 44 36 28 M50 55 Q60 40 64 24" stroke={color} strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="26" cy="42" r="6" fill={color} /><circle cx="74" cy="36" r="6" fill={color} />
        <circle cx="36" cy="26" r="6" fill={color} /><circle cx="64" cy="22" r="6" fill={color} />
        <circle cx="50" cy="43" r="6" fill={color} />
      </svg>
    )
  }
  if (kind === 'fan') {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <path d="M50 98 L50 55 M50 70 Q28 66 18 46 M50 70 Q72 66 82 46 M50 58 Q36 48 30 30 M50 58 Q64 48 70 30 M50 52 Q50 34 50 20" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M18 46 Q30 22 50 18 Q70 22 82 46 Q66 34 50 34 Q34 34 18 46 Z" fill={color} opacity="0.85" />
      </svg>
    )
  }
  if (kind === 'tube') {
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <rect x="22" y="52" width="14" height="46" rx="7" fill={color} />
        <rect x="43" y="34" width="14" height="64" rx="7" fill={color} />
        <rect x="64" y="58" width="14" height="40" rx="7" fill={color} />
        <circle cx="29" cy="52" r="7" fill="#fff" opacity="0.35" />
        <circle cx="50" cy="34" r="7" fill="#fff" opacity="0.35" />
        <circle cx="71" cy="58" r="7" fill="#fff" opacity="0.35" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <path d="M12 98 Q10 62 50 58 Q90 62 88 98 Z" fill={color} />
      <path d="M24 82 Q30 70 42 72 M44 78 Q50 66 62 70 M62 80 Q70 70 80 74 M30 92 Q40 84 52 88 M56 90 Q66 82 78 86" stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.5" strokeLinecap="round" />
    </svg>
  )
}

function FishSvg({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 50" className="h-full w-full" aria-hidden="true">
      <path d="M15 25 L2 8 L8 25 L2 42 Z" fill={color} />
      <ellipse cx="55" cy="25" rx="34" ry="20" fill={color} />
      <path d="M40 12 Q55 25 40 38" stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.6" />
      <circle cx="76" cy="20" r="4" fill="#0b2e3d" />
    </svg>
  )
}

function CreatureGlyph({ id, color }: { id: number; color: string }) {
  if (id === 2) {
    return (
      <svg viewBox="0 0 100 60" className="h-12 w-16" aria-hidden="true">
        <ellipse cx="50" cy="34" rx="30" ry="20" fill={color} />
        <circle cx="82" cy="28" r="10" fill={color} />
        <circle cx="85" cy="25" r="2" fill="#0b2e3d" />
        <path d="M26 44 L14 54 M34 50 L26 60 M66 50 L74 60 M74 44 L86 54" stroke={color} strokeWidth="5" strokeLinecap="round" />
        <path d="M40 22 Q50 14 60 22" stroke="#fff" strokeWidth="3" fill="none" opacity="0.6" />
      </svg>
    )
  }
  if (id === 3) {
    return (
      <svg viewBox="0 0 100 60" className="h-12 w-16" aria-hidden="true">
        <path d="M50 58 Q46 36 50 16 M50 44 Q36 32 30 18 M50 40 Q64 28 70 14" stroke={color} strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="30" cy="16" r="6" fill={color} /><circle cx="70" cy="12" r="6" fill={color} /><circle cx="50" cy="14" r="6" fill={color} />
      </svg>
    )
  }
  if (id === 5) {
    return (
      <svg viewBox="0 0 100 60" className="h-12 w-16" aria-hidden="true">
        <path d="M8 38 Q35 12 62 26 Q84 36 92 22 L96 34 Q78 52 52 46 Q26 40 8 38 Z" fill={color} />
        <path d="M52 26 L58 8 L64 26 Z" fill={color} />
        <circle cx="82" cy="30" r="3" fill="#0b2e3d" />
      </svg>
    )
  }
  if (id === 6) {
    return (
      <svg viewBox="0 0 100 60" className="h-12 w-16" aria-hidden="true">
        <circle cx="50" cy="24" r="20" fill={color} />
        <path d="M34 40 Q30 54 36 56 M44 42 Q42 56 48 56 M56 42 Q58 56 52 56 M66 40 Q70 54 64 56" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="43" cy="22" r="3" fill="#0b2e3d" /><circle cx="57" cy="22" r="3" fill="#0b2e3d" />
      </svg>
    )
  }
  if (id === 4) {
    return (
      <svg viewBox="0 0 100 60" className="h-12 w-16" aria-hidden="true">
        <path d="M62 8 Q78 22 66 36 Q56 46 44 40 Q34 34 40 24 Q46 14 62 8 Z" fill={color} />
        <circle cx="66" cy="16" r="3" fill="#0b2e3d" />
        <path d="M48 40 Q40 50 48 56" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <span className="block h-12 w-16"><FishSvg color={color} /></span>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [progress, setProgress] = useState(loadProgress)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [name, setName] = useState(loadName)
  const [copied, setCopied] = useState(false)
  const [freq, setFreq] = useState<Freq>('once')
  const [tier, setTier] = useState<number | null>(15)
  const [donation, setDonation] = useState<{ ref: string; amount: number; freq: Freq } | null>(null)
  const [donateError, setDonateError] = useState(false)
  const [creature, setCreature] = useState<number>(1)
  const [confirmReset, setConfirmReset] = useState(false)
  const idRef = useRef(1)

  const taps = progress.taps
  const corals = progress.corals
  const health = Math.min(100, taps * 2)
  const stage = health < 25 ? 0 : health < 50 ? 1 : health < 75 ? 2 : 3
  const fishCount = Math.floor(taps / 3)
  const fishShown = Math.min(fishCount, 12)
  const tapsToNext = stage === 3 ? 0 : Math.ceil((25 * (stage + 1) - health) / 2)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('fern-reef-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // storage unavailable
    }
  }, [progress])

  useEffect(() => {
    try {
      localStorage.setItem(NAME_KEY, name)
    } catch {
      // storage unavailable
    }
  }, [name])

  function handleTap(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(22, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100))
    plantCoral(x, y)
  }

  function plantCoral(x: number, y: number) {
    const id = idRef.current++
    const newCoral: Coral = {
      id,
      x,
      y,
      kind: KINDS[taps % KINDS.length],
      color: PALETTE[taps % PALETTE.length],
      scale: 0.7 + ((taps * 37) % 40) / 100,
    }
    setRipples((r) => [...r.slice(-5), { id, x, y }])
    window.setTimeout(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 900)
    setProgress((p) => ({
      taps: p.taps + 1,
      corals: [...p.corals, newCoral].slice(-MAX_CORALS),
    }))
  }

  function handleReset() {
    setProgress({ taps: 0, corals: [] })
    setConfirmReset(false)
  }

  function handleDonate() {
    if (tier === null) {
      setDonateError(true)
      return
    }
    setDonateError(false)
    const ref = 'FERN-' + String(1000 + ((taps * 7 + tier * 13) % 9000))
    setDonation({ ref, amount: tier, freq })
  }

  async function handleCopyCard() {
    const text = t('brand') + ' — ' + t('cardMember') + ': ' + (name.trim() || t('cardEmptyName')) + ' | ' + t('cardHealth') + ': ' + health + '% | ' + t('cardCorals') + ': ' + corals.length + ' | ' + t('cardTaps') + ': ' + taps
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const tierNoteKey: Record<number, string> = { 5: 'tier5Note', 15: 'tier15Note', 30: 'tier30Note', 50: 'tier50Note' }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-cyan-900/10 bg-[#eaf6f8]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-cyan-700 text-white"><Waves size={22} weight="bold" /></span>
            <span className="leading-tight">
              <span className="block font-display text-2xl font-bold text-cyan-900">{t('brand')}</span>
              <span className="block text-[11px] font-semibold tracking-wide text-cyan-700/70 uppercase">{t('brandTag')}</span>
            </span>
          </a>
          <nav className="hidden items-center gap-5 text-sm font-semibold text-cyan-900/80 md:flex">
            <a href="#reef" className="hover:text-cyan-700">{t('navReef')}</a>
            <a href="#guide" className="hover:text-cyan-700">{t('navGuide')}</a>
            <a href="#donate" className="hover:text-cyan-700">{t('navDonate')}</a>
            <a href="#card" className="hover:text-cyan-700">{t('navCard')}</a>
            <a href="#how" className="hover:text-cyan-700">{t('navHow')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800 sm:block">{t('demo')}</span>
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border border-cyan-800/20 bg-white px-3 py-1.5 text-sm font-bold text-cyan-900 hover:bg-cyan-50"
              aria-label="Switch language"
            >
              {lang === 'en' ? 'عربي' : 'English'}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-10 pb-6 text-center md:pt-16">
          <p className="text-xs font-bold tracking-[0.2em] text-cyan-700 uppercase">{t('heroEyebrow')}</p>
          <h1 className="mx-auto mt-3 max-w-3xl font-display text-4xl leading-tight font-bold text-cyan-950 md:text-6xl">{t('heroTitle')}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-cyan-900/75 md:text-lg">{t('heroSub')}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a href="#reef" className="inline-flex items-center gap-2 rounded-full bg-cyan-700 px-6 py-3 font-bold text-white shadow-lg shadow-cyan-700/25 hover:bg-cyan-800">
              <HandTap size={20} weight="bold" /> {t('heroTapCta')}
            </a>
            <a href="#card" className="inline-flex items-center gap-2 rounded-full border-2 border-cyan-700 bg-white px-6 py-3 font-bold text-cyan-800 hover:bg-cyan-50">
              <Sparkle size={20} weight="bold" /> {t('heroCardCta')}
            </a>
          </div>
          <p className="mt-4 text-sm text-cyan-900/60">{t('heroHint')}</p>
        </section>

        {/* Reef */}
        <section id="reef" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl font-bold text-cyan-950">{t('reefTitle')}</h2>
              <p className="mt-1 text-sm text-cyan-900/70">{t('reefSub')}</p>
            </div>
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-800/20 bg-white px-4 py-2 text-sm font-bold text-cyan-800 hover:bg-cyan-50"
            >
              <ArrowCounterClockwise size={16} weight="bold" /> {t('resetReef')}
            </button>
          </div>

          {/* Health meter */}
          <div className="mb-4 rounded-3xl border border-cyan-900/10 bg-white p-4 shadow-sm md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart size={20} weight="fill" style={{ color: STAGE_BAR[stage] }} />
                <span className="font-bold text-cyan-950">{t('reefHealth')}</span>
                <span className="rounded-full px-3 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: STAGE_BAR[stage] }}>{t(STAGE_KEYS[stage])}</span>
              </div>
              <span className="text-2xl font-extrabold text-cyan-950">{health}%</span>
            </div>
            <div className="mt-3 h-4 overflow-hidden rounded-full bg-cyan-950/10">
              <div className="h-full rounded-full transition-all duration-700" style={{ width: health + '%', backgroundColor: STAGE_BAR[stage] }} />
            </div>
            <div className="mt-2 flex justify-between text-[11px] font-bold text-cyan-900/60">
              {STAGE_KEYS.map((k, i) => (
                <span key={k} className={i === stage ? 'text-cyan-800' : ''}>{t(k)}</span>
              ))}
            </div>
            <p className="mt-3 text-sm text-cyan-900/75">{t(STAGE_DESC_KEYS[stage])}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-cyan-900/80">
              <span><HandTap className="me-1 inline" size={16} /> {t('tapsLabel')}: {taps}</span>
              <span><Leaf className="me-1 inline" size={16} /> {t('coralsLabel')}: {corals.length}</span>
              <span><Fish className="me-1 inline" size={16} /> {t('fishLabel')}: {fishCount}</span>
              <span className="text-cyan-700">{stage === 3 ? t('maxHealth') : tapsToNext + ' ' + t('nextStage')}</span>
            </div>
          </div>

          {/* Interactive reef scene */}
          <div
            role="button"
            tabIndex={0}
            aria-label={t('tapPrompt')}
            onClick={handleTap}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); plantCoral(20 + Math.random() * 60, 55 + Math.random() * 30) } }}
            className="coral-transition relative h-[460px] cursor-pointer overflow-hidden rounded-3xl shadow-xl select-none md:h-[540px]"
            style={{ background: STAGE_GRADIENTS[stage] }}
          >
            {/* light rays */}
            <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.35) 42%, transparent 55%, rgba(255,255,255,0.25) 68%, transparent 80%)' }} />
            {/* bubbles */}
            {Array.from({ length: 9 }).map((_, i) => (
              <span
                key={i}
                className="bubble pointer-events-none absolute bottom-6 rounded-full border-2 border-white/60 bg-white/20"
                style={{ left: (6 + i * 11) + '%', width: 8 + (i % 3) * 5, height: 8 + (i % 3) * 5, animationDelay: (i * 0.7) + 's', animationDuration: (4 + (i % 3)) + 's' }}
              />
            ))}
            {/* swimming fish */}
            {Array.from({ length: fishShown }).map((_, i) => (
              <div
                key={i}
                className={'pointer-events-none absolute ' + (i % 2 === 0 ? 'fish-swim' : 'fish-swim-rev')}
                style={{ top: (10 + ((i * 13) % 55)) + '%', width: 54 + (i % 3) * 12, height: 28 + (i % 3) * 6, animationDuration: (16 + i * 2.5) + 's', animationDelay: (-i * 5) + 's' }}
              >
                <FishSvg color={FISH_COLORS[i % FISH_COLORS.length]} />
              </div>
            ))}
            {/* bleached base corals — fade as the reef recovers */}
            <div className="pointer-events-none absolute bottom-0 left-0 h-40 w-full" style={{ opacity: Math.max(0.15, 1 - health / 130) }}>
              <svg viewBox="0 0 800 120" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                <path d="M40 120 Q36 70 60 40 M60 90 Q44 66 34 44 M60 80 Q78 58 88 38" stroke="#cbd5e1" strokeWidth="8" fill="none" strokeLinecap="round" />
                <path d="M700 120 Q706 66 682 36 M682 88 Q664 62 652 42 M682 78 Q700 56 712 36" stroke="#cbd5e1" strokeWidth="8" fill="none" strokeLinecap="round" />
                <path d="M380 120 Q380 84 360 60 Q400 70 420 50" stroke="#e2e8f0" strokeWidth="7" fill="none" strokeLinecap="round" />
                <ellipse cx="200" cy="112" rx="70" ry="14" fill="#e2e8f0" />
                <ellipse cx="560" cy="114" rx="80" ry="12" fill="#e2e8f0" />
              </svg>
            </div>
            {/* sand */}
            <div className="pointer-events-none absolute bottom-0 left-0 h-10 w-full" style={{ background: 'linear-gradient(180deg, rgba(253,230,180,0.9), rgba(214,178,110,0.95))', borderRadius: '50% 50% 0 0 / 100% 100% 0 0' }} />
            {/* planted corals */}
            {corals.map((c) => (
              <div
                key={c.id}
                className="pop-in sway pointer-events-none absolute"
                style={{ left: c.x + '%', top: c.y + '%', width: 56 * c.scale, height: 56 * c.scale, transform: 'translate(-50%, -92%)' }}
              >
                <CoralSvg kind={c.kind} color={c.color} />
              </div>
            ))}
            {/* tap ripples */}
            {ripples.map((r) => (
              <span key={r.id} className="float-plus pointer-events-none absolute text-lg font-extrabold text-white drop-shadow" style={{ left: r.x + '%', top: r.y + '%' }}>+1</span>
            ))}
            {/* prompt chip */}
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2">
              <span className="bob inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-sm font-bold text-cyan-900 shadow">
                <HandTap size={18} weight="bold" /> {t('tapPrompt')}
              </span>
            </div>
          </div>
          <p className="mt-3 text-center text-sm text-cyan-900/60">
            <Drop className="me-1 inline" size={15} /> {t('heroHint')}
          </p>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="text-center font-display text-3xl font-bold text-cyan-950">{t('howTitle')}</h2>
          <p className="mt-2 text-center text-cyan-900/70">{t('howSub')}</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { n: '1', icon: <HandTap size={26} weight="bold" />, title: t('how1Title'), body: t('how1Body') },
              { n: '2', icon: <Leaf size={26} weight="bold" />, title: t('how2Title'), body: t('how2Body') },
              { n: '3', icon: <Sparkle size={26} weight="bold" />, title: t('how3Title'), body: t('how3Body') },
            ].map((s) => (
              <article key={s.n} className="fade-up rounded-3xl border border-cyan-900/10 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-700 text-white">{s.icon}</span>
                  <span className="font-display text-3xl font-bold text-cyan-200">{s.n}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-cyan-950">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cyan-900/75">{s.body}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 flex justify-center">
            <ArrowDown size={24} className="text-cyan-700/50" />
          </div>
        </section>

        {/* Marine life guide */}
        <section id="guide" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="text-center font-display text-3xl font-bold text-cyan-950">{t('guideTitle')}</h2>
          <p className="mt-2 text-center text-cyan-900/70">{t('guideSub')}</p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CREATURES.map((id) => (
              <button
                key={id}
                onClick={() => setCreature(id)}
                className={'rounded-3xl border-2 bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 ' + (creature === id ? 'border-cyan-600 ring-2 ring-cyan-300' : 'border-cyan-900/10')}
              >
                <span className="mx-auto grid h-20 place-items-center rounded-2xl" style={{ backgroundColor: CREATURE_COLORS[id - 1] + '22' }}>
                  <CreatureGlyph id={id} color={CREATURE_COLORS[id - 1]} />
                </span>
                <span className="mt-3 block text-sm font-bold text-cyan-950">{t('creature' + id + 'Name')}</span>
                <span className="mt-1 block text-xs text-cyan-900/60">{t('creature' + id + 'Status')}</span>
              </button>
            ))}
          </div>
          <article key={creature} className="fade-up mx-auto mt-6 max-w-3xl rounded-3xl border border-cyan-900/10 bg-white p-6 shadow-sm md:p-8">
            <div className="flex items-center gap-4">
              <span className="grid h-16 w-20 shrink-0 place-items-center rounded-2xl" style={{ backgroundColor: CREATURE_COLORS[creature - 1] + '22' }}>
                <CreatureGlyph id={creature} color={CREATURE_COLORS[creature - 1]} />
              </span>
              <div>
                <h3 className="font-display text-2xl font-bold text-cyan-950">{t('creature' + creature + 'Name')}</h3>
                <p className="text-sm font-semibold text-cyan-700">{t('creature' + creature + 'Status')}</p>
              </div>
            </div>
            <p className="mt-4 leading-relaxed text-cyan-900/80">{t('creature' + creature + 'Fact')}</p>
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-2xl bg-cyan-50 p-3">
                <dt className="font-bold text-cyan-800">{t('guideHabitat')}</dt>
                <dd className="mt-1 text-cyan-900/80">{t('creature' + creature + 'Habitat')}</dd>
              </div>
              <div className="rounded-2xl bg-cyan-50 p-3">
                <dt className="font-bold text-cyan-800">{t('guideDiet')}</dt>
                <dd className="mt-1 text-cyan-900/80">{t('creature' + creature + 'Diet')}</dd>
              </div>
            </dl>
          </article>
          <p className="mt-4 text-center text-sm text-cyan-900/60">{t('guideTapHint')}</p>
        </section>

        {/* Donate */}
        <section id="donate" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <div className="rounded-3xl bg-cyan-900 p-6 text-white shadow-xl md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-bold">{t('donateTitle')}</h2>
                <p className="mt-2 max-w-xl text-cyan-100/85">{t('donateSub')}</p>
              </div>
              <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-extrabold text-amber-950">{t('demo')}</span>
            </div>

            <div className="mt-6 inline-flex rounded-full bg-cyan-950/60 p-1">
              <button
                onClick={() => setFreq('once')}
                className={'rounded-full px-5 py-2 text-sm font-bold ' + (freq === 'once' ? 'bg-white text-cyan-900' : 'text-cyan-100')}
              >
                {t('donateOnce')}
              </button>
              <button
                onClick={() => setFreq('monthly')}
                className={'rounded-full px-5 py-2 text-sm font-bold ' + (freq === 'monthly' ? 'bg-white text-cyan-900' : 'text-cyan-100')}
              >
                {t('donateMonthly')}
              </button>
            </div>
            <p className="mt-2 text-sm text-cyan-100/75">{freq === 'monthly' ? t('donateMonthlyNote') : t('donateOnceNote')}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {TIERS.map((amount) => (
                <button
                  key={amount}
                  onClick={() => { setTier(amount); setDonateError(false) }}
                  className={'rounded-3xl border-2 p-5 text-start transition ' + (tier === amount ? 'border-amber-300 bg-white text-cyan-950 shadow-lg' : 'border-white/25 bg-white/5 text-white hover:border-white/50')}
                >
                  <span className="block font-display text-3xl font-bold">${amount}{freq === 'monthly' && <span className="text-base font-semibold"> / {t('perMonth')}</span>}</span>
                  <span className={'mt-2 block text-sm ' + (tier === amount ? 'text-cyan-900/75' : 'text-cyan-100/80')}>{t(tierNoteKey[amount])}</span>
                </button>
              ))}
            </div>

            {donateError && <p className="mt-4 rounded-2xl bg-rose-500/20 px-4 py-3 text-sm font-bold text-rose-100">{t('donatePickTier')}</p>}

            {donation ? (
              <div className="fade-up mt-6 rounded-3xl bg-emerald-400/15 p-5 ring-1 ring-emerald-300/40">
                <p className="flex items-center gap-2 text-lg font-bold text-emerald-200">
                  <Check size={22} weight="bold" /> {t('donateThanks')}
                </p>
                <p className="mt-2 text-cyan-50">
                  ${donation.amount}{donation.freq === 'monthly' ? ' / ' + t('perMonth') : ''} · {t('donateRef')}: {donation.ref}
                </p>
                <button onClick={() => setDonation(null)} className="mt-4 rounded-full bg-white px-5 py-2 text-sm font-bold text-cyan-900 hover:bg-cyan-50">
                  {t('donateButton')}
                </button>
              </div>
            ) : (
              <button
                onClick={handleDonate}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-300 px-7 py-3 font-extrabold text-amber-950 shadow-lg hover:bg-amber-200"
              >
                <Heart size={20} weight="fill" /> {t('donateButton')}{tier !== null ? ' — $' + tier + (freq === 'monthly' ? ' / ' + t('perMonth') : '') : ''}
              </button>
            )}
            <p className="mt-4 text-xs text-cyan-100/60">{t('footerNote')}</p>
          </div>
        </section>

        {/* Stats */}
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-center font-display text-3xl font-bold text-cyan-950">{t('statsTitle')}</h2>
          <p className="mt-2 text-center text-cyan-900/70">{t('statsSub')}</p>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { value: t('stat1Value'), label: t('stat1Label') },
              { value: t('stat2Value'), label: t('stat2Label') },
              { value: t('stat3Value'), label: t('stat3Label') },
              { value: t('stat4Value'), label: t('stat4Label') },
            ].map((s) => (
              <div key={s.label} className="rounded-3xl border border-cyan-900/10 bg-white p-6 text-center shadow-sm">
                <p className="font-display text-3xl font-bold text-cyan-800 md:text-4xl">{s.value}</p>
                <p className="mt-2 text-sm font-semibold text-cyan-900/70">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-xs font-bold text-amber-700">{t('statsDemoNote')}</p>
        </section>

        {/* Reef card */}
        <section id="card" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="font-display text-3xl font-bold text-cyan-950">{t('cardTitle')}</h2>
              <p className="mt-2 text-cyan-900/70">{t('cardSub')}</p>
              <label htmlFor="card-name" className="mt-6 block text-sm font-bold text-cyan-950">{t('cardNameLabel')}</label>
              <input
                id="card-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('cardNamePlaceholder')}
                maxLength={40}
                className="mt-2 w-full rounded-2xl border border-cyan-900/20 bg-white px-4 py-3 text-cyan-950 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-300"
              />
              <p className="mt-2 text-xs text-cyan-900/60">{t('cardNameHint')}</p>
              <button
                onClick={handleCopyCard}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-cyan-700 px-6 py-3 font-bold text-white shadow-lg shadow-cyan-700/25 hover:bg-cyan-800"
              >
                {copied ? <Check size={20} weight="bold" /> : <Copy size={20} weight="bold" />}
                {copied ? t('cardCopied') : t('cardCopy')}
              </button>
            </div>
            {/* Card preview */}
            <div className="shimmer relative overflow-hidden rounded-3xl p-6 text-white shadow-xl md:p-8" style={{ background: 'linear-gradient(135deg, #0e7490, #0891b2 40%, #155e75 75%, #164e63)' }}>
              <div className="pointer-events-none absolute -top-10 -end-10 h-40 w-40 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-12 -start-8 h-44 w-44 rounded-full bg-white/10" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-display text-2xl font-bold"><Waves size={24} weight="bold" /> {t('brand')}</span>
                  <span className="rounded-full bg-amber-300 px-3 py-1 text-[11px] font-extrabold text-amber-950">{t('cardMember')}</span>
                </div>
                <p className="mt-8 font-display text-3xl font-bold break-words">{name.trim() || t('cardEmptyName')}</p>
                <p className="mt-1 text-sm text-cyan-100/80">{t('cardSince')}</p>
                <div className="mt-8 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-white/15 p-3">
                    <p className="text-2xl font-extrabold">{health}%</p>
                    <p className="mt-1 text-[11px] font-bold text-cyan-100/80">{t('cardHealth')}</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 p-3">
                    <p className="text-2xl font-extrabold">{corals.length}</p>
                    <p className="mt-1 text-[11px] font-bold text-cyan-100/80">{t('cardCorals')}</p>
                  </div>
                  <div className="rounded-2xl bg-white/15 p-3">
                    <p className="text-2xl font-extrabold">{taps}</p>
                    <p className="mt-1 text-[11px] font-bold text-cyan-100/80">{t('cardTaps')}</p>
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between text-xs text-cyan-100/80">
                  <span>{t('stageBleached')} → {t('stageFlourishing')}</span>
                  <span className="font-bold text-white">{t(STAGE_KEYS[stage])}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
                  <div className="h-full rounded-full bg-amber-300 transition-all duration-700" style={{ width: health + '%' }} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-cyan-900/10 bg-white/70">
        <div className="mx-auto max-w-6xl px-4 py-8 text-center">
          <p className="flex items-center justify-center gap-2 font-display text-xl font-bold text-cyan-900"><Waves size={22} weight="bold" /> {t('brand')}</p>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-cyan-900/70">{t('footerNote')}</p>
          <p className="mt-2 text-xs text-cyan-900/55">{t('footerSource')}</p>
          <p className="mt-2 text-xs text-cyan-900/55">{t('footerRights')}</p>
        </div>
      </footer>

      {/* Reset confirmation */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-cyan-950/60 p-4" role="dialog" aria-modal="true">
          <div className="fade-up w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-xl font-bold text-cyan-950">{t('resetReef')}</h3>
              <button onClick={() => setConfirmReset(false)} aria-label={t('close')} className="rounded-full p-1 text-cyan-900/60 hover:bg-cyan-50"><X size={20} weight="bold" /></button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-cyan-900/75">{t('resetConfirm')}</p>
            <div className="mt-5 flex gap-3">
              <button onClick={handleReset} className="flex-1 rounded-full bg-rose-600 px-4 py-2.5 font-bold text-white hover:bg-rose-700">{t('resetReef')}</button>
              <button onClick={() => setConfirmReset(false)} className="flex-1 rounded-full border border-cyan-900/20 px-4 py-2.5 font-bold text-cyan-900 hover:bg-cyan-50">{t('close')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
