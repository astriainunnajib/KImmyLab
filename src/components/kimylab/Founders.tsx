import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Pause, Play } from 'lucide-react'

const founders = [
  {
    name: 'Rida Astria, S.Pd',
    role: 'CEO',
    focus: 'Strategi & kepemimpinan',
    image: 'rida',
    color: '#4eaaff',
    dark: '#155695',
  },
  {
    name: 'Rahmah Inayah, S.M',
    role: 'CFO',
    focus: 'Keuangan',
    image: 'rahmah',
    color: '#f489c5',
    dark: '#a13573',
  },
  {
    name: 'Yasmin Azhara Malik, S.Pd',
    role: 'CMO',
    focus: 'Pemasaran',
    image: 'yasmin',
    color: '#50d6a0',
    dark: '#12674d',
  },
  {
    name: 'Astri Ainun Najib, S.Pd',
    role: 'CTO',
    focus: 'Teknologi',
    image: 'astri',
    color: '#ae95ff',
    dark: '#6042ad',
  },
]

export default function Founders() {
  const grid = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const target = grid.current
    if (!target) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.15,
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="pendiri" className="wrap page-section founders" aria-labelledby="founders-title">
      <header className="section-title">
        <span className="eyebrow">05 / PERKENALAN PEMBUATNYA</span>
        <h2 id="founders-title" lang="en">
          Meet our <span className="studio-title-accent">StartUp Founder</span>
        </h2>
        <p>Kenali empat pendiri yang membangun KimyLab.</p>
      </header>
      <div className="founder-display" data-moving={inView && !paused} ref={grid}>
        <div className="founder-confluence" aria-hidden="true" />
        <ol className="founder-procession" aria-label="Pendiri KimyLab">
          {founders.map(({ name, role, focus, image, color, dark }, index) => (
            <li
              key={role}
              className="founder-profile"
              style={
                {
                  '--founder-color': color,
                  '--founder-deep': dark,
                  '--phase': `${-index * 1.15}s`,
                } as CSSProperties
              }
            >
              <div className="founder-visual" aria-hidden="true">
                <span className="founder-role-backdrop">{role}</span>
                <div className="founder-walker">
                  <Image
                    src={`/pendiri/${image}-foto.webp`}
                    alt=""
                    width={690}
                    height={675}
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
              <div className="founder-caption">
                <h3>{name}</h3>
                <p>
                  <strong>{role}</strong>
                  <span>{focus}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
        <button className="founder-motion" type="button" onClick={() => setPaused(!paused)}>
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          {paused ? 'Lanjutkan animasi' : 'Jeda animasi'}
        </button>
      </div>
    </section>
  )
}
