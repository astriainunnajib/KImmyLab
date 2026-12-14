import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Atom,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Droplets,
  FlaskConical,
  Glasses,
  Globe2,
  Layers3,
  Menu,
  Moon,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
  Zap,
} from "lucide-react";
import LabCrowd from "./LabCrowd";
import Studio from "./Studio";
import { modules } from "./lab-data";

const links = [
  ["Beranda", "beranda"],
  ["Studio XR", "studio"],
  ["5 Langkah", "langkah"],
  ["Skenario", "skenario"],
  ["Visi", "visi"],
];

const steps = [
  { icon: Layers3, title: "Pilih Modul", text: "Temukan topik kimia yang ingin kamu jelajahi." },
  {
    icon: ShieldCheck,
    title: "Persiapan APD & Jas Lab",
    text: "Biasakan langkah keselamatan, bahkan di dunia virtual.",
  },
  {
    icon: Glasses,
    title: "Masuk Ruang XR",
    text: "Jelajahi meja 3D, ruang VR 360°, atau proyeksi AR.",
  },
  {
    icon: FlaskConical,
    title: "Eksperimen & KimyPad",
    text: "Campur reagen, amati perubahan, dan jawab kuis.",
  },
  {
    icon: ClipboardCheck,
    title: "Laporan & Analisis",
    text: "Tinjau hasil praktikum dan unduh laporan belajarmu.",
  },
];

const partners = [
  { name: "Kemnaker", note: "Kementerian Ketenagakerjaan RI", icon: Globe2, accent: "#73cbe5" },
  { name: "MagangHub", note: "Kemnaker", icon: Layers3, accent: "#9695f0" },
  {
    name: "BPVP Bandung Barat",
    note: "Pelatihan vokasi dan produktivitas",
    icon: ShieldCheck,
    accent: "#77dac4",
  },
  { name: "TIH", note: "Talent & Innovation Hub", icon: Sparkles, accent: "#8edbed" },
  { name: "Talenta Kewirausahaan", note: "Pengembangan talenta", icon: Zap, accent: "#ada8f4" },
  { name: "Mitra Pendidikan STEM", note: "Indonesia", icon: Atom, accent: "#76d7f1" },
];

const moduleIcons = [FlaskConical, Layers3, Zap, Atom, ScanLine, Droplets];
const moduleColors = ["#6ce9f3", "#a99aff", "#fdaf83", "#73b9ff", "#84e7b1", "#f2a2d0"];

function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <a className="brand" href="#beranda" aria-label="KimyLab, kembali ke beranda">
      <span className="brand-icon">
        <svg viewBox="0 0 30 30" fill="none" aria-hidden="true">
          <path
            d="M11.8 6.6h6.4v6.1l5.9 8.5a2.2 2.2 0 0 1-1.8 3.4H7.7a2.2 2.2 0 0 1-1.8-3.4l5.9-8.5Z"
            fill="#0c3150"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path
            d="M7.3 20.2c3.1-1.7 5.4-1.9 8.4-.6 2.9 1.3 4.6.5 6.1-.2l2.3 3.8H6.4Z"
            fill="currentColor"
            opacity=".82"
          />
          <path
            d="M10.4 6.4h9.2M13 17.4h.1m3.9 0h.1"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <circle cx="22.4" cy="9.4" r="1.18" fill="currentColor" />
          <circle cx="24.5" cy="5.3" r=".8" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-type">
        Kimy<span>Lab</span>
      </span>
      {!footer && <span className="brand-tag">WEB XR</span>}
    </a>
  );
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
  );
}

