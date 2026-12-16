'use client'

import { useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  Atom,
  Beaker,
  BookOpen,
  Boxes,
  ChevronRight,
  Flame,
  GraduationCap,
  Leaf,
  RotateCw,
  Scale,
  TestTubes,
  Thermometer,
  Timer,
} from 'lucide-react'
import SectionHeader from '../SectionHeader'
import Lab from './Lab'
import { experiments, units, type Experiment } from './experiments'
import { xiExperiments, xiUnits, type XIExperiment } from './grade-xi'
import { xiiExperiments, xiiUnits, type XIIExperiment } from './grade-xii'

type CatalogExperiment = Experiment | XIExperiment | XIIExperiment

const icons: Record<CatalogExperiment['id'], typeof Atom> = {
  atom: Atom,
  flame: Flame,
  magnesium: Flame,
  mass: Scale,
  equation: Boxes,
  ratio: TestTubes,
  green: Leaf,
  'xi-flame': Flame,
  'xi-shape': Atom,
  'xi-limit': Scale,
  'xi-isomer': Boxes,
  'xi-thermal': Thermometer,
  'xi-calorimeter': Thermometer,
  'xi-concentration': Timer,
  'xi-surface': Timer,
  'xi-temperature': Thermometer,
  'xi-catalyst': Beaker,
  'xi-reversal': RotateCw,
  'xi-shift': TestTubes,
  'xii-indicator': TestTubes,
  'xii-buffer': Scale,
  'xii-titration': TestTubes,
  'xii-freezing': Thermometer,
  'xii-tyndall': Beaker,
  'xii-conductivity': Flame,
  'xii-redox': RotateCw,
  'xii-volta': Boxes,
  'xii-electrolysis': Beaker,
  'xii-functional': TestTubes,
  'xii-organic': Boxes,
  'xii-polymer': Atom,
  'xii-iodine': TestTubes,
  'xii-biuret': TestTubes,
}
function experimentsFor(group: string): readonly CatalogExperiment[] {
  if (group === 'SMA-XII') return xiiExperiments
  if (group === 'SMA-XI') return xiExperiments
  if (group === 'SMA-X') return experiments
  return []
}
const accents = [
  'text-[#89f0fa] bg-[#102e46] border-[#235774]',
  'text-[#c0b2ff] bg-[#2a214d] border-[#514581]',
  'text-[#8becbd] bg-[#123c39] border-[#286356]',
]
const schools = [
  { name: 'SMA', grades: ['X', 'XI', 'XII'] },
  { name: 'SMK', grades: ['X'] },
] as const

function LabArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 460 324"
      className="mx-auto w-full max-w-115 drop-shadow-[0_22px_25px_#0006]"
    >
      <defs>
        <linearGradient id="catalog-platform" x2="1" y2="1">
          <stop stopColor="#31537c" />
          <stop offset="1" stopColor="#1c274f" />
        </linearGradient>
        <linearGradient id="catalog-glass" x2="1" y2="1">
          <stop stopColor="#b7f8ff" stopOpacity=".43" />
          <stop offset="1" stopColor="#5ad4ff" stopOpacity=".11" />
        </linearGradient>
      </defs>
      <g strokeLinejoin="round">
        <path d="M27 217 231 123 433 217 230 313Z" fill="#070d22" opacity=".62" />
        <path d="M34 201 231 109 426 201 229 291Z" fill="url(#catalog-platform)" stroke="#6594bc" />
        <path d="M34 201 229 291V306L34 218Z" fill="#26395e" stroke="#416183" />
        <path d="M426 201 229 291V306L426 216Z" fill="#182849" stroke="#416183" />
        <g fill="none" stroke="#5b85ae" opacity=".47">
          <path d="m72 183 197 89m-151-110 195 89m-147-112 195 89m-151-110 194 90m-332 10 198-91m-151 113 197-91m-148 113 196-90m-151 111 196-90" />
        </g>
        <path
          d="m49 211 55 25m247 0 57-26"
          stroke="#71ecfa"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="m105 209 70-35 63 29-71 35Z" fill="#879ed3" stroke="#a9bded" />
        <path
          d="m105 209 62 29v13l-62-29Zm62 29 71-35v13l-71 35Z"
          fill="#435986"
          stroke="#7c99bf"
        />
        <path d="m185 237 24-12v6l-24 12Z" fill="#83f5cc" />
        <ellipse cx="175" cy="194" rx="40" ry="14" fill="#121d43" opacity=".6" />
        <path
          d="M158 89h31v43l30 49q8 14-9 21-35 13-70-1-14-7-6-21l24-48Z"
          fill="url(#catalog-glass)"
          stroke="#a4ebff"
          strokeWidth="2"
        />
        <path
          d="M146 163q23-10 56 0l14 23q4 9-10 13-33 9-62-2-9-4-5-13Z"
          fill="#52f1e6"
          opacity=".73"
        />
        <path d="M146 163q23-10 56 0-28 14-56 0Z" fill="#a5fff6" opacity=".8" />
        <ellipse
          cx="173.5"
          cy="89"
          rx="16"
          ry="5"
          fill="#28416a"
          stroke="#a4ebff"
          strokeWidth="2"
        />
        <path
          d="M165 101v32l-15 31"
          fill="none"
          stroke="#e0fcff"
          strokeLinecap="round"
          opacity=".59"
        />
        <path d="m259 208 62-31 54 24-62 32Z" fill="#8e80c9" stroke="#bdb2ef" />
        <path
          d="m259 208 54 25v13l-54-25Zm54 25 62-32v13l-62 32Z"
          fill="#4d417a"
          stroke="#897abc"
        />
        <path
          d="M325 143v60q0 10 12 10t12-10v-60"
          fill="#b0a0ff"
          fillOpacity=".3"
          stroke="#d6caff"
          strokeWidth="2"
        />
        <path d="M328 174v29q0 7 9 7t9-7v-29" fill="#b0a0ff" />
        <ellipse cx="337" cy="143" rx="13" ry="4" fill="#403872" stroke="#d6caff" />
        <path
          d="M285 135v59q0 10 12 10t12-10v-59"
          fill="#77def8"
          fillOpacity=".32"
          stroke="#a4ebff"
          strokeWidth="2"
        />
        <path d="M288 159v35q0 7 9 7t9-7v-35" fill="#55dff6" />
        <ellipse cx="297" cy="135" rx="13" ry="4" fill="#294673" stroke="#a4ebff" />
        <path d="M243 42v79m-39-40h79" stroke="#7c9ccc" strokeDasharray="2 5" />
        <g transform="translate(243 81)" fill="none" stroke="#97b8ff" strokeWidth="1.5">
          <ellipse rx="49" ry="15" transform="rotate(-25)" />
          <ellipse rx="49" ry="15" transform="rotate(34)" />
          <ellipse rx="49" ry="15" transform="rotate(92)" />
          <circle r="7" fill="#c3b5ff" stroke="#e7e0ff" />
          <circle cx="43" cy="-20" r="4" fill="#78f0fa" />
          <circle cx="0" cy="47" r="4" fill="#78f0fa" />
        </g>
        <g fill="#aeefff">
          <circle cx="170" cy="66" r="4" />
          <circle cx="182" cy="51" r="2.5" />
          <circle cx="157" cy="48" r="2" />
          <path
            d="M356 90v16m-8-8h16M114 125v14m-7-7h14"
            stroke="#aeefff"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  )
}

