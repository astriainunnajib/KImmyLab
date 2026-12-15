import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { atoms, flames, ratios, type LabId } from './experiments'
import { xiExperiments, type XIExperiment } from './grade-xi'

type Props = {
  id: LabId | XIExperiment['id']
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
  const xi: XIExperiment | undefined = xiExperiments.find((entry) => entry.id === id)
  const preset = xi?.presets[choice]
  const rod = (from: T.Vector3, to: T.Vector3, radius: number, tint: number) => {
    const midpoint = from.clone().lerp(to, 0.5)
    const shaft = round(midpoint.x, midpoint.y, midpoint.z, radius, from.distanceTo(to), tint)
    shaft.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.clone().sub(from).normalize())
  }
  const thermometer = (x: number, z: number, temperature: number) => {
    const color = temperature >= 30 ? 0xff737e : 0x64cffb
    const length = 0.34 + (temperature - 20) * 0.032
    box(x, 1.51, z, 0.3, 2.12, 0.19, 0xadc8e6)
    box(x, 0.6 + length / 2, z + 0.11, 0.09, length, 0.06, color)
    bead(x, 0.61, z + 0.15, 0.12, color)
    for (let i = 0; i < 7; i++)
      box(x + 0.09, 0.76 + i * 0.24, z + 0.11, 0.07, 0.018, 0.034, 0x223958)
  }
  const timer = (x: number, elapsed: boolean) => {
    box(x, 0.45, 0, 1.35, 0.73, 0.83, 0x34416c)
    box(x, 0.49, 0.43, 1.06, 0.4, 0.05, 0x121c37)
    for (let i = 0; i < 3; i++)
      box(x + (i - 1) * 0.29, 0.49, 0.47, 0.18, 0.06, 0.04, elapsed ? 0x77efad : lilac)
    box(x, 0.85, 0, 0.32, 0.15, 0.31, teal)
  }
  const flask = (x: number, liquid: number) => {
    round(x, 0.56, 0, 0.29, 0.83, 0x9bdcff, 0.35, 0.73, true)
    round(x, 1.16, 0, 0.28, 0.43, 0x9bdcff, 0.47, 0.28, true)
    round(x, 0.34, 0, 0.53, 0.34, liquid, 1, 0.6)
    round(x, 1.37, 0, 0.3, 0.075, 0xb9e8fc, 0.8, 0.3, true)
  }
  if (id === 'xi-flame') {
    burner(-1.1)
    if (phase) flame(-1.1, preset?.value ?? 0xf1c782)
    box(1.35, 0.27, 0, 3, 0.38, 1.25, 0x554b93)
    for (let i = 0; i < 5; i++) {
      const x = 0.3 + i * 0.51
      const rise = i === choice ? 0.25 : 0
      round(x, 0.81 + rise, 0, 0.16, 0.64, 0xb7d6fa, 0.75)
      round(x, 1.15 + rise, 0, 0.18, 0.12, i === choice ? teal : 0x243159)
    }
  } else if (id === 'xi-shape' || id === 'xi-isomer') {
    stand(0)
    if (phase) {
      const vector = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
      const center = vector(0, 1.73, 0)
      if (id === 'xi-shape') {
        const degree = ([109.47, 107, 104.5][choice] * Math.PI) / 180
        const count = [4, 3, 2][choice]
        const down = choice < 2 ? Math.sqrt((Math.cos(degree) + 0.5) / 1.5) : Math.cos(degree / 2)
        const radius = Math.sqrt(1 - down ** 2)
        bead(center.x, center.y, center.z, 0.35, [0x55768e, 0x626afb, 0xfe657b][choice])
        for (let i = 0; i < count; i++) {
          const a = i * (choice === 2 ? Math.PI : (Math.PI * 2) / 3)
          const tip = center
            .clone()
            .add(
              i === 3
                ? vector(0, 1.2, 0)
                : vector(Math.cos(a) * radius, -down, Math.sin(a) * radius).multiplyScalar(1.2),
            )
          rod(center, tip, 0.08, 0xabcce0)
          bead(tip.x, tip.y, tip.z, 0.22, 0xe5f8ff)
        }
      } else {
        const positions =
          choice === 0
            ? [
                vector(-1.62, 1.38, 0),
                vector(-0.54, 1.95, 0),
                vector(0.54, 1.38, 0),
                vector(1.62, 1.95, 0),
              ]
            : [vector(-1.08, 1.16, 0), center, vector(1.08, 1.16, 0), vector(0, 2.95, 0)]
        positions.forEach((point, i) => {
          if (i) rod(positions[choice && i > 1 ? 1 : i - 1], point, 0.11, lilac)
          bead(point.x, point.y, point.z, 0.32, teal)
        })
      }
    }
  } else if (id === 'xi-limit') {
    const counts = phase
      ? [
          [2, 0, 2],
          [0, 1, 2],
          [0, 0, 4],
        ][choice]
      : [
          [4, 1, 0],
          [2, 2, 0],
          [4, 2, 0],
        ][choice]
    counts.forEach((count, i) => {
      const x = (i - 1) * 2.55
      box(x, 0.22, 0, 2.25, 0.35, 3.75, [0x376d88, 0x844b72, 0x5d5198][i])
      for (let j = 0; j < count; j++) {
        const dx = x + (j % 2 ? 0.52 : -0.52)
        const z = j < 2 ? -0.78 : 0.78
        bead(dx, 0.68, z, i === 0 ? 0.17 : 0.22, i === 0 ? 0xe2faff : 0xff747f)
        bead(dx - 0.24, 0.63, z + 0.16, i === 1 ? 0.22 : 0.17, i === 1 ? 0xff747f : 0xe2faff)
        if (i === 2) bead(dx + 0.24, 0.63, z + 0.16, 0.17, 0xe2faff)
      }
    })
  } else if (id === 'xi-thermal' || id === 'xi-calorimeter') {
    const heat = phase ? (preset?.value ?? 25) : 25
    if (id === 'xi-calorimeter') {
      round(-0.8, 0.79, 0, 0.84, 1.33, 0xc7d6ef, 1, 0.64)
      round(-0.8, 1.49, 0, 0.9, 0.19, 0x5d54a5)
      stand(1.92)
      if (!phase)
        for (let i = 0; i < 4 + choice * 5; i++)
          bead(1.53 + (i % 3) * 0.3, 0.64, -0.3 + Math.floor(i / 3) * 0.3, 0.12, 0xf1fbff)
    } else {
      vessel(-0.8, 0, 1.62, 0x67c7df, 0.69, 0.77)
      vessel(2.15, 0, 0.99, choice ? 0x88dcb0 : 0xdeebff, 0.4)
      if (phase)
        for (let i = 0; i < 6; i++)
          bead(
            -0.8 + Math.sin(i * 2.4) * 0.45,
            0.85 + i * 0.12,
            Math.cos(i * 2.4) * 0.36,
            0.08,
            0xdafffb,
          )
    }
    thermometer(-0.66, 0.2, heat)
  } else if (id === 'xi-concentration' || id === 'xi-temperature') {
    timer(2.65, Boolean(phase))
    box(-1.18, 0.075, 0, 1.9, 0.05, 1.9, 0xdcefff)
    if (!phase)
      for (const direction of [-1, 1]) {
        box(-1.18, 0.11, 0, 1.55, 0.03, 0.13, 0x263050).rotation.y = (direction * Math.PI) / 4
      }
    vessel(-1.18, 0, 1.6, phase ? 0xdbcd6e : 0xacc8ad, phase ? 1.04 : 0.14, 0.83)
    if (id === 'xi-temperature') thermometer(0.2, 0, preset?.value ?? 25)
    else if (!phase)
      for (let i = 0; i < 4 + choice * 3; i++)
        bead(
          -1.15 + Math.sin(i * 2) * 0.52,
          0.34 + (i % 3) * 0.18,
          Math.cos(i * 2) * 0.51,
          0.06,
          teal,
        )
  } else if (id === 'xi-surface' || id === 'xi-catalyst') {
    flask(-0.95, id === 'xi-surface' ? 0x65dcca : 0xaaa0fa)
    timer(2.13, Boolean(phase))
    if (id === 'xi-surface') {
      const balloon = bead(-0.95, phase ? 2.2 : 1.56, 0, phase ? 0.78 : 0.3, lilac)
      balloon.scale.y = phase ? 1.16 : 0.65
      if (!phase)
        for (let i = 0; i < (choice ? 13 : 4); i++)
          bead(
            -0.95 + Math.sin(i * 2.4) * 0.64,
            0.17,
            1.31 + Math.cos(i * 2.4) * 0.33,
            choice ? 0.06 : 0.16,
            0xf1efff,
          )
    } else if (phase) {
      for (let i = 0; i < (preset?.value ?? 0); i++)
        bead(
          -0.95 + Math.sin(i * 2.4) * 0.29,
          0.59 + i * 0.115,
          Math.cos(i * 2.4) * 0.28,
          0.14 - (i % 3) * 0.02,
          0xe0fffa,
        )
    }
  } else if (id === 'xi-reversal') {
    const blue = choice === Number(Boolean(phase))
    stand(-0.75)
    round(-0.75, 0.62, 0, 0.84, 0.28, 0xd4e1f4, 1, 0.57)
    for (let i = 0; i < 11; i++)
      bead(
        -0.75 + Math.sin(i * 2.4) * 0.53,
        0.81 + (i % 3) * 0.07,
        Math.cos(i * 2.4) * 0.44,
        0.14,
        blue ? 0x2784ef : 0xe8eff9,
      )
    if (choice === 0) burner(1.68)
    else {
      const pipette = round(1.44, 1.37, 0, 0.11, 1.33, 0xa2e5ff)
      pipette.rotation.z = -0.52
      bead(1.84, 2, 0, 0.25, lilac)
    }
  } else if (id === 'xi-shift') {
    box(0, 0.27, 0, 5.16, 0.41, 1.35, 0x554b93)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.6
      const tested = phase && i === choice && choice !== 0
      round(x, 1.21, 0, 0.42, 1.96, 0xaccbf5, 0.32, 0.42, true)
      round(x, 0.86, 0, 0.36, 0.88, tested ? 0xab1641 : 0xeb7782)
      round(x, 2.19, 0, 0.45, 0.1, i === choice ? teal : 0x9cb5e1, 0.83, 0.45, true)
    }
  } else if (id === 'atom') {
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
