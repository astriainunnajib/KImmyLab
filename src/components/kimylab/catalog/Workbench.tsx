import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { atoms, flames, ratios, type LabId } from './experiments'

type Props = {
  id: LabId
  choice: number
  phase: number
  coefficients: number[]
  angle: number
}

function model(scene: T.Scene, { id, choice, phase, coefficients }: Omit<Props, 'angle'>) {
  function add(
    geometry: T.BufferGeometry,
    color: T.ColorRepresentation,
    x: number,
    y: number,
    z: number,
    opacity = 1,
  ) {
    const material = new T.MeshStandardMaterial({
      color,
      flatShading: true,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
    })
    const mesh = new T.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    scene.add(mesh)
    return mesh
  }
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) =>
    add(new T.BoxGeometry(w, h, d), color, x, y, z)
  const round = (
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    color: number,
    opacity = 1,
    bottom = r,
    open = false,
  ) => add(new T.CylinderGeometry(r, bottom, h, 10, 1, open), color, x, y, z, opacity)
  const bead = (x: number, y: number, z: number, r: number, color: T.ColorRepresentation) =>
    add(new T.IcosahedronGeometry(r, 0), color, x, y, z)

  const teal = 0x5feaf0
  const lilac = 0x9c85ff
  box(0, -0.28, 0, 8.8, 0.5, 5.5, 0x283b64)
  box(0, -0.02, 0, 8.65, 0.12, 5.35, 0x36547b)
  for (let x = -4; x <= 4; x++) box(x, 0.045, 0, 0.018, 0.012, 5.2, 0x45648b)
  for (let z = -2; z <= 2; z++) box(0, 0.045, z, 8.5, 0.012, 0.018, 0x45648b)
  for (const x of [-4, 4]) {
    box(x, -0.2, 2.77, 0.32, 0.17, 0.03, teal)
    box(x, 0.23, -2.32, 0.5, 0.36, 0.45, lilac)
  }
  box(0, 0.08, -2.36, 6.5, 0.07, 0.07, teal)

  const stand = (x: number) => {
    box(x, 0.23, 0, 2.28, 0.36, 2.05, 0x192b50)
    box(x, 0.43, -0.08, 1.76, 0.12, 1.48, 0x8094b6)
    box(x, 0.31, 1.04, 0.76, 0.16, 0.05, 0x70fbd0)
  }
  const burner = (x: number) => {
    round(x, 0.23, 0, 0.67, 0.32, 0x37347b)
    round(x, 0.62, 0, 0.22, 0.64, 0xadbdf7)
    round(x, 0.96, 0, 0.32, 0.16, 0x254165)
  }
  const flame = (x: number, color: T.ColorRepresentation) => {
    add(new T.ConeGeometry(0.49, 1.2, 6), color, x, 1.64, 0)
    add(new T.ConeGeometry(0.22, 0.55, 6), 0xffefcd, x, 1.23, 0.16)
  }
  const vessel = (
    x: number,
    z: number,
    height: number,
    hue: number,
    fill: number,
    radius = 0.55,
  ) => {
    round(x, 0.11 + fill / 2, z, radius * 0.9, fill, hue)
    round(x, 0.11 + height / 2, z, radius, height, 0x9bdcff, 0.3, radius, true)
    round(x, 0.11 + height, z, radius * 1.03, 0.1, 0x9bdcff, 0.85, radius * 1.03, true)
  }
  if (id === 'atom') {
    const atom = atoms[choice]
    round(0, 0.21, 0, 1.12, 0.3, 0x242450)
    round(0, 0.39, 0, 0.9, 0.08, lilac)
    for (let i = 0; i < atom.protons + atom.neutrons; i++) {
      const y = 1 - (2 * i) / (atom.protons + atom.neutrons - 1)
      const a = i * 2.4
      const r = Math.sqrt(1 - y * y) * 0.56
      bead(
        r * Math.cos(a),
        1.93 + y * 0.57,
        r * Math.sin(a),
        0.17,
        i < atom.protons ? 0xff797c : lilac,
      )
    }
    atom.shells.forEach((count, shell) => {
      const r = 0.91 + shell * 0.52
      const ring = new T.Group()
      ring.position.y = 1.93
      ring.rotation.x = Math.PI / 2.6
      ring.rotation.y = shell * 0.53 - 0.28
      ring.add(add(new T.TorusGeometry(r, 0.016, 4, 44), teal, 0, 0, 0, 0.65))
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count + 0.7 * shell
        ring.add(bead(Math.cos(a) * r, Math.sin(a) * r, 0, 0.12, teal))
      }
      scene.add(ring)
    })
  } else if (id === 'flame') {
    burner(-1.05)
    flame(-1.05, flames[choice].color)
    box(1.72, 0.27, 0, 2.65, 0.42, 1.55, 0x554b93)
    flames.forEach((sample, i) => {
      const x = 0.95 + (i % 4) * 0.47
      const z = i < 4 ? -0.38 : 0.36
      round(x, i === choice ? 0.99 : 0.79, z, 0.15, 0.58, 0xaecefa, 0.63)
      round(x, i === choice ? 1.3 : 1.1, z, 0.17, 0.12, i === choice ? teal : 0x272b52)
      round(x, i === choice ? 0.84 : 0.64, z, 0.11, 0.2, new T.Color(sample.color).getHex())
    })
  } else if (id === 'magnesium') {
    stand(1.6)
    burner(-1.55)
    round(1.6, 0.61, 0, 0.66, 0.22, 0xc0d2e4, 1, 0.5)
    if (phase === 0) box(1.6, 0.75, 0, 0.77, 0.07, 0.24, 0xe0e9ff).rotation.y = 0.35
    if (phase === 1) {
      flame(-1.55, 0xfff5cf)
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        bead(-1.55 + Math.cos(a) * 0.68, 1.8 + Math.sin(a) * 0.68, 0.35, 0.08, 0xffffff)
      }
    }
    if (phase === 2) {
      for (let i = 0; i < 7; i++)
        bead(1.6 + ((i % 3) - 1) * 0.26, 0.73, (Math.floor(i / 3) - 1) * 0.23, 0.17, 0xffffff)
    }
    box(-0.05, 0.19, 1.48, 1.34, 0.1, 0.18, 0xbb845b).rotation.y = -0.45
  } else if (id === 'mass') {
    stand(0)
    round(0, 0.88, 0, 0.62, 0.76, 0x8cdef9, 0.48)
    round(0, 0.72, 0, 0.54, 0.42, teal)
    round(0, 1.32, 0, 0.23, 0.25, 0xa9eaff, 0.6, 0.62)
    round(0, 1.52, 0, 0.23, 0.18, 0xa9eaff, 0.8)
    if (choice === 0) {
      const balloon = bead(0, phase ? 2.1 : 1.7, 0, phase ? 0.72 : 0.24, lilac)
      balloon.scale.y = phase ? 1.18 : 0.65
    }
    if (phase) {
      for (let i = 0; i < 7; i++) {
        bead(
          Math.sin(i * 2.5) * (choice ? 0.52 : 0.29),
          choice ? 1.6 + i * 0.17 : 0.89 + i * 0.07,
          Math.cos(i * 2) * 0.21,
          0.06 + (i % 3) * 0.027,
          0xb0fff1,
        )
      }
    }
    vessel(-2.32, -0.36, 0.92, teal, 0.43)
    vessel(2.32, -0.36, 0.77, 0xe4e4f9, 0.36)
  } else if (id === 'equation') {
    for (const [i, n] of coefficients.entries()) {
      const x = (i - 1) * 2.55
      box(x, 0.22, 0, 2.25, 0.35, 3.75, i === 2 ? 0x574381 : 0x27496c)
      for (let j = 0; j < n; j++) {
        const z = ((j % 3) - 1) * 0.93
        const shift = j >= 3 ? 0.55 : -0.19
        if (i === 2) {
          bead(x + shift, 0.7, z, 0.26, 0xff7b88)
          bead(x + shift - 0.32, 0.58, z + 0.17, 0.17, 0xe2faff)
          bead(x + shift + 0.29, 0.58, z + 0.19, 0.17, 0xe2faff)
        } else {
          const c = i === 0 ? 0xe2faff : 0xff7b88
          bead(x + shift - 0.16, 0.65, z, 0.24, c)
          bead(x + shift + 0.16, 0.65, z, 0.24, c)
        }
      }
    }
  } else if (id === 'ratio') {
    ratios[choice].values.forEach((value, i, all) => {
      const x = (i - (all.length - 1) / 2) * 2
      vessel(x, 0, 1.83, [teal, lilac, 0x6ef0bc][i], value * 0.51, 0.64)
      for (let n = 1; n <= 4; n++) box(x + 0.17, n * 0.36, 0.64, 0.24, 0.027, 0.03, 0xe1f5ff)
    })
  } else {
    box(-1.55, 0.81, -0.53, 1.4, 1.53, 1.1, 0x378780)
    box(-1.55, 1.63, -0.53, 1.53, 0.16, 1.23, 0x85e7b3)
    box(-1.55, 1.24, 0.035, 0.88, 0.39, 0.04, 0xc9ffe2)
    box(-1.55, 0.89, 0.15, 0.24, 0.11, 0.3, 0x9cbbd1)
    box(1.6, 0.48, 0, 1.63, 0.85, 1.66, 0x6254a0)
    box(1.6, 0.92, 0, 1.72, 0.13, 1.72, 0x2c3059)
    if (choice === 0) {
      for (let i = 0; i < 10; i++) {
        round(
          1.15 + (i % 3) * 0.4,
          1.14 + Math.floor(i / 3) * 0.07,
          -0.47 + (Math.floor(i / 3) % 3) * 0.42,
          0.14,
          0.42,
          0xd0e7f0,
        )
      }
    } else {
      vessel(-1.55, 0.68, 0.6, 0x6af6a7, 0.43, 0.28)
    }
  }
}

