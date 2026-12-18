'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const elements = [
  {
    z: 1,
    symbol: 'H',
    name: 'Hidrogen',
    mass: '1,008',
    family: 'Nonlogam',
    phase: 'Gas',
    group: 1,
    period: 1,
    color: 0x9bdfff,
    origin: 'Diidentifikasi oleh Henry Cavendish pada 1766.',
  },
  {
    z: 2,
    symbol: 'He',
    name: 'Helium',
    mass: '4,0026',
    family: 'Gas mulia',
    phase: 'Gas',
    group: 18,
    period: 1,
    color: 0xbb9ef7,
    origin: 'Terdeteksi pada spektrum Matahari pada 1868.',
  },
  {
    z: 6,
    symbol: 'C',
    name: 'Karbon',
    mass: '12,011',
    family: 'Nonlogam',
    phase: 'Padat',
    group: 14,
    period: 2,
    color: 0x494e59,
    origin: 'Arang dan bentuk karbon lainnya telah dikenal sejak zaman kuno.',
  },
  {
    z: 9,
    symbol: 'F',
    name: 'Fluorin',
    mass: '18,998',
    family: 'Halogen',
    phase: 'Gas',
    group: 17,
    period: 2,
    color: 0xc1eaa2,
    origin: 'Diisolasi oleh Henri Moissan pada 1886.',
  },
  {
    z: 11,
    symbol: 'Na',
    name: 'Natrium',
    mass: '22,990',
    family: 'Logam alkali',
    phase: 'Padat',
    group: 1,
    period: 3,
    color: 0xc4cdd7,
    origin: 'Diisolasi oleh Humphry Davy pada 1807.',
  },
  {
    z: 12,
    symbol: 'Mg',
    name: 'Magnesium',
    mass: '24,305',
    family: 'Alkali tanah',
    phase: 'Padat',
    group: 2,
    period: 3,
    color: 0xd1dae7,
    origin:
      'Davy menghasilkan magnesium pada 1808; Bussy memperoleh bentuk yang lebih murni pada 1831.',
  },
  {
    z: 17,
    symbol: 'Cl',
    name: 'Klorin',
    mass: '35,45',
    family: 'Halogen',
    phase: 'Gas',
    group: 17,
    period: 3,
    color: 0xc9d76f,
    origin:
      'Dibuat oleh Carl Wilhelm Scheele pada 1774; Davy mengenalinya sebagai unsur pada 1810.',
  },
  {
    z: 29,
    symbol: 'Cu',
    name: 'Tembaga',
    mass: '63,546',
    family: 'Logam transisi',
    phase: 'Padat',
    group: 11,
    period: 4,
    color: 0xce8260,
    origin: 'Sudah diolah oleh manusia sejak zaman prasejarah.',
  },
  {
    z: 74,
    symbol: 'W',
    name: 'Wolfram',
    mass: '183,84',
    family: 'Logam transisi',
    phase: 'Padat',
    group: 6,
    period: 6,
    color: 0x8795a9,
    origin: 'Diisolasi oleh Juan José dan Fausto Elhuyar pada 1783.',
  },
  {
    z: 79,
    symbol: 'Au',
    name: 'Emas',
    mass: '196,97',
    family: 'Logam transisi',
    phase: 'Padat',
    group: 11,
    period: 6,
    color: 0xe7ba55,
    origin: 'Digunakan sebagai logam hias sejak zaman kuno.',
  },
] as const

type ElementData = (typeof elements)[number]

