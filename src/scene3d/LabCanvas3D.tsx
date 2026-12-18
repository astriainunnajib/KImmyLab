'use client'

import { useEffect, useRef, useState } from 'react'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { Vessel } from '@/engine/chemistry/benchModel'

type Props = {
  vessel: Vessel
  fill: number
  color: number
  flow: number
  reagentColor: number
  salt: number
  copper: number
  stirring: boolean
}

const profiles: Record<Vessel, number[][]> = {
  flask: [
    [0.87, 0.08],
    [0.92, 0.15],
    [0.9, 0.25],
    [0.34, 1.3],
    [0.27, 1.48],
    [0.27, 1.97],
    [0.31, 2.02],
  ],
  beaker: [
    [0.74, 0.08],
    [0.79, 0.15],
    [0.8, 1.69],
    [0.83, 1.76],
  ],
  tube: [
    [0.12, 0.08],
    [0.24, 0.13],
    [0.3, 0.27],
    [0.3, 1.98],
    [0.33, 2.03],
  ],
}

function profileRadius(profile: number[][], height: number) {
  for (let i = 1; i < profile.length; i++) {
    const [r1, y1] = profile[i - 1]
    const [r2, y2] = profile[i]
    if (height <= y2) return T.MathUtils.lerp(r1, r2, (height - y1) / (y2 - y1))
  }
  return profile.at(-1)![0]
}