function SectionTitle({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: string;
}) {
  return (
    <div className="section-title">
      <span className="eyebrow">{label}</span>
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

function Impact() {
  const ref = useRef<HTMLDivElement>(null);
  const [factor, setFactor] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let frame: number;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setFactor(1);
          return;
        }
        const start = performance.now();
        const tick = (now: number) => {
          const fraction = Math.min((now - start) / 850, 1);
          setFactor(1 - (1 - fraction) ** 3);
          if (fraction < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="impact glass" ref={ref}>
      <div className="impact-top">
        <span className="eyebrow">DAMPAK BELAJAR</span>
        <span>Target ilustratif, bukan hasil studi</span>
      </div>
      <div className="impact-grid">
        {[
          [90, "Peningkatan Pemahaman Konsep"],
          [87, "Motivasi Belajar Lebih Tinggi"],
          [90, "Kepercayaan Diri Praktikum"],
        ].map(([number, label]) => (
          <div key={label}>
            <strong aria-hidden="true">
              {Math.round(Number(number) * factor)}
              <span>%</span>
            </strong>
            <span className="sr-only">{number}% </span>
            <p>{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [active, setActive] = useState("beranda");
  const [menu, setMenu] = useState(false);
  const [moduleIndex, setModuleIndex] = useState(0);
  const [preset, setPreset] = useState(0);
  const vrShortcut = useRef<(() => void) | null>(null);

  useEffect(() => {
    const mark = () => {
      const highest = [...links]
        .reverse()
        .find(
          ([, id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 150,
        );
      setActive(highest?.[1] ?? "beranda");
    };
    window.addEventListener("scroll", mark, { passive: true });
    mark();
    return () => window.removeEventListener("scroll", mark);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const openModule = (index: number) => {
    setModuleIndex(index);
    setPreset(index);
  };

  return (
    <div className="site">
      <a className="skip-link" href="#konten">
        Lewati ke konten
      </a>
      <header className="site-header">
        <div className="nav-shell">
          <Logo />
          <nav
            className={menu ? "main-nav nav-open" : "main-nav"}
            aria-label="Navigasi utama"
            id="navigasi-utama"
          >
            {links.map(([title, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === id ? "active" : ""}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setMenu(false)}
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="theme-toggle"
              type="button"
              role="switch"
              aria-checked={theme === "light"}
              aria-label="Mode terang"
              title={theme === "dark" ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
              onClick={() => setTheme((previous) => (previous === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? <Moon size={15} /> : <Sun size={16} />}{" "}
              <span>{theme === "dark" ? "Gelap" : "Terang"}</span>
            </button>
            <a className="button header-cta" href="#studio">
              Masuk Ruang XR <ArrowUpRight size={15} />
            </a>
            <button
              className="mobile-toggle"
              type="button"
              aria-controls="navigasi-utama"
              aria-expanded={menu}
              aria-label={menu ? "Tutup menu" : "Buka menu"}
              onClick={() => setMenu((value) => !value)}
            >
              {menu ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <main id="konten">
        <section id="beranda" className="hero" aria-labelledby="hero-title">
          <div className="hero-field" aria-hidden="true" />
          <ScienceDoodles />
          <div className="hero-content">
            <div className="hero-badge">
              <span className="online-dot" />
              <span>Platform Virtual Lab WebXR (VR + AR) #1 untuk Pelajar & Guru</span>
            </div>
            <h1 id="hero-title" aria-label="Seru Bereaksi, Aman Berkreasi bersama KimyLab.">
              <span className="hero-first">Seru Bereaksi,</span>
              <span className="hero-gradient">Aman Berkreasi</span>
              <span className="hero-signature">
                bersama KimyLab<span>.</span>
              </span>
            </h1>
            <p className="hero-description">
              Eksplorasi praktikum kimia berbasis WebXR yang menggabungkan Virtual Lab VR 360° dan
              proyeksi AR langsung di browser. Campurkan reagen, putar molekul 3D, dan selesaikan
              misi ilmiah tanpa risiko.
            </p>
            <div className="hero-buttons">
              <a className="button primary hero-primary" href="#studio">
                <FlaskConical size={18} /> Mulai Virtual Lab XR <ArrowRight size={17} />
              </a>
              <a
                className="button secondary hero-secondary"
                href="#studio"
                onClick={() => vrShortcut.current?.()}
              >
                <Glasses size={19} /> Coba Mode VR & AR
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
              <a href="#studio" onClick={() => openModule(preset)} className="quick-go">
                Buka <ArrowUpRight size={14} />
              </a>
            </div>
          </div>
          <div className="crowd-scene">
            <span className="crowd-caption crowd-caption-left" aria-hidden="true">
              <span /> RUANG PRAKTIKUM 01
            </span>
            <span className="crowd-caption crowd-caption-right" aria-hidden="true">
              <span /> VIRTUAL · INTERAKTIF
            </span>
            <LabCrowd />
          </div>
        </section>

        <section className="partner-strip" aria-label="Kemitraan">
          <div className="partner-inner wrap">
            <div className="partner-label">
              <span /> PARTNERSHIP WITH <span />
            </div>
            <div className="partner-window">
              <div className="partner-track">
                {[0, 1].map((copy) => (
                  <div
                    className="partner-group"
                    key={copy}
                    aria-hidden={copy === 1 ? "true" : undefined}
                  >
                    {partners.map(({ name, note, icon: Icon, accent }) => (
                      <div
                        className="partner-badge"
                        key={name}
                        style={{ "--partner-accent": accent } as CSSProperties}
                      >
                        {/* Ganti ikon sementara dengan <img src="..." alt="" /> saat logo resmi tersedia. */}
                        <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
                        <span>
                          <strong>{name}</strong>
                          <small>{note}</small>
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="studio" className="wrap page-section studio-section">
          <SectionTitle label="01 / RUANG PRAKTIKUM" title="KimyLab XR Studio">
            Satu ruang untuk menjelajah, bereksperimen, dan memahami kimia dengan caramu.
          </SectionTitle>
          <Studio moduleIndex={moduleIndex} choose={openModule} vrShortcut={vrShortcut} />
          <p className="studio-footnote">
            <ShieldCheck size={14} /> Simulasi edukasi, bukan panduan praktikum fisik. Akses kamera
            opsional dan hanya digunakan di perangkatmu.
          </p>
        </section>

        <section id="langkah" className="wrap page-section steps-section">
          <SectionTitle label="02 / ALUR PRAKTIKUM" title="Simulasi dalam 5 Langkah">
            Dari memilih modul hingga menganalisis hasil, setiap tahap membantu kamu belajar dengan
            terarah.
          </SectionTitle>
          <ol className="steps-grid">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="step-card glass">
                <div>
                  <span className="card-number">0{i + 1}</span>
                  <Icon size={25} strokeWidth={1.5} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="skenario" className="wrap page-section scenario-section">
          <SectionTitle label="03 / PILIH EKSPERIMEN" title="Skenario Praktikum">
            Mulai dari satu pertanyaan. Temukan jawabannya lewat eksperimen yang bisa kamu ulang
            sesuka hati.
          </SectionTitle>
          <div className="scenarios-grid">
            {modules.map(({ title, topic, desc }, i) => {
              const Icon = moduleIcons[i];
              return (
                <a
                  className="scenario-card glass"
                  href="#studio"
                  onClick={() => openModule(i)}
                  key={title}
                  style={{ "--card-accent": moduleColors[i] } as CSSProperties}
                >
                  <div className="scenario-top">
                    <span className="scenario-icon">
                      <Icon size={20} strokeWidth={1.65} />
                    </span>
                    <ArrowUpRight className="scenario-link" size={18} />
                  </div>
                  <span className="card-topic">{topic}</span>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </a>
              );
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
  );
}