export default function Catalog() {
  const [group, setGroup] = useState('SMA-X')
  const [filter, setFilter] = useState<number | null>(null)
  const [experiment, setExperiment] = useState<CatalogExperiment | null>(null)
  const [school, grade] = group.split('-')
  const isXI = group === 'SMA-XI'
  const isXII = group === 'SMA-XII'
  const entries = experimentsFor(group)
  const chapters = isXII ? xiiUnits : isXI ? xiUnits : units
  const visible = filter === null ? entries : entries.filter((entry) => entry.unit === filter)

  function pickGroup(value: string) {
    setGroup(value)
    setExperiment(null)
    setFilter(null)
  }

  return (
    <>
      <SectionHeader label="KATALOG PERCOBAAN" />

      <main className="mx-auto max-w-320 px-4 pt-7 pb-16 sm:px-8 sm:pt-10">
        <div className="relative isolate grid overflow-hidden rounded-3xl border border-(--border-strong) bg-(--inset) bg-[radial-gradient(ellipse_at_80%_36%,var(--hero-violet-glow),transparent_65%),radial-gradient(ellipse_at_15%_20%,var(--hero-aqua-glow),transparent_82%)] md:grid-cols-[1.25fr_1fr]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-35 [background-image:radial-gradient(#90aef0_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_right,transparent,#000)]"
          />
          <div className="z-10 self-center px-5 pt-8 pb-2 sm:px-10 md:py-10 lg:px-12">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-(--border-strong) bg-(--accent-soft) px-3 py-1.5 font-mono text-[10px] tracking-wider text-(--cyan) sm:text-xs">
              <Beaker size={14} aria-hidden="true" /> LAB KIMIA · KURIKULUM MERDEKA
            </p>
            <h1 className="font-(--showcase-face) text-[clamp(1.55rem,4vw,3.25rem)] leading-[1.36] tracking-[-0.035em]">
              KATALOG
              <br />
              <span className="brand-lab">PERCOBAAN</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-(--muted) sm:text-base">
              Rakit molekul, bandingkan hasil reaksi, dan uji prediksi di meja lab 3D. Pilih materi
              Kimia SMA Kelas X (Fase E), XI, atau XII (Fase F).
            </p>
            <a href="#pilih-kelas" className="button primary mt-5">
              Jelajahi percobaan <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <div className="self-center px-5 pt-1 pb-3 sm:px-8 md:pt-4">
            <LabArt />
          </div>
        </div>

        <div
          id="pilih-kelas"
          className="mt-7 grid scroll-mt-5 items-start gap-5 lg:mt-9 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-7"
        >
          <aside className="rounded-2xl border border-(--border) bg-(--glass) px-4 py-4">
            <p className="mb-3 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-wider text-(--muted)">
              <GraduationCap size={17} className="text-(--cyan)" aria-hidden="true" /> PILIH JENJANG
              & KELAS
            </p>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              {schools.map((item) => (
                <details
                  key={item.name}
                  open
                  className="group rounded-xl border border-(--border) bg-(--inset)"
                >
                  <summary className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-extrabold [&::-webkit-details-marker]:hidden">
                    {item.name}
                    <ChevronRight
                      size={15}
                      aria-hidden="true"
                      className="text-(--muted) group-open:rotate-90"
                    />
                  </summary>
                  <div className="grid gap-1 px-1.5 pb-1.5">
                    {item.grades.map((value) => {
                      const key = `${item.name}-${value}`
                      const count = experimentsFor(key).length
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={group === key}
                          className={`flex min-h-9 items-center justify-between gap-1 rounded-lg px-2 text-left text-xs font-semibold sm:px-2.5 sm:text-sm ${group === key ? 'bg-(--accent-soft) text-(--cyan) ring-1 ring-inset ring-(--border-strong)' : 'text-(--muted) hover:bg-(--accent-soft) hover:text-(--ink)'}`}
                          onClick={() => pickGroup(key)}
                        >
                          Kelas {value}
                          {count > 0 && (
                            <span className="rounded bg-(--accent-soft) px-1.5 py-0.5 font-mono text-[10px]">
                              {count}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </details>
              ))}
            </div>
          </aside>

          <div className="min-w-0">
            <p className="mb-2 flex items-center gap-2 font-mono text-[11px] tracking-wider text-(--muted)">
              {school} <ChevronRight size={12} aria-hidden="true" /> KELAS {grade}
            </p>
            {experiment ? (
              <Lab key={experiment.id} experiment={experiment} onBack={() => setExperiment(null)} />
            ) : entries.length > 0 ? (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-(--rounded) text-3xl font-black tracking-tight sm:text-4xl">
                      Kimia Kelas {grade}
                    </h2>
                    <p className="mt-1 text-sm text-(--muted)">
                      {isXII
                        ? 'Fase F · Larutan, elektrokimia, gugus fungsi, dan makromolekul'
                        : isXI
                          ? 'Fase F · Tujuh bab kimia, dari atom hingga kesetimbangan'
                          : 'Fase E · Praktikum buku, model 3D, dan studi kasus'}
                    </p>
                  </div>
                  <span className="rounded-lg border border-(--border) bg-(--accent-soft) px-3 py-1.5 font-mono text-[11px] font-semibold text-(--cyan)">
                    {visible.length} SIMULASI
                  </span>
                </div>
                <div
                  role="group"
                  aria-label="Saring berdasarkan bab"
                  className="mt-4 flex flex-wrap gap-2"
                >
                  {['Semua bab', ...chapters.map((unit) => unit.name)].map((label, index) => {
                    const next = index === 0 ? null : index - 1
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={filter === next}
                        onClick={() => setFilter(next)}
                        className={`min-h-9 rounded-full border px-3 text-xs font-bold transition hover:border-(--cyan) ${filter === next ? 'border-(--cyan) bg-(--accent-soft) text-(--cyan)' : 'border-(--border) text-(--muted)'}`}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {visible.map((entry) => {
                    const Icon = icons[entry.id]
                    return (
                      <article
                        key={entry.id}
                        className="flex flex-col rounded-2xl border border-(--border) bg-(--glass) p-3 transition hover:border-(--border-strong)"
                      >
                        <div
                          className={`relative mb-3 flex h-25 items-end justify-between overflow-hidden rounded-xl border p-3 ${accents[entry.unit % accents.length]}`}
                        >
                          <span className="z-10 rounded border border-current/30 bg-black/20 px-1.5 py-0.5 font-mono text-[10px] tracking-wider">
                            BAB {chapters[entry.unit].chapter}
                          </span>
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 opacity-30 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:13px_13px]"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-4 right-5 grid size-16 -rotate-12 place-items-center rounded-2xl border border-current/45 bg-black/25 shadow-[4px_6px_0_#0004]"
                          >
                            <Icon size={35} strokeWidth={1.6} />
                          </span>
                        </div>
                        <p className="font-mono text-[10px] font-semibold text-(--cyan)">
                          {entry.kind} · {entry.source}
                        </p>
                        <h3 className="mt-1 font-(--rounded) text-lg font-black leading-tight">
                          {entry.title}
                        </h3>
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-(--muted)">
                          {entry.description}
                        </p>
                        <button
                          type="button"
                          onClick={() => setExperiment(entry)}
                          className="mt-4 flex w-full items-center justify-between rounded-lg border border-(--border) bg-(--inset) px-3 py-2 text-left text-xs font-extrabold hover:border-(--cyan) hover:text-(--cyan)"
                          aria-label={`Buka lab: ${entry.title}`}
                        >
                          Buka lab <ArrowUpRight size={16} aria-hidden="true" />
                        </button>
                      </article>
                    )
                  })}
                </div>
                <details className="group mt-5 rounded-2xl border border-(--border) bg-(--glass) p-4">
                  <summary className="flex items-center gap-2 text-sm font-extrabold [&::-webkit-details-marker]:hidden">
                    <BookOpen size={16} className="text-(--cyan)" aria-hidden="true" /> Pemetaan
                    materi buku{' '}
                    <ChevronRight
                      size={15}
                      aria-hidden="true"
                      className="ml-auto group-open:rotate-90"
                    />
                  </summary>
                  <div className="mt-4 grid gap-3">
                    {chapters.map((unit) => (
                      <div key={unit.chapter} className="rounded-lg bg-(--inset) p-3">
                        <p className="text-sm font-bold">
                          Bab {unit.chapter} · {unit.name}{' '}
                          <span className="font-normal text-(--muted)">· hlm. {unit.pages}</span>
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-(--muted)">
                          {unit.summary}
                        </p>
                      </div>
                    ))}
                    {isXII ? (
                      <p className="text-xs leading-relaxed text-(--muted)">
                        Sumber: Galuh Yuliani, Hanhan Dianhar, dan Aang Suhendar,{' '}
                        <cite>Kimia untuk SMA/MA Kelas XII</cite>, Pusat Perbukuan
                        Kemendikbudristek, 2022. Rujukan mengikuti halaman cetak. Adaptasi
                        mempertahankan tujuan pengamatan; model konsep bukan prosedur lab fisik.
                      </p>
                    ) : isXI ? (
                      <p className="text-xs leading-relaxed text-(--muted)">
                        Sumber: Munasprianto Ramli, Nanda Saridewi, Tiktik Mustika Budhi, dan Aang
                        Suhendar, <cite>Kimia untuk SMA/MA Kelas XI</cite>, Kemendikbudristek, 2022.
                        Nomor halaman mengikuti cetakan buku. Adaptasi mengikuti tujuan aktivitas
                        buku; model konsep memvisualisasikan materi, bukan prosedur praktikum.
                      </p>
                    ) : (
                      <>
                        <p className="text-xs leading-relaxed text-(--muted)">
                          Bab I tentang pengukuran dipakai sebagai keterampilan pendukung saat
                          membaca neraca. Aktivitas 3.1 (penggaris bermuatan) cocok sebagai
                          demonstrasi pengantar, sedangkan tren periodik dan pengenalan alat ukur
                          dapat dikembangkan menjadi lab tambahan. Bab nonkimia tidak dimasukkan.
                        </p>
                        <p className="text-xs leading-relaxed text-(--muted)">
                          Sumber: Krisdianti, Tjahjadarmawan, dan Puspaningsih,{' '}
                          <cite>Ilmu Pengetahuan Alam untuk SMA/MA Kelas X (Edisi Revisi)</cite>,
                          Pusat Perbukuan Kemendikbudristek, 2023. Nomor halaman mengikuti cetakan
                          buku.
                        </p>
                      </>
                    )}
                  </div>
                </details>
              </>
            ) : (
              <section className="rounded-2xl border border-(--border) bg-(--glass) p-6 sm:p-9">
                <span className="mb-4 grid size-12 place-items-center rounded-xl bg-(--accent-soft) text-(--cyan)">
                  <BookOpen size={23} aria-hidden="true" />
                </span>
                <h2 className="font-(--rounded) text-3xl font-black">
                  {school} Kelas {grade}
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-(--muted)">
                  Belum ada percobaan khusus untuk SMK Kelas X. Materi SMA tidak disalin ke jenjang
                  lain.
                </p>
                <button
                  type="button"
                  className="button secondary mt-5"
                  onClick={() => pickGroup('SMA-XII')}
                >
                  Lihat katalog SMA Kelas XII <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </section>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