export default function LabCanvas3D(props: Props) {
  const host = useRef<HTMLDivElement>(null)
  const current = useRef(props)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    current.current = props
  }, [props])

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.setClearColor(0x000000, 0)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.domElement.className = 'block size-full touch-none'
    node.appendChild(renderer.domElement)
    const scene = new T.Scene()
    const environment = new RoomEnvironment()
    const pmrem = new T.PMREMGenerator(renderer)
    const environmentTarget = pmrem.fromScene(environment, 0.05)
    scene.environment = environmentTarget.texture
    environment.dispose()
    pmrem.dispose()
    scene.add(new T.HemisphereLight(0xe3f5ff, 0xa8a1bc, 2))
    const key = new T.DirectionalLight(0xffffff, 3)
    key.position.set(-3, 7, 5)
    key.castShadow = true
    key.shadow.mapSize.set(512, 512)
    key.shadow.radius = 3
    scene.add(key)
    const camera = new T.PerspectiveCamera(37, 1, 0.1, 40)
    camera.position.set(4.5, 3.5, 6.3)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 1.52, 0)
    controls.enableDamping = true
    controls.enablePan = false
    controls.minDistance = 3.8
    controls.maxDistance = 12
    controls.maxPolarAngle = Math.PI * 0.49
    controls.update()

    const glass = new T.MeshPhysicalMaterial({
      color: 0xf4fbff,
      transmission: 0.94,
      ior: 1.47,
      thickness: 0.2,
      roughness: 0.05,
      clearcoat: 1,
      side: T.DoubleSide,
    })
    const acrylic = new T.MeshStandardMaterial({ color: 0x526986, roughness: 0.32, metalness: 0.3 })
    const floor = new T.Mesh(
      new T.CircleGeometry(3.7, 72),
      new T.MeshStandardMaterial({ color: 0xc7d6e9, roughness: 0.54 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    const body = new T.Group()
    scene.add(body)
    for (const [name, profile] of Object.entries(profiles)) {
      const inner = profile
        .slice()
        .reverse()
        .map(([r, y]) => [r - 0.032, y])
      const wall = [[0, 0.08], ...profile, ...inner, [0, 0.115]]
      const mesh = new T.Mesh(
        new T.LatheGeometry(
          wall.map(([r, y]) => new T.Vector2(r, y)),
          96,
        ),
        glass,
      )
      mesh.name = name
      body.add(mesh)
    }

    const liquidMaterial = new T.MeshPhysicalMaterial({
      color: 0xbddeeb,
      roughness: 0.16,
      transmission: 0.24,
      thickness: 0.28,
      ior: 1.333,
      side: T.DoubleSide,
    })
    const liquid = new T.Mesh(new T.LatheGeometry(), liquidMaterial)
    scene.add(liquid)
    const meniscus = new T.Mesh(new T.TorusGeometry(1, 0.013, 8, 56), liquidMaterial)
    meniscus.rotation.x = -Math.PI / 2
    scene.add(meniscus)

    const burette = new T.Group()
    scene.add(burette)
    function cylinder(
      parent: T.Group,
      radius: number,
      height: number,
      material: T.Material,
      x: number,
      y: number,
      z = 0,
      open = false,
    ) {
      const part = new T.Mesh(new T.CylinderGeometry(radius, radius, height, 36, 1, open), material)
      part.position.set(x, y, z)
      parent.add(part)
      return part
    }
    cylinder(burette, 0.095, 1.1, glass, 0, 2.96, 0, true)
    cylinder(burette, 0.042, 0.2, glass, 0, 2.25, 0, true)
    const reagentMaterial = new T.MeshPhysicalMaterial({
      color: 0xc0eaff,
      roughness: 0.16,
      transmission: 0.18,
    })
    cylinder(burette, 0.07, 0.78, reagentMaterial, 0, 2.91)
    const stream = cylinder(burette, 0.017, 1, reagentMaterial, 0, 1.8)
    const stand = cylinder(burette, 0.045, 3.45, acrylic, -1.34, 1.73, -0.35)
    stand.castShadow = true
    cylinder(burette, 0.3, 0.1, acrylic, -1.34, 0.05, -0.35)
    const clamp = new T.Mesh(new T.BoxGeometry(1.4, 0.06, 0.075), acrylic)
    clamp.position.set(-0.67, 3.16, -0.32)
    burette.add(clamp)
    const valveMaterial = new T.MeshPhysicalMaterial({
      color: 0x1595aa,
      roughness: 0.25,
      clearcoat: 0.8,
    })
    const valve = new T.Mesh(new T.BoxGeometry(0.25, 0.06, 0.1), valveMaterial)
    valve.position.set(0, 2.39, 0.1)
    burette.add(valve)

    const droplets = new T.InstancedMesh(new T.SphereGeometry(0.035, 10, 8), reagentMaterial, 10)
    droplets.frustumCulled = false
    scene.add(droplets)
    const crystals = new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 0),
      new T.MeshStandardMaterial({ roughness: 0.4 }),
      36,
    )
    const white = new T.Color(0xf6f6ff)
    const bronze = new T.Color(0xbd7550)
    for (let i = 0; i < 36; i++) crystals.setColorAt(i, i < 24 ? white : bronze)
    crystals.frustumCulled = false
    scene.add(crystals)
    const dummy = new T.Object3D()
    const targetColor = new T.Color()
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = node
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    resize()

    let prevVessel: Vessel | undefined
    let prevFill = -1
    let previousSalt = 0
    let previousCopper = 0
    let saltAdded = -2
    let copperAdded = -2
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let visible = true
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    intersection.observe(node)
    renderer.setAnimationLoop((time) => {
      if (!visible || !node.clientWidth) return
      const { vessel, fill, color, flow, reagentColor, salt, copper, stirring } = current.current
      const t = time / 1000
      if (salt > previousSalt + 0.01) saltAdded = t
      if (copper > previousCopper + 0.01) copperAdded = t
      previousSalt = salt
      previousCopper = copper
      const profile = profiles[vessel]
      const top = vessel === 'flask' ? 1.25 : vessel === 'beaker' ? 1.6 : 1.8
      const height =
        0.116 + (top - 0.116) * (vessel === 'flask' ? 1 - Math.pow(1 - fill, 1.5) : fill)
      const quantized = Math.round(fill * 500)
      if (prevVessel !== vessel || prevFill !== quantized) {
        prevVessel = vessel
        prevFill = quantized
        body.children.forEach((mesh) => {
          mesh.visible = mesh.name === vessel
        })
        const contour = [
          new T.Vector2(0, 0.116),
          new T.Vector2(profileRadius(profile, 0.116) - 0.04, 0.116),
        ]
        for (const [r, y] of profile)
          if (y > 0.116 && y < height) contour.push(new T.Vector2(r - 0.04, y))
        contour.push(
          new T.Vector2(profileRadius(profile, height) - 0.04, height),
          new T.Vector2(0, height),
        )
        liquid.geometry.dispose()
        liquid.geometry = new T.LatheGeometry(contour, 64)
      }
      liquid.visible = fill > 0.001
      liquidMaterial.color.lerp(targetColor.setHex(color), 0.14)
      reagentMaterial.color.setHex(reagentColor)
      valve.rotation.z = Math.PI * 0.5 * flow
      const gap = 2.15 - height
      stream.visible = flow >= 0.65 && fill < 1
      stream.position.y = height + gap / 2
      stream.scale.y = gap
      droplets.count = flow > 0 && flow < 0.65 && fill < 1 ? Math.ceil(flow * 13) : 0
      for (let i = 0; i < droplets.count; i++) {
        dummy.position.set(0, 2.15 - ((t * 2.6 + i * 0.28) % 1) * gap, 0)
        dummy.scale.set(0.66, 1.35, 0.66)
        dummy.updateMatrix()
        droplets.setMatrixAt(i, dummy.matrix)
      }
      droplets.instanceMatrix.needsUpdate = true
      meniscus.visible = liquid.visible && (flow > 0 || stirring) && !reducedMotion
      meniscus.position.y = height + 0.004
      const wave = (t * 1.7) % 1
      meniscus.scale.setScalar((profileRadius(profile, height) - 0.045) * (0.15 + 0.79 * wave))
      for (let i = 0; i < 36; i++) {
        const mass = i < 24 ? salt : copper
        const since = Math.max(0, t - (i < 24 ? saltAdded : copperAdded))
        const theta = i * 2.4 + (stirring && !reducedMotion ? t * 1.6 : 0)
        const r = (profileRadius(profile, 0.2) - 0.06) * (0.23 + (i % 8) * 0.075)
        const scale = mass > 0 ? Math.min(0.078, 0.02 * Math.cbrt(mass)) : 0
        dummy.scale.setScalar(scale)
        dummy.position.set(
          Math.sin(theta) * r,
          0.16 + (reducedMotion ? 0 : Math.max(0, 1 - since * 2) ** 2 * 1.7),
          Math.cos(theta) * r,
        )
        dummy.rotation.set(i, theta, i * 0.33)
        dummy.updateMatrix()
        crystals.setMatrixAt(i, dummy.matrix)
      }
      crystals.instanceMatrix.needsUpdate = true
      controls.update()
      renderer.render(scene, camera)
    })

    const lost = () => setFailed(true)
    renderer.domElement.addEventListener('webglcontextlost', lost)
    return () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      intersection.disconnect()
      controls.dispose()
      const resources = new Set<T.BufferGeometry | T.Material>()
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          resources.add(obj.geometry)
          if (obj.material instanceof T.Material) resources.add(obj.material)
        }
      })
      resources.forEach((resource) => resource.dispose())
      droplets.dispose()
      crystals.dispose()
      key.shadow.dispose()
      environmentTarget.dispose()
      renderer.dispose()
      renderer.domElement.removeEventListener('webglcontextlost', lost)
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div className="absolute inset-0">
      <div
        ref={host}
        role="img"
        aria-label="Meja virtual dengan buret dan wadah yang bisa diputar"
        className="size-full"
      />
      {failed && (
        <p className="absolute inset-x-5 top-1/2 rounded-xl bg-slate-950 p-4 text-center text-sm text-white">
          WebGL tidak tersedia. Kontrol dan pembacaan simulasi tetap bisa digunakan.
        </p>
      )}
    </div>
  )
}