function Showcase({ item }: { item: ElementData }) {
  const host = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const node = host.current
    if (!node) return
    let renderer: T.WebGLRenderer
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      setFailed(true)
      return
    }
    const scene = new T.Scene()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.domElement.className = 'block size-full touch-none'
    node.appendChild(renderer.domElement)
    const env = new RoomEnvironment()
    const pmrem = new T.PMREMGenerator(renderer)
    const mapped = pmrem.fromScene(env)
    scene.environment = mapped.texture
    pmrem.dispose()
    env.dispose()
    scene.add(new T.HemisphereLight(0xeffaff, 0xa59dba, 2))
    const camera = new T.PerspectiveCamera(35, 1, 0.1, 30)
    camera.position.set(3.2, 2.3, 4.4)
    const orbit = new OrbitControls(camera, renderer.domElement)
    orbit.enablePan = false
    orbit.minDistance = 3.4
    orbit.maxDistance = 10
    orbit.enableDamping = true
    const geometry = new T.BoxGeometry(1.85, 1.85, 1.85)
    const glass = new T.MeshPhysicalMaterial({
      color: 0xe2f5ff,
      transmission: 0.91,
      ior: 1.49,
      thickness: 0.16,
      roughness: 0.07,
      clearcoat: 1,
    })
    scene.add(new T.Mesh(geometry, glass))
    const edgeGeometry = new T.EdgesGeometry(geometry)
    const edge = new T.LineBasicMaterial({ color: 0xd8f8ff, transparent: true, opacity: 0.55 })
    scene.add(new T.LineSegments(edgeGeometry, edge))
    const sample = new T.IcosahedronGeometry(item.phase === 'Gas' ? 0.09 : 0.66, 0)
    const metal = new T.MeshPhysicalMaterial({
      color: item.color,
      metalness: item.family.startsWith('Logam') || item.family === 'Alkali tanah' ? 0.87 : 0.04,
      roughness: 0.29,
      clearcoat: 0.26,
    })
    if (item.phase === 'Gas') {
      for (let i = 0; i < 14; i++) {
        const particle = new T.Mesh(sample, metal)
        particle.position.set(
          Math.sin(i * 2.4) * 0.59,
          ((i % 7) - 3) * 0.19,
          Math.cos(i * 2.4) * 0.59,
        )
        scene.add(particle)
      }
    } else {
      const chunk = new T.Mesh(sample, metal)
      chunk.rotation.set(0.4, 0.2, 0.5)
      chunk.scale.set(0.9, 1.1, 0.76)
      scene.add(chunk)
    }
    const resize = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return
      renderer.setSize(node.clientWidth, node.clientHeight, false)
      camera.aspect = node.clientWidth / node.clientHeight
      camera.updateProjectionMatrix()
    })
    resize.observe(node)
    renderer.setAnimationLoop(() => {
      if (!node.clientWidth) return
      orbit.update()
      renderer.render(scene, camera)
    })
    return () => {
      renderer.setAnimationLoop(null)
      orbit.dispose()
      resize.disconnect()
      geometry.dispose()
      edgeGeometry.dispose()
      edge.dispose()
      glass.dispose()
      sample.dispose()
      metal.dispose()
      mapped.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [item])
  return (
    <div className="relative h-72 overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_center,#4b668f,#18273d_68%,#111a2b)] sm:h-88">
      <div
        ref={host}
        role="img"
        aria-label={`Representasi 3D ${item.name} dalam kubus akrilik`}
        className="size-full"
      />
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-[#111a2b]/85 px-3 py-2 font-mono text-xs text-white">
        {item.z} · {item.symbol} · {item.mass} u
      </div>
      {failed && (
        <p className="absolute inset-x-4 top-1/2 text-center text-sm text-white">
          WebGL tidak tersedia. Informasi unsur tetap dapat dibaca.
        </p>
      )}
    </div>
  )
}

export default function PeriodicStudio({ onBack }: { onBack: () => void }) {
  const [index, setIndex] = useState(7)
  const item = elements[index]
  function move(direction: number) {
    setIndex((previous) => (previous + direction + elements.length) % elements.length)
  }
  return (
    <section className="space-y-4" aria-labelledby="periodic-title">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-bold text-(--cyan)"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Kembali ke enam studio
      </button>
      <div>
        <p className="eyebrow">KIMYLAB / GALERI UNSUR</p>
        <h2 id="periodic-title" className="font-(--rounded) text-3xl font-black">
          Tabel Periodik
        </h2>
        <p className="mt-1 text-sm text-(--muted)">
          10 unsur pilihan pada posisi golongan aslinya. Pilih simbol untuk melihat model 3D
          ilustratif.
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#435574] bg-[#111b2f] p-3">
        <div className="grid min-w-[49rem] grid-cols-[repeat(18,minmax(0,1fr))] grid-rows-6 gap-1">
          {elements.map((element, n) => (
            <button
              type="button"
              key={element.z}
              title={`${element.name} · ${element.family}`}
              aria-label={element.name}
              aria-pressed={index === n}
              onClick={() => setIndex(n)}
              style={{ gridColumn: element.group, gridRow: element.period }}
              className="grid rounded-md border border-[#56698b] bg-[#243452] px-1 py-1.5 text-center text-xs font-bold text-[#e5efff] hover:border-[#9aeaf5] aria-pressed:bg-[#cbece9] aria-pressed:text-[#214651]"
            >
              <span className="font-mono text-[9px]">{element.z}</span>
              {element.symbol}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Showcase key={item.z} item={item} />
        <div className="rounded-2xl border border-(--pitch-rim) bg-(--pitch-glass) p-5">
          <p className="eyebrow">
            {item.family} · PERIODE {item.period}
          </p>
          <h3 className="mt-1 font-(--rounded) text-2xl font-black">{item.name}</h3>
          <dl className="my-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-(--muted)">Nomor atom</dt>
              <dd className="font-bold">{item.z}</dd>
            </div>
            <div>
              <dt className="text-(--muted)">Massa atom relatif</dt>
              <dd className="font-bold">{item.mass}</dd>
            </div>
            <div>
              <dt className="text-(--muted)">Golongan</dt>
              <dd className="font-bold">{item.group}</dd>
            </div>
            <div>
              <dt className="text-(--muted)">Wujud (suhu ruang)</dt>
              <dd className="font-bold">{item.phase}</dd>
            </div>
          </dl>
          <p className="text-sm text-(--muted)">{item.origin}</p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              aria-label="Unsur sebelumnya"
              className="grid size-10 place-items-center rounded-xl border border-(--pitch-rim) bg-(--accent-soft)"
              onClick={() => move(-1)}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              aria-label="Unsur berikutnya"
              className="grid size-10 place-items-center rounded-xl border border-(--pitch-rim) bg-(--accent-soft)"
              onClick={() => move(1)}
            >
              <ChevronRight size={19} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
