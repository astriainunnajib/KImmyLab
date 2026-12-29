'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Atom,
  BookOpen,
  ChevronDown,
  FlaskConical,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import KimyCrowdOverlay from './KimyCrowdOverlay'
import Founders from './Founders'
import ThemeToggle from './ThemeToggle'
import { modules } from './lab-data'
import KimyBrandLogo from './KimyBrandLogo'
import { playLaunchChime, playPop } from './kimy-sound'

const links = [
  ['Beranda', 'beranda'],
  ['Studio XR', 'studio'],
  ['5 Langkah', 'langkah'],
  ['Skenario', 'skenario'],
  ['Visi', 'visi'],
  ['Pendiri', 'pendiri'],
]

const steps = [
  { icon: 'layers', title: 'Pilih Modul', text: 'Temukan topik kimia yang ingin kamu jelajahi.' },
  {
    icon: 'health_and_safety',
    title: 'Persiapan APD & Jas Lab',
    text: 'Biasakan langkah keselamatan, bahkan di dunia virtual.',
  },
  {
    icon: 'eyeglasses',
    title: 'Masuk Ruang XR',
    text: 'Jelajahi meja 3D, ruang VR 360°, atau proyeksi AR.',
  },
  {
    icon: 'science',
    title: 'Eksperimen & KimyPad',
    text: 'Campur reagen, amati perubahan, dan jawab kuis.',
  },
  {
    icon: 'checklist',
    title: 'Laporan & Analisis',
    text: 'Tinjau hasil praktikum dan unduh laporan belajarmu.',
  },
]

const partners = [
  {
    name: 'Kemnaker',
    note: 'Kementerian Ketenagakerjaan RI',
    logo: { src: `/mitra/kemnaker.png`, width: 240, height: 204 },
  },
  {
    name: 'MagangHub',
    logo: { src: `/mitra/maganghub.png`, width: 640, height: 137 },
  },
  {
    name: 'BPVP Bandung Barat',
    note: 'Pelatihan vokasi dan produktivitas',
    logo: { src: '/mitra/bpvp-bandung-barat.png', width: 480, height: 171 },
  },
  { name: 'TIH', note: 'Talent & Innovation Hub', icon: Sparkles },
  { name: 'Talenta Kewirausahaan', note: 'Pengembangan talenta', icon: Zap },
  { name: 'Mitra Pendidikan STEM', note: 'Indonesia', icon: Atom },
]

const moduleIcons = ['science', 'layers', 'bolt', 'model_training', 'select_all', 'water_drop']
const moduleColors = ['#6ce9f3', '#a99aff', '#fdaf83', '#73b9ff', '#84e7b1', '#f2a2d0']

function Logo({ footer = false }: { footer?: boolean }) {
  return <KimyBrandLogo href="#beranda" tag={footer ? undefined : 'WEB XR'} />
}

function ScienceDoodles() {
  return (
    <div className="hero-doodles" aria-hidden="true">
      <div className="doodle doodle-left">
        <svg width="119" height="106" viewBox="0 0 122 107" fill="none">
          <path
            d="M35 72 61 51 84 65 89 92 64 103 41 92ZM61 51 56 23l24-14 23 16-3 26-16 14"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="m61 27 18-10m17 13-2 16M42 74l5 14m22 8 14-7M35 72l-18-8"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="16" cy="64" r="3" stroke="currentColor" />
          <circle cx="61" cy="51" r="2.5" fill="currentColor" />
          <circle cx="103" cy="25" r="2" fill="currentColor" />
        </svg>
        <span>C₆H₆</span>
      </div>
      <div className="doodle doodle-right">
        <svg width="111" height="111" viewBox="0 0 112 112" fill="none">
          <ellipse
            cx="56"
            cy="56"
            rx="53"
            ry="19"
            transform="rotate(-16 56 56)"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <ellipse
            cx="56"
            cy="56"
            rx="53"
            ry="19"
            transform="rotate(44 56 56)"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <ellipse
            cx="56"
            cy="56"
            rx="53"
            ry="19"
            transform="rotate(-76 56 56)"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <circle cx="56" cy="56" r="5" stroke="currentColor" />
          <circle cx="96" cy="32" r="2.8" fill="currentColor" />
          <circle cx="35" cy="97" r="2.8" fill="currentColor" />
        </svg>
        <span>03 / ORBITAL</span>
      </div>
      <span className="hero-cross cross-one">+</span>
      <span className="hero-cross cross-two">+</span>
      <span className="hero-cross cross-three">+</span>
    </div>
  )
}

