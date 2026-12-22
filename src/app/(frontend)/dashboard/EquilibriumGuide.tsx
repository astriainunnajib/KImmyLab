'use client'

import { useId, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Download,
  FlaskConical,
  Sparkles,
} from 'lucide-react'
import { playLaunchChime, playPop } from '@/components/kimylab/kimy-sound'
import { PDF_DOWNLOADS } from '@/components/kimylab/equilibrium/equilibrium-data'
import { cta, surface } from './PitchForms'
import s from './pitch.module.css'

export default function EquilibriumGuide() {
  const id = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <>
      <article
        className={`${surface} ${s.lessonCard} flex min-w-0 flex-col gap-3 p-4 ring-1 ring-orange-400/50`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-[#fde4d6] to-[#f9c9d4] text-[#8f1d24] shadow-sm">
            <FlaskConical size={23} strokeWidth={2.6} aria-hidden="true" />
          </span>
          <span className="text-right font-mono text-[10px] font-bold text-(--muted)">
            KELAS 11
            <br />
            VIRTUAL LAB
          </span>
        </div>
        <div>
          <h3 className="font-(--rounded) text-lg leading-tight font-black">
            Kesetimbangan Kimia
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-(--muted)">
            Praktikum interaktif Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ (ΔH &lt; 0): APD/K3, Percobaan 1 &amp; 2,
            uji suhu/volume, kuis &amp; kunci modul PDF.
          </p>
        </div>
        <div className="mt-auto flex flex-wrap gap-1">
          <span className="inline-flex w-fit items-center gap-1 rounded-md border border-(--pitch-rim) px-1.5 py-1 text-[10px] font-bold text-(--cyan)">
            <Sparkles size={11} aria-hidden="true" /> 8 + 5 Tabung Interaktif
          </span>
          <span className="inline-flex w-fit items-center gap-1 rounded-md border border-(--pitch-rim) px-1.5 py-1 text-[10px] font-bold text-(--cyan)">
            <BookOpen size={11} aria-hidden="true" /> Modul &amp; Jawaban PDF
          </span>
        </div>

        <a
          href="/dashboard/studio/kesetimbangan"
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playLaunchChime()}
          className={cta}
        >
          Mulai Virtual Lab Studio
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>

        <button
          type="button"
          className="inline-flex items-center justify-center gap-1 rounded-xl border border-(--pitch-rim) bg-(--glass) px-3 py-1.5 text-xs font-bold text-(--ink) transition hover:border-(--cyan)"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => {
            playPop(1.0)
            setExpanded(!expanded)
          }}
        >
          {expanded ? 'Tutup ringkasan modul' : 'Ringkasan & Unduh PDF'}{' '}
          <ArrowDown size={13} aria-hidden="true" className={expanded ? 'rotate-180' : ''} />
        </button>
      </article>

      <section
        id={id}
        aria-labelledby={`${id}-title`}
        hidden={!expanded}
        className={`${surface} col-span-full p-5 sm:p-7`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="eyebrow">KELAS 11 / PRAKTIKUM KESETIMBANGAN KIMIA</span>
            <h3 id={`${id}-title`} className="mt-2 font-(--rounded) text-2xl font-black">
              Ringkasan Praktikum Kesetimbangan Kimia (Terkoreksi)
            </h3>
          </div>
          <a
            href="/dashboard/studio/kesetimbangan"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playLaunchChime()}
            className={cta}
          >
            Buka Virtual Lab Lengkap <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>

        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-(--muted)">
          Campuran Fe³⁺ (kuning pucat) dan SCN⁻ (tak berwarna) mencapai kesetimbangan hampir
          seketika membentuk ion kompleks FeSCN²⁺ berwarna merah (Kc ≈ 113 pada 20 °C).
        </p>

        <div className="equation my-4">
          <span>REAKSI KESETIMBANGAN (EKSOTERM, ΔH &lt; 0)</span>
          <p>Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq) + kalor</p>
        </div>

        <div className="theory-list">
          <details open>
            <summary>
              Percobaan 1 · 8 Kondisi (a–f, Panas, Dingin) <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <p>
              Larutan induk 8 tetes FeCl₃ 1 M + 8 tetes KSCN 1 M dalam 50 mL air (oranye kemerahan).
              Tambah FeCl₃ (b) atau KSCN (c) → merah lebih pekat (geser kanan). Tambah AgNO₃ (d) →
              memudar, keruh putih (endapan AgSCN↓ &amp; AgCl↓, geser kiri). Tambah Na₂HPO₄ (e) →
              kuning pucat (Fe³⁺ diikat fosfat, geser kiri). Tambah NH₃ (f) → memudar, bisa muncul
              endapan cokelat kemerahan Fe(OH)₃↓ (geser kiri). Panaskan → merah memudar jadi oranye
              (geser kiri/endoterm). Dinginkan es → merah lebih pekat (geser kanan/eksoterm).
            </p>
          </details>
          <details>
            <summary>
              Percobaan 2 · 5 Tabung &amp; Jawaban Modul <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <p>
              Larutan awal 3 tetes FeCl₃ 1 M + 3 tetes KSCN 1 M dalam 50 mL akuades. (1) Penambahan
              konsentrasi → geser berlawanan arah (tabung 2 &amp; 3 ke kanan, makin merah). (2)
              Pengurangan konsentrasi → geser ke arah komponen yang dikurangi (tabung 4 + 2 butir
              Na₂HPO₄ ke kiri, warna memudar). (3) Penambahan volume (+ 5 mL akuades tabung 5) →
              geser ke sisi partikel lebih banyak yaitu kiri (2 ion vs 1 ion), warna memudar.
            </p>
          </details>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {PDF_DOWNLOADS.map((doc) => (
            <a
              key={doc.href}
              className="inline-flex items-center gap-1.5 rounded-xl border border-(--pitch-rim) bg-(--glass) px-3.5 py-2 text-xs font-extrabold text-(--cyan) transition hover:border-(--cyan)"
              href={doc.href}
              download
              onClick={() => playPop(1.05)}
            >
              <Download size={14} aria-hidden="true" /> {doc.label}
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
