'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import CatalogLab from '@/components/kimylab/catalog/Lab'
import { experiments } from '@/components/kimylab/catalog/experiments'
import KimyBackButton from '@/components/kimylab/KimyBackButton'
import KimyBrandLogo from '@/components/kimylab/KimyBrandLogo'
import KimyTransitionSplash, { KimySoundToggle } from '@/components/kimylab/KimyTransitionSplash'
import { playPop } from '@/components/kimylab/kimy-sound'
import PrecisionLab, { type PrecisionMode } from '@/components/kimylab/PrecisionLab'
import ZPeriodStudio from '@/components/kimylab/periodic/ZPeriodStudio'
import EquilibriumLabStudio from '@/components/kimylab/equilibrium/EquilibriumLabStudio'

export type DedicatedStudioId =
  | 'mix'
  | 'flame'
  | 'periodic'
  | 'solubility'
  | 'equation'
  | 'titration'
  | 'kesetimbangan'

const STUDIO_META: Record<
  DedicatedStudioId,
  { title: string; subtitle: string; accent: string }
> = {
  mix: {
    title: 'Studio Campur 3D',
    subtitle: 'Menyiapkan meja lab, gelas kimia, dan buret interaktif…',
    accent: '#0ea5e9',
  },
  flame: {
    title: 'Studio Bakar & Uji Nyala',
    subtitle: 'Menyalakan pembakar Bunsen dan menyiapkan garam logam…',
    accent: '#f97316',
  },
  periodic: {
    title: 'Tabel Periodik Interaktif',
    subtitle: 'Menyiapkan 118 unsur, model 3D, ion & 7 alat kimia…',
    accent: '#6366f1',
  },
  solubility: {
    title: 'Simulasi Kelarutan Garam',
    subtitle: 'Mengatur suhu, pengaduk magnet, dan larutan garam…',
    accent: '#0284c7',
  },
  equation: {
    title: 'Penyetara Reaksi Kimia',
    subtitle: 'Menyiapkan timbangan stoikiometri dan persamaan reaksi…',
    accent: '#d97706',
  },
  titration: {
    title: 'Game Titrasi & Misi STEM',
    subtitle: 'Menyiapkan buret presisi dan indikator fenolftalein…',
    accent: '#7c3aed',
  },
  kesetimbangan: {
    title: 'Virtual Lab Kesetimbangan Kimia',
    subtitle: 'Menyiapkan rak tabung Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ dan pembakar Bunsen…',
    accent: '#e05a2b',
  },
}

export default function StudioDedicatedView({ studioId }: { studioId: DedicatedStudioId }) {
  const router = useRouter()
  const meta = STUDIO_META[studioId]

  if (studioId === 'periodic') {
    return <ZPeriodStudio />
  }

  if (studioId === 'kesetimbangan') {
    return <EquilibriumLabStudio />
  }

  const catalog =
    studioId === 'flame' || studioId === 'equation'
      ? experiments.find((entry) => entry.id === studioId)
      : undefined

  const handleBack = () => {
    playPop(0.95)
    const hasSameOriginReferrer =
      typeof document !== 'undefined' &&
      typeof window !== 'undefined' &&
      document.referrer.startsWith(window.location.origin) &&
      window.history.length > 1
    if (hasSameOriginReferrer) {
      router.back()
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-(--canvas) text-(--ink)">
      <KimyTransitionSplash
        studioTitle={meta.title}
        subtitle={meta.subtitle}
        accentColor={meta.accent}
      />

      <header className="sticky top-0 z-30 border-b border-(--border) bg-(--header) px-4 py-2.5 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <KimyBackButton onClick={handleBack} ariaLabel="Kembali" title="Kembali" />
            <KimyBrandLogo href="/" compact onClick={() => playPop(0.95)} />
            <span className="hidden text-xs font-bold text-(--muted) md:inline">
              · {meta.title}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              onClick={() => playPop(0.95)}
              className="inline-flex items-center gap-1.5 rounded-full border border-(--border) bg-(--glass) px-3 py-1.5 text-xs font-extrabold text-(--cyan) transition hover:border-(--border-strong)"
            >
              <ArrowLeft size={14} /> Dashboard
            </Link>
            <KimySoundToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8">
        {catalog ? (
          <CatalogLab
            experiment={catalog}
            onBack={() => {
              playPop(0.9)
              window.location.assign('/dashboard')
            }}
          />
        ) : (
          <PrecisionLab
            mode={studioId as PrecisionMode}
            onBack={() => {
              playPop(0.9)
              window.location.assign('/dashboard')
            }}
          />
        )}
      </main>
    </div>
  )
}