export default function Workbench({ id, choice, phase, coefficients, angle }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const world = useRef<{ scene: T.Scene; camera: T.OrthographicCamera; render: () => void } | null>(
    null,
  )
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const element = host.current
    if (!element) return
    let renderer: T.WebGLRenderer
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setUnavailable(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6))
    element.appendChild(renderer.domElement)
    const scene = new T.Scene()
    const camera = new T.OrthographicCamera(-7, 7, 4, -4, 0.1, 60)
    const render = () => {
      const { clientWidth, clientHeight } = element
      if (!clientWidth || !clientHeight) return
      const ratio = clientWidth / clientHeight
      const width = Math.max(11.7, 6.7 * ratio)
      camera.left = -width / 2
      camera.right = width / 2
      camera.top = width / (2 * ratio)
      camera.bottom = -camera.top
      camera.updateProjectionMatrix()
      renderer.setSize(clientWidth, clientHeight)
      renderer.render(scene, camera)
    }
    world.current = { scene, camera, render }
    const observer = new ResizeObserver(render)
    observer.observe(element)
    return () => {
      world.current = null
      observer.disconnect()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    const studio = world.current
    if (!studio) return
    const { scene } = studio
    scene.add(new T.HemisphereLight(0xe3faff, 0x9276e8, 2.6))
    const key = new T.DirectionalLight(0xffffff, 2.1)
    key.position.set(-4, 8, 4)
    scene.add(key)
    model(scene, { id, choice, phase, coefficients })
    studio.render()
    return () => {
      scene.traverse((object) => {
        if (object instanceof T.Mesh) {
          object.geometry.dispose()
          ;(object.material as T.Material).dispose()
        }
      })
      scene.clear()
    }
  }, [id, choice, phase, coefficients])

  useEffect(() => {
    const studio = world.current
    if (!studio) return
    studio.camera.position.set(Math.sin(angle) * 11, 6.8, Math.cos(angle) * 11)
    studio.camera.lookAt(0, 0.86, 0)
    studio.render()
  }, [angle])

  return (
    <>
      <div ref={host} aria-hidden="true" className="absolute inset-0 [&>canvas]:block" />
      {unavailable && (
        <p className="absolute inset-8 grid place-items-center text-center text-sm text-slate-200">
          Tampilan 3D memerlukan WebGL. Kamu masih bisa menjalankan simulasi dan membaca hasilnya di
          panel kontrol.
        </p>
      )}
    </>
  )
}