function SectionTitle({
  label,
  title,
  children,
}: {
  label: string
  title: ReactNode
  children: string
}) {
  return (
    <div className="section-title">
      <span className="eyebrow">{label}</span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  )
}

function Impact() {
  const ref = useRef<HTMLDivElement>(null)
  const [factor, setFactor] = useState(0)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    let frame: number
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setFactor(1)
          return
        }
        const start = performance.now()
        const tick = (now: number) => {
          const fraction = Math.min((now - start) / 850, 1)
          setFactor(1 - (1 - fraction) ** 3)
          if (fraction < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="impact glass" ref={ref}>
      <div className="impact-top">
        <span className="eyebrow">DAMPAK BELAJAR</span>
        <span>Target ilustratif, bukan hasil studi</span>
      </div>
      <div className="impact-grid">
        {[
          [90, 'Peningkatan Pemahaman Konsep'],
          [87, 'Motivasi Belajar Lebih Tinggi'],
          [90, 'Kepercayaan Diri Praktikum'],
        ].map(([number, label]) => (
          <div key={label}>
            <strong aria-label={`${number}%`}>
              {Math.round(Number(number) * factor)}
              <span>%</span>
            </strong>
            <p>{label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [active, setActive] = useState('beranda')
  const [menu, setMenu] = useState(false)
  const [preset, setPreset] = useState(0)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenu(false)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [menu])

  useEffect(() => {
    const mark = () => {
      const highest = [...links]
        .reverse()
        .find(
          ([, id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 150,
        )
      setActive(highest?.[1] ?? 'beranda')
    }
    window.addEventListener('scroll', mark, { passive: true })
    mark()
    return () => window.removeEventListener('scroll', mark)
  }, [])

  return (
    <div className="site">
      <a className="skip-link" href="#konten">
        Lewati ke konten
      </a>
      <header ref={headerRef} className="site-header">
        <div className="nav-shell">
          <Logo />
          <div className="header-actions">
            <ThemeToggle />
            <button
              className="mobile-toggle"
              type="button"
              aria-controls="navigasi-utama"
              aria-expanded={menu}
              aria-label={menu ? 'Tutup menu' : 'Buka menu'}
              onClick={() => {
                playPop(menu ? 0.88 : 1.12)
                setMenu((value) => !value)
              }}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
          <nav
            className={menu ? 'main-nav nav-open' : 'main-nav'}
            aria-label="Navigasi utama"
            id="navigasi-utama"
          >
            {menu && (
              <div className="z-50 grid gap-1 min-[701px]:absolute min-[701px]:top-[calc(100%+6px)] min-[701px]:right-0 min-[701px]:min-w-54 min-[701px]:rounded-xl min-[701px]:border min-[701px]:border-(--border) min-[701px]:bg-(--glass-strong) min-[701px]:p-2 min-[701px]:shadow-xl">
                <Link
                  href="/dashboard"
                  className="dashboard-menu-link rounded-lg px-3 py-2.5 hover:bg-(--accent-soft)"
                  onClick={() => {
                    playPop(1.05)
                    setMenu(false)
                  }}
                >
                  <FlaskConical size={17} aria-hidden="true" /> Dashboard
                </Link>
                <Link
                  href="/katalog-percobaan"
                  className="dashboard-menu-link rounded-lg px-3 py-2.5 hover:bg-(--accent-soft)"
                  onClick={() => {
                    playPop(1.05)
                    setMenu(false)
                  }}
                >
                  <BookOpen size={17} aria-hidden="true" /> Katalog Percobaan
                </Link>
                <a
                  href="/tabel-periodik"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dashboard-menu-link rounded-lg px-3 py-2.5 hover:bg-(--accent-soft)"
                  onClick={() => {
                    playLaunchChime()
                    setMenu(false)
                  }}
                >
                  <Atom size={17} aria-hidden="true" /> Tabel Periodik & Alat Kimia ↗
                </a>
              </div>
            )}
            {links.map(([title, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === id ? 'active' : ''}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setMenu(false)}
              >
                {title}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="konten">
        <section id="beranda" className="hero" aria-labelledby="hero-title">
          <div className="hero-field" aria-hidden="true" />
          <ScienceDoodles />
          <div className="hero-content">
            <div className="hero-badge">
              <span className="online-dot" />
              <span className="hero-badge-note">Platform Virtual Lab</span>
              <strong>
                WebXR <span>(VR + AR)</span>
              </strong>
              <span className="hero-badge-audience">#1 untuk Pelajar & Guru</span>
            </div>
            <h1 id="hero-title">
              <span className="hero-first">
                Seru Bereaksi,
                <svg className="hero-ink-rays" viewBox="0 0 42 38" fill="none" aria-hidden="true">
                  <path
                    d="M14 32 4 27M23 23 14 9M35 18 34 4"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="hero-gradient">Aman Berkreasi.</span>
            </h1>
            <p className="hero-description">
              Eksplorasi praktikum kimia berbasis WebXR yang menggabungkan Virtual Lab VR 360° dan
              proyeksi AR langsung di browser. Campurkan reagen, putar molekul 3D, dan selesaikan
              misi ilmiah tanpa risiko.
            </p>
            <div className="hero-buttons">
              <Link className="button primary hero-primary" href="/dashboard?mode=vr">
                <FlaskConical size={18} /> Mulai Virtual Lab VR <ArrowRight size={17} />
              </Link>
              <a
                className="button secondary hero-secondary"
                href="/tabel-periodik"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playLaunchChime()}
              >
                <Atom size={19} /> Tabel Periodik & Alat Kimia <ArrowUpRight size={15} />
              </a>
            </div>
            <div className="quick-launch glass">
              <span className="quick-icon">
                <Zap size={15} />
              </span>
              <div className="quick-choice">
                <label htmlFor="quick-module">PILIH EKSPERIMEN</label>
                <select
                  id="quick-module"
                  value={preset}
                  onChange={(event) => setPreset(Number(event.target.value))}
                >
                  {modules.map((module, i) => (
                    <option key={module.title} value={i}>
                      {module.title}
                    </option>
                  ))}
                </select>
                <ChevronDown size={15} className="quick-chevron" aria-hidden="true" />
              </div>
              <Link href={`/dashboard?modul=${preset}`} className="quick-go">
                Buka <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
          <section className="partner-strip" aria-label="Kemitraan">
            <div className="partner-inner wrap">
              <div className="partner-label">
                <span aria-hidden="true" /> Partnership with <span aria-hidden="true" />
              </div>
              <div className="partner-window">
                <div className="partner-track">
                  {[0, 1].map((copy) => (
                    <div
                      className="partner-group"
                      key={copy}
                      aria-hidden={copy === 1 ? 'true' : undefined}
                    >
                      {partners.map(({ name, note, icon: Icon, logo }) => (
                        <div className="partner-badge" key={name}>
                          {logo ? (
                            <Image
                              className="partner-logo"
                              src={logo.src}
                              alt={name}
                              width={logo.width}
                              height={logo.height}
                              unoptimized
                            />
                          ) : (
                            Icon && <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
                          )}
                          {note && (
                            <span>
                              {!logo && <strong>{name}</strong>}
                              <small>{note}</small>
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
          <div className="crowd-scene">
            <div className="crowd-orbit" aria-hidden="true" />
            <div className="crowd-signoff">
              <span className="signoff-index" aria-hidden="true">
                FIG. 01 <span /> TIM KIMYLAB
              </span>
              <p className="hero-signature">
                with{' '}
                <strong>
                  Kimy<span className="brand-lab">Lab</span>
                </strong>
                <svg viewBox="0 0 232 22" fill="none" aria-hidden="true">
                  <path
                    d="M2 17C55 5 141 1 222 6c-37 1-62 6-74 12"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </svg>
              </p>
              <span className="signoff-index" aria-hidden="true">
                3D <span /> VR <span /> AR
              </span>
            </div>
            <KimyCrowdOverlay />
          </div>
        </section>

        <section id="studio" className="wrap page-section studio-section">
          <SectionTitle
            label="01 / RUANG PRAKTIKUM"
            title={
              <>
                Kimy<span className="brand-lab">Lab</span>{' '}
                <span className="studio-title-accent">XR Studio</span>
              </>
            }
          >
            Satu ruang untuk menjelajah, bereksperimen, dan memahami kimia dengan caramu.
          </SectionTitle>
          <div className="glass mx-auto flex max-w-2xl flex-col items-center gap-4 rounded-2xl p-7 text-center">
            <FlaskConical size={28} className="text-[var(--cyan)]" aria-hidden="true" />
            <p>
              Masuk ke dashboard siswa untuk memilih kelas dan membuka simulasi 3D, VR 360°, atau
              AR.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link className="button primary" href="/dashboard">
                Buka Virtual Lab <ArrowRight size={16} />
              </Link>
              <a
                className="button secondary"
                href="/tabel-periodik"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playLaunchChime()}
              >
                <Atom size={16} /> Tabel Periodik Interaktif <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <p className="studio-footnote">
            <ShieldCheck size={14} /> Simulasi edukasi, bukan panduan praktikum fisik. Akses kamera
            opsional dan hanya digunakan di perangkatmu.
          </p>
        </section>

        <section id="langkah" className="wrap page-section steps-section">
          <SectionTitle
            label="02 / ALUR PRAKTIKUM"
            title={
              <>
                Simulasi dalam <span className="studio-title-accent">5 Langkah</span>
              </>
            }
          >
            Dari memilih modul hingga menganalisis hasil, setiap tahap membantu kamu belajar dengan
            terarah.
          </SectionTitle>
          <ol className="steps-grid">
            {steps.map(({ icon, title, text }, i) => (
              <li key={title} className="step-card glass">
                <div>
                  <span className="card-number">0{i + 1}</span>
                  <span className="card-symbol" aria-hidden="true">
                    {icon}
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="skenario" className="wrap page-section scenario-section">
          <SectionTitle
            label="03 / PILIH EKSPERIMEN"
            title={
              <>
                Skenario <span className="studio-title-accent">Praktikum</span>
              </>
            }
          >
            Mulai dari satu pertanyaan. Temukan jawabannya lewat eksperimen yang bisa kamu ulang
            sesuka hati.
          </SectionTitle>
          <div className="scenarios-grid">
            {modules.map(({ title, topic, desc }, i) => {
              return (
                <Link
                  className="scenario-card glass"
                  href={`/dashboard?modul=${i}`}
                  key={title}
                  style={{ '--card-accent': moduleColors[i] } as CSSProperties}
                >
                  <div className="scenario-top">
                    <span className="scenario-icon">
                      <span className="card-symbol" aria-hidden="true">
                        {moduleIcons[i]}
                      </span>
                    </span>
                    <span className="scenario-link card-symbol" aria-hidden="true">
                      arrow_outward
                    </span>
                  </div>
                  <span className="card-topic">{topic}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </Link>
              )
            })}
          </div>
          <Impact />
        </section>

        <section id="visi" className="wrap page-section vision">
          <span className="eyebrow">04 / TENTANG KIMYLAB</span>
          <h2>
            Rasa ingin tahu layak punya
            <br className="desktop-break" /> <span>ruang yang aman.</span>
          </h2>
          <p>
            KimyLab hadir agar pelajar dan guru bisa menjelajahi kimia tanpa bergantung pada ruang
            atau peralatan lab. Di sini, kamu bisa mencoba ulang, mendiskusikan hasil, dan belajar
            dari setiap percobaan.
          </p>
          <blockquote>“Seru bereaksi, aman berkreasi.”</blockquote>
          <a className="button secondary" href="#studio">
            <BookOpen size={16} /> Jelajahi Studio XR <ArrowRight size={16} />
          </a>
        </section>

        <Founders />
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <Logo footer />
          <p>© 2026 KimyLab • Kemnaker & MagangHub Innovation Ecosystem</p>
          <a href="#beranda" className="back-top">
            Kembali ke atas <ArrowUp size={15} />
          </a>
        </div>
      </footer>
    </div>
  )
}
