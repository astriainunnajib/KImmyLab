'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { OrbitalSpec } from './ions-and-vsepr-data'

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return true
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    if (!gl) return true
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER
    const gpu = String(gl.getParameter(param))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)
  } catch {
    return true
  }
}

function createStudioRenderer(container: HTMLDivElement, alpha = true) {
  const isSoftwareGl = detectSoftwareGl()
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2))
  renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false)
  renderer.domElement.className = 'block size-full touch-none outline-none'
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex
  pmrem.dispose()

  const hemi = new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 1.3)
  scene.add(hemi)
  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.45)
  keyLight.position.set(5, 8, 6)
  scene.add(keyLight)
  const rimLight = new THREE.DirectionalLight(0xc7e6ff, 0.7)
  rimLight.position.set(-6, -4, -5)
  scene.add(rimLight)

  return { renderer, scene, envTex, isSoftwareGl }
}

function scheduleAfterDraw(
  renderer: THREE.WebGLRenderer,
  cb: () => void,
  setTimer: (id: number) => void,
) {
  const gl = renderer.getContext() as WebGL2RenderingContext
  if (!gl || typeof gl.fenceSync !== 'function') {
    setTimer(window.setTimeout(cb, 90))
    return
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
  gl.flush()
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS)
    if (state === gl.UNSIGNALED) {
      setTimer(window.setTimeout(poll, 8))
    } else {
      if (sync) gl.deleteSync(sync)
      setTimer(window.setTimeout(cb, 85))
    }
  }
  setTimer(window.setTimeout(poll, 8))
}

function disposeScene(scene: THREE.Scene, envTex: THREE.Texture, renderer: THREE.WebGLRenderer) {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      obj.geometry.dispose()
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
      else obj.material.dispose()
    }
  })
  envTex.dispose()
  renderer.dispose()
  renderer.domElement.remove()
}

// ---------------------------------------------------------------------------
// 1. 3D Bohr Atomic Structure (Struktur Tab)
// ---------------------------------------------------------------------------
export function BohrAtom3D({
  z,
  shells,
  playing = true,
  speed = 1,
}: {
  z: number
  shells: number[]
  playing?: boolean
  speed?: number
}) {
  const mountRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ playing, speed })
  stateRef.current = { playing, speed }

  useEffect(() => {
    const node = mountRef.current
    if (!node) return
    let ctx: ReturnType<typeof createStudioRenderer>
    try {
      ctx = createStudioRenderer(node, true)
    } catch {
      return
    }
    const { renderer, scene, envTex, isSoftwareGl } = ctx
    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, node.clientWidth) / Math.max(1, node.clientHeight),
      0.1,
      100,
    )
    const maxRadius = 1.15 + shells.length * 0.62
    camera.position.set(0, maxRadius * 1.15, maxRadius * 2.15)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = !isSoftwareGl
    controls.minDistance = maxRadius * 1.05
    controls.maxDistance = maxRadius * 4.5

    const root = new THREE.Group()
    scene.add(root)

    // Composite Nucleus (Cluster of coral-red protons & cool-slate neutrons)
    const nucleusGroup = new THREE.Group()
    const nucleonCount = Math.min(Math.max(z * 2, 1), 36)
    const nucGeo = new THREE.SphereGeometry(0.145, 16, 16)
    const protonMat = new THREE.MeshStandardMaterial({ color: 0xe64949, roughness: 0.3, metalness: 0.1 })
    const neutronMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.15 })
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < nucleonCount; i++) {
      const y = nucleonCount === 1 ? 0 : 1 - (i / (nucleonCount - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      const dist = nucleonCount === 1 ? 0 : 0.14 + Math.cbrt(nucleonCount) * 0.115
      const mesh = new THREE.Mesh(nucGeo, i % 2 === 0 ? protonMat : neutronMat)
      mesh.position.set(Math.cos(theta) * r * dist, y * dist, Math.sin(theta) * r * dist)
      nucleusGroup.add(mesh)
    }
    root.add(nucleusGroup)

    // Concentric Electron Shells + Orbiting Royal-Blue Electrons
    const electronGeo = new THREE.SphereGeometry(0.095, 16, 16)
    const electronMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x1e40af,
      emissiveIntensity: 0.22,
      roughness: 0.2,
      metalness: 0.15,
    })

    const shellGroups: Array<{ group: THREE.Group; rate: number }> = []
    shells.forEach((count, sIdx) => {
      const radius = 0.95 + sIdx * 0.58
      const ringGeo = new THREE.TorusGeometry(radius, 0.012, 10, 96)
      const isOuter = sIdx === shells.length - 1
      const ringMat = new THREE.MeshBasicMaterial({
        color: isOuter ? 0x64748b : 0x94a3b8,
        transparent: true,
        opacity: isOuter ? 0.55 : 0.36,
      })
      const sGroup = new THREE.Group()
      // Subtle artistic tilt on inner shells so it reads unmistakably 3D
      sGroup.rotation.x = Math.PI / 2 + (sIdx % 2 === 0 ? 0.12 : -0.1)
      sGroup.rotation.y = (sIdx * 0.25) % 0.6

      const ringMesh = new THREE.Mesh(ringGeo, ringMat)
      sGroup.add(ringMesh)

      for (let e = 0; e < count; e++) {
        const angle = (e / count) * Math.PI * 2
        const eMesh = new THREE.Mesh(electronGeo, electronMat)
        eMesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0)
        sGroup.add(eMesh)
      }

      root.add(sGroup)
      shellGroups.push({
        group: sGroup,
        rate: (sIdx % 2 === 0 ? 1 : -1) * (0.65 / (1 + sIdx * 0.28)),
      })
    })

    const ro = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return
      camera.aspect = node.clientWidth / node.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(node.clientWidth, node.clientHeight, false)
    })
    ro.observe(node)

    let active = true
    let frameId = 0
    let timerId = 0
    let lastTime = performance.now()

    const renderTick = () => {
      if (!active) return
      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now

      if (stateRef.current.playing) {
        const spd = stateRef.current.speed
        nucleusGroup.rotation.y += dt * 0.4 * spd
        for (const sg of shellGroups) {
          sg.group.rotation.z += dt * sg.rate * spd
        }
      }
      controls.update()
      renderer.render(scene, camera)

      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, renderTick, (id) => {
          timerId = id
        })
      } else {
        frameId = requestAnimationFrame(renderTick)
      }
    }

    renderTick()

    return () => {
      active = false
      cancelAnimationFrame(frameId)
      clearTimeout(timerId)
      ro.disconnect()
      controls.dispose()
      disposeScene(scene, envTex, renderer)
    }
  }, [z, shells])

  return (
    <div
      ref={mountRef}
      data-testid="bohr-3d-canvas"
      className="size-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label={`Model atom Bohr 3D nomor atom ${z}`}
    />
  )
}

// ---------------------------------------------------------------------------
// 2. Dark Cosmic Orbital Cloud & Curves (Orbital Tab inside Element Modal)
// ---------------------------------------------------------------------------
export function ElementOrbital3D({
  z,
  shells,
  mode,
  activeShellIndex,
  playing = true,
  speed = 1,
}: {
  z: number
  shells: number[]
  mode: 'densitas' | 'orbital' | 'kulit'
  activeShellIndex: number | null
  playing?: boolean
  speed?: number
}) {
  const mountRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({ playing, speed })
  stateRef.current = { playing, speed }

  useEffect(() => {
    const node = mountRef.current
    if (!node) return
    let ctx: ReturnType<typeof createStudioRenderer>
    try {
      ctx = createStudioRenderer(node, false)
    } catch {
      return
    }
    const { renderer, scene, envTex, isSoftwareGl } = ctx
    scene.background = new THREE.Color(0x050911)

    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, node.clientWidth) / Math.max(1, node.clientHeight),
      0.1,
      100,
    )
    camera.position.set(0, 1.4, 5.4)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = !isSoftwareGl

    const root = new THREE.Group()
    scene.add(root)

    // Glowing gold core nucleus
    const coreGeo = new THREE.SphereGeometry(0.16, 20, 20)
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfde047 })
    root.add(new THREE.Mesh(coreGeo, coreMat))

    const haloGeo = new THREE.SphereGeometry(0.32, 20, 20)
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.22,
    })
    root.add(new THREE.Mesh(haloGeo, haloMat))

    // Seeded pseudo-random for deterministic beauty
    let seed = (z * 9301 + (activeShellIndex ?? 7) * 49297 + mode.length * 233) >>> 0
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    if (mode === 'orbital') {
      // Glowing cyan-yellow parametric 3D orbital curves (matching 00:22-00:32 in video!)
      const curveCount = activeShellIndex !== null ? 14 : 22
      const scale = activeShellIndex !== null ? 1.15 + activeShellIndex * 0.35 : 2.15
      for (let i = 0; i < curveCount; i++) {
        const pts: THREE.Vector3[] = []
        const phase = (i / curveCount) * Math.PI * 2
        const tilt = ((i % 5) - 2) * 0.38
        const lobeType = (z + i) % 3
        for (let t = 0; t <= 90; t++) {
          const u = (t / 90) * Math.PI * 2
          let r = scale * (0.55 + 0.45 * Math.cos(2 * u))
          if (lobeType === 0) r = scale * Math.abs(Math.sin(u))
          else if (lobeType === 1) r = scale * (0.4 + 0.6 * Math.abs(Math.sin(2 * u)))
          const x = r * Math.cos(u)
          const y = r * Math.sin(u) * Math.cos(tilt)
          const zCoord = r * Math.sin(u) * Math.sin(tilt)
          const v = new THREE.Vector3(x, y, zCoord)
          v.applyAxisAngle(new THREE.Vector3(0, 1, 0), phase * 0.5)
          pts.push(v)
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts)
        const c = new THREE.Color().setHSL(0.47 - (i / curveCount) * 0.34, 0.88, 0.58)
        const mat = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.58 })
        root.add(new THREE.Line(geo, mat))
      }
    }

    // Probability density point cloud
    const pointCount = isSoftwareGl ? 1800 : 3200
    const positions = new Float32Array(pointCount * 3)
    const colors = new Float32Array(pointCount * 3)
    const shellScale = activeShellIndex !== null ? 0.9 + activeShellIndex * 0.55 : 2.2
    const cInner = new THREE.Color(0xfef08a)
    const cMid = new THREE.Color(0x2dd4bf)
    const cOuter = new THREE.Color(0x1d4ed8)
    const tmpCol = new THREE.Color()

    for (let i = 0; i < pointCount; i++) {
      const u = rand() * Math.PI * 2
      const v = Math.acos(2 * rand() - 1)
      let r: number
      if (mode === 'kulit') {
        const sIdx = activeShellIndex !== null ? activeShellIndex : Math.floor(rand() * shells.length)
        const baseR = 0.65 + sIdx * 0.45
        r = baseR + (rand() - 0.5) * 0.16
      } else {
        const radial = Math.pow(rand(), 0.72) * shellScale
        const lobeMod = mode === 'orbital' ? 0.55 + 0.45 * Math.abs(Math.cos(v)) : 1
        r = radial * lobeMod
      }
      const x = r * Math.sin(v) * Math.cos(u)
      const y = r * Math.cos(v)
      const zCoord = r * Math.sin(v) * Math.sin(u)
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = zCoord

      const t = Math.min(1, r / (shellScale * 1.15))
      if (t < 0.4) tmpCol.lerpColors(cInner, cMid, t / 0.4)
      else tmpCol.lerpColors(cMid, cOuter, (t - 0.4) / 0.6)
      colors[i * 3] = tmpCol.r
      colors[i * 3 + 1] = tmpCol.g
      colors[i * 3 + 2] = tmpCol.b
    }

    const ptGeo = new THREE.BufferGeometry()
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    ptGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    const ptMat = new THREE.PointsMaterial({
      size: mode === 'densitas' ? 0.055 : 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    root.add(new THREE.Points(ptGeo, ptMat))

    const ro = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return
      camera.aspect = node.clientWidth / node.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(node.clientWidth, node.clientHeight, false)
    })
    ro.observe(node)

    let active = true
    let frameId = 0
    let timerId = 0
    let lastTime = performance.now()

    const tick = () => {
      if (!active) return
      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      if (stateRef.current.playing) {
        root.rotation.y += dt * 0.25 * stateRef.current.speed
        root.rotation.x += dt * 0.08 * stateRef.current.speed
      }
      controls.update()
      renderer.render(scene, camera)
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id
        })
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }
    tick()

    return () => {
      active = false
      cancelAnimationFrame(frameId)
      clearTimeout(timerId)
      ro.disconnect()
      controls.dispose()
      disposeScene(scene, envTex, renderer)
    }
  }, [z, shells, mode, activeShellIndex])

  return (
    <div
      ref={mountRef}
      data-testid="orbital-3d-canvas"
      className="size-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label={`Visualisasi awan elektron 3D mode ${mode}`}
    />
  )
}

// ---------------------------------------------------------------------------
// 3. SPDF Orbital 3D Renderer (Atlas Orbital SPDF: Transparan / Padat / Massa Jenis)
// ---------------------------------------------------------------------------
function evalSphericalHarmonic(orbitalId: string, x: number, y: number, z: number): number {
  const r2 = x * x + y * y + z * z || 1e-6
  const r = Math.sqrt(r2)
  const ux = x / r
  const uy = y / r
  const uz = z / r
  switch (orbitalId) {
    case 's': return 0.72
    case 'px': return ux * 1.35
    case 'py': return uy * 1.35
    case 'pz': return uz * 1.35
    case 'dz2': return (3 * uz * uz - 1) * 0.78
    case 'dxz': return 2.2 * ux * uz
    case 'dyz': return 2.2 * uy * uz
    case 'dx2y2': return 1.15 * (ux * ux - uy * uy)
    case 'dxy': return 2.2 * ux * uy
    case 'fz3': return 0.85 * uz * (5 * uz * uz - 3)
    case 'fxz2': return 1.15 * ux * (5 * uz * uz - 1)
    case 'fyz2': return 1.15 * uy * (5 * uz * uz - 1)
    case 'fzx2y2': return 2.4 * uz * (ux * ux - uy * uy)
    case 'fxyz': return 4.2 * ux * uy * uz
    case 'fxx23y2': return 1.45 * ux * (ux * ux - 3 * uy * uy)
    case 'fy3x2y2': return 1.45 * uy * (3 * ux * ux - uy * uy)
    default: return 0.7
  }
}

export function SpdfOrbital3D({
  orbital,
  viewMode,
  nLevel,
}: {
  orbital: OrbitalSpec
  viewMode: 'transparan' | 'padat' | 'densitas'
  nLevel: number
}) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = mountRef.current
    if (!node) return
    let ctx: ReturnType<typeof createStudioRenderer>
    try {
      ctx = createStudioRenderer(node, viewMode !== 'densitas')
    } catch {
      return
    }
    const { renderer, scene, envTex, isSoftwareGl } = ctx
    if (viewMode === 'densitas') {
      scene.background = new THREE.Color(0x06070c)
    }

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, node.clientWidth) / Math.max(1, node.clientHeight),
      0.1,
      100,
    )
    camera.position.set(2.9, 2.2, 3.8)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = !isSoftwareGl

    const root = new THREE.Group()
    scene.add(root)

    if (viewMode === 'densitas') {
      // Glowing Monte-Carlo probability density cloud (orange-gold core -> magenta -> violet outer, matching 03:53 & 04:04!)
      let seed = (orbital.id.charCodeAt(0) * 19937 + orbital.id.length * 7919 + nLevel * 101) >>> 0
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0
        return seed / 4294967296
      }
      const targetPts = isSoftwareGl ? 2400 : 4800
      const positions = new Float32Array(targetPts * 3)
      const colors = new Float32Array(targetPts * 3)
      const cHot = new THREE.Color(0xfef08a)
      const cWarm = new THREE.Color(0xf97316)
      const cMag = new THREE.Color(0xc026d3)
      const cDeep = new THREE.Color(0x4c1d95)
      const tmp = new THREE.Color()

      let placed = 0
      let attempts = 0
      const radialNodes = Math.max(0, nLevel - orbital.l - 1)

      while (placed < targetPts && attempts < targetPts * 28) {
        attempts++
        const x = (rand() * 2 - 1) * 2.2
        const y = (rand() * 2 - 1) * 2.2
        const z = (rand() * 2 - 1) * 2.2
        const r = Math.sqrt(x * x + y * y + z * z)
        if (r > 2.2 || r < 0.04) continue
        const ang = evalSphericalHarmonic(orbital.id, x, y, z)
        const radOsc = radialNodes > 0 ? Math.pow(Math.cos(radialNodes * r * 1.45), 2) : 1
        const prob = Math.min(1, ang * ang * Math.exp(-r * 1.15) * (0.25 + 0.75 * radOsc) * 2.2)
        if (rand() < prob) {
          positions[placed * 3] = x
          positions[placed * 3 + 1] = y
          positions[placed * 3 + 2] = z
          const pNorm = Math.min(1, prob * 1.35)
          if (pNorm > 0.72) tmp.lerpColors(cWarm, cHot, (pNorm - 0.72) / 0.28)
          else if (pNorm > 0.35) tmp.lerpColors(cMag, cWarm, (pNorm - 0.35) / 0.37)
          else tmp.lerpColors(cDeep, cMag, pNorm / 0.35)
          colors[placed * 3] = tmp.r
          colors[placed * 3 + 1] = tmp.g
          colors[placed * 3 + 2] = tmp.b
          placed++
        }
      }

      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(positions.slice(0, placed * 3), 3))
      geo.setAttribute('color', new THREE.BufferAttribute(colors.slice(0, placed * 3), 3))
      const mat = new THREE.PointsMaterial({
        size: 0.055,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      root.add(new THREE.Points(geo, mat))
    } else {
      // Parametric spherical-harmonic surface mesh split by positive / negative phase color!
      const uSteps = 44
      const vSteps = 28
      const buildPhaseMesh = (sign: 1 | -1, hex: string) => {
        const verts: number[] = []
        const indices: number[] = []
        const grid: number[][] = []

        for (let iv = 0; iv <= vSteps; iv++) {
          const theta = (iv / vSteps) * Math.PI
          const row: number[] = []
          for (let iu = 0; iu <= uSteps; iu++) {
            const phi = (iu / uSteps) * Math.PI * 2
            const dx = Math.sin(theta) * Math.cos(phi)
            const dy = Math.cos(theta)
            const dz = Math.sin(theta) * Math.sin(phi)
            const val = evalSphericalHarmonic(orbital.id, dx, dy, dz)
            const radius = val * sign > 0 ? Math.abs(val) * 1.28 : 0
            row.push(verts.length / 3)
            verts.push(dx * radius, dy * radius, dz * radius)
          }
          grid.push(row)
        }

        for (let iv = 0; iv < vSteps; iv++) {
          for (let iu = 0; iu < uSteps; iu++) {
            const a = grid[iv][iu]
            const b = grid[iv + 1][iu]
            const c = grid[iv + 1][iu + 1]
            const d = grid[iv][iu + 1]
            indices.push(a, b, d, b, c, d)
          }
        }

        const geo = new THREE.BufferGeometry()
        geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
        geo.setIndex(indices)
        geo.computeVertexNormals()

        const isTrans = viewMode === 'transparan'
        const mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(hex),
          roughness: isTrans ? 0.18 : 0.22,
          metalness: 0.05,
          clearcoat: 0.8,
          clearcoatRoughness: 0.15,
          transparent: isTrans,
          opacity: isTrans ? 0.72 : 1,
          side: THREE.DoubleSide,
          depthWrite: !isTrans,
        })
        return new THREE.Mesh(geo, mat)
      }

      root.add(buildPhaseMesh(1, orbital.accentColor))
      if (orbital.type !== 's') {
        root.add(buildPhaseMesh(-1, orbital.secondaryColor))
      }
    }

    const ro = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return
      camera.aspect = node.clientWidth / node.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(node.clientWidth, node.clientHeight, false)
    })
    ro.observe(node)

    let active = true
    let frameId = 0
    let timerId = 0
    let lastTime = performance.now()

    const tick = () => {
      if (!active) return
      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      root.rotation.y += dt * 0.32
      controls.update()
      renderer.render(scene, camera)
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id
        })
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }
    tick()

    return () => {
      active = false
      cancelAnimationFrame(frameId)
      clearTimeout(timerId)
      ro.disconnect()
      controls.dispose()
      disposeScene(scene, envTex, renderer)
    }
  }, [orbital, viewMode, nLevel])

  return (
    <div
      ref={mountRef}
      data-testid="spdf-3d-canvas"
      className="size-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label={`Model orbital 3D ${orbital.label}`}
    />
  )
}

// ---------------------------------------------------------------------------
// 4. VSEPR 3D Molecule Renderer (Bentuk Molekul Studio)
// ---------------------------------------------------------------------------
export interface VseprBondItem {
  order: 1 | 2 | 3
}

export function MoleculeVsepr3D({
  atomPositions,
  lonePairPositions,
  bonds,
  centralColor = '#0d9488',
  outerColor = '#f8fafc',
  showLonePairs = true,
  showAngles = false,
  showContours = false,
  showPolarity = false,
  isPolar = false,
  resetSignal = 0,
}: {
  atomPositions: Array<[number, number, number]>
  lonePairPositions: Array<[number, number, number]>
  bonds: VseprBondItem[]
  centralColor?: string
  outerColor?: string
  showLonePairs?: boolean
  showAngles?: boolean
  showContours?: boolean
  showPolarity?: boolean
  isPolar?: boolean
  resetSignal?: number
}) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = mountRef.current
    if (!node) return
    let ctx: ReturnType<typeof createStudioRenderer>
    try {
      ctx = createStudioRenderer(node, true)
    } catch {
      return
    }
    const { renderer, scene, envTex, isSoftwareGl } = ctx
    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, node.clientWidth) / Math.max(1, node.clientHeight),
      0.1,
      100,
    )
    camera.position.set(2.4, 1.9, 5.2)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = !isSoftwareGl

    const root = new THREE.Group()
    scene.add(root)

    const bondLength = 1.95
    // Central atom
    const centerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(centralColor),
      roughness: 0.2,
      metalness: 0.1,
      clearcoat: 0.75,
    })
    const centerMesh = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 32), centerMat)
    root.add(centerMesh)

    const outerMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(outerColor),
      roughness: 0.25,
      metalness: 0.05,
      clearcoat: 0.65,
    })
    const bondMat = new THREE.MeshStandardMaterial({
      color: 0xdbe4ef,
      roughness: 0.35,
      metalness: 0.2,
    })

    const upVec = new THREE.Vector3(0, 1, 0)

    atomPositions.forEach((pos, idx) => {
      const dir = new THREE.Vector3(pos[0], pos[1], pos[2]).normalize()
      const end = dir.clone().multiplyScalar(bondLength)

      // Outer atom sphere
      const atomMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 28), outerMat)
      atomMesh.position.copy(end)
      root.add(atomMesh)

      // Bond cylinders (1, 2, or 3 parallel rods)
      const order = bonds[idx]?.order ?? 1
      const perp = new THREE.Vector3(1, 0, 0)
      if (Math.abs(dir.dot(perp)) > 0.9) perp.set(0, 0, 1)
      perp.crossVectors(dir, perp).normalize()
      const perp2 = new THREE.Vector3().crossVectors(dir, perp).normalize()

      const offsets: THREE.Vector3[] =
        order === 1
          ? [new THREE.Vector3(0, 0, 0)]
          : order === 2
            ? [perp.clone().multiplyScalar(0.11), perp.clone().multiplyScalar(-0.11)]
            : [
                perp.clone().multiplyScalar(0.13),
                perp.clone().multiplyScalar(-0.065).add(perp2.clone().multiplyScalar(0.112)),
                perp.clone().multiplyScalar(-0.065).add(perp2.clone().multiplyScalar(-0.112)),
              ]

      const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dir)
      for (const off of offsets) {
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(order === 1 ? 0.1 : 0.065, order === 1 ? 0.1 : 0.065, bondLength, 16),
          bondMat,
        )
        cyl.position.copy(dir.clone().multiplyScalar(bondLength * 0.5)).add(off)
        cyl.quaternion.copy(quat)
        root.add(cyl)
      }
    })

    // Translucent Lone Pair Electron Lobes with twin electron dots inside (matching 04:30 H2O!)
    if (showLonePairs && lonePairPositions.length > 0) {
      const lobeMat = new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        roughness: 0.15,
        metalness: 0,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
      const dotMat = new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        emissive: 0x2563eb,
        emissiveIntensity: 0.3,
        roughness: 0.2,
      })

      lonePairPositions.forEach((pos) => {
        const dir = new THREE.Vector3(pos[0], pos[1], pos[2]).normalize()
        const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dir)
        const lobeGroup = new THREE.Group()
        lobeGroup.quaternion.copy(quat)

        // Pear-like translucent balloon lobe
        const lobeGeo = new THREE.SphereGeometry(0.46, 22, 22)
        lobeGeo.scale(0.75, 1.38, 0.75)
        const lobeMesh = new THREE.Mesh(lobeGeo, lobeMat)
        lobeMesh.position.set(0, 1.05, 0)
        lobeGroup.add(lobeMesh)

        // Two blue electrons sitting inside the lobe
        const dotGeo = new THREE.SphereGeometry(0.085, 14, 14)
        const e1 = new THREE.Mesh(dotGeo, dotMat)
        e1.position.set(-0.14, 1.28, 0)
        const e2 = new THREE.Mesh(dotGeo, dotMat)
        e2.position.set(0.14, 1.28, 0)
        lobeGroup.add(e1, e2)

        root.add(lobeGroup)
      })
    }

    // Optional Bond Angle Arcs between pairs of bonding vectors
    if (showAngles && atomPositions.length >= 2) {
      const arcMat = new THREE.LineBasicMaterial({ color: 0x0f766e, transparent: true, opacity: 0.85 })
      const v0 = new THREE.Vector3(...atomPositions[0]).normalize()
      const v1 = new THREE.Vector3(...atomPositions[1]).normalize()
      const pts: THREE.Vector3[] = []
      for (let i = 0; i <= 24; i++) {
        const t = i / 24
        const interp = new THREE.Vector3().lerpVectors(v0, v1, t).normalize().multiplyScalar(1.05)
        pts.push(interp)
      }
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), arcMat))
    }

    // Optional Electron Density Contour Shell
    if (showContours) {
      const contourMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
      })
      root.add(new THREE.Mesh(new THREE.IcosahedronGeometry(2.35, 2), contourMat))
    }

    // Optional Net Polarity Arrow
    if (showPolarity && isPolar) {
      const net = new THREE.Vector3()
      atomPositions.forEach((p) => net.add(new THREE.Vector3(...p)))
      if (net.lengthSq() < 0.01) net.set(0, 1, 0)
      net.normalize()
      const arrow = new THREE.ArrowHelper(net, new THREE.Vector3(0, 0, 0), 2.55, 0xf59e0b, 0.42, 0.26)
      root.add(arrow)
    }

    const ro = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return
      camera.aspect = node.clientWidth / node.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(node.clientWidth, node.clientHeight, false)
    })
    ro.observe(node)

    let active = true
    let frameId = 0
    let timerId = 0
    let lastTime = performance.now()

    const tick = () => {
      if (!active) return
      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      root.rotation.y += dt * 0.24
      controls.update()
      renderer.render(scene, camera)
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id
        })
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }
    tick()

    return () => {
      active = false
      cancelAnimationFrame(frameId)
      clearTimeout(timerId)
      ro.disconnect()
      controls.dispose()
      disposeScene(scene, envTex, renderer)
    }
  }, [
    atomPositions,
    lonePairPositions,
    bonds,
    centralColor,
    outerColor,
    showLonePairs,
    showAngles,
    showContours,
    showPolarity,
    isPolar,
    resetSignal,
  ])

  return (
    <div
      ref={mountRef}
      data-testid="vsepr-3d-canvas"
      className="size-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label="Model molekul 3D VSEPR"
    />
  )
}

// ---------------------------------------------------------------------------
// 5. Ion / Atom -> Ion Transition 3D Visual
// ---------------------------------------------------------------------------
export function IonVisual3D({
  charge,
  electronsBefore,
  electronsAfter,
  mode,
}: {
  charge: number
  electronsBefore: number
  electronsAfter: number
  mode: 'ion' | 'transition'
}) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = mountRef.current
    if (!node) return
    let ctx: ReturnType<typeof createStudioRenderer>
    try {
      ctx = createStudioRenderer(node, true)
    } catch {
      return
    }
    const { renderer, scene, envTex, isSoftwareGl } = ctx
    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, node.clientWidth) / Math.max(1, node.clientHeight),
      0.1,
      100,
    )
    camera.position.set(0, 1.5, 4.8)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = !isSoftwareGl

    const root = new THREE.Group()
    scene.add(root)

    // Core sphere tinted by cation (warm coral) vs anion (cool teal)
    const coreColor = charge > 0 ? 0xe11d48 : 0x0284c7
    const coreMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 28, 28),
      new THREE.MeshPhysicalMaterial({
        color: coreColor,
        roughness: 0.25,
        metalness: 0.15,
        clearcoat: 0.8,
      }),
    )
    root.add(coreMesh)

    const shellCount = Math.max(1, Math.min(3, Math.ceil(Math.max(electronsAfter, 1) / 8)))
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 })
    const eMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8, emissiveIntensity: 0.3 })
    const eGeo = new THREE.SphereGeometry(0.09, 14, 14)

    const orbiting: THREE.Group[] = []
    for (let s = 0; s < shellCount; s++) {
      const r = 1.05 + s * 0.55
      const g = new THREE.Group()
      g.rotation.x = Math.PI / 2 + (s === 0 ? 0.2 : -0.22)
      g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 8, 72), ringMat))
      const count = s === shellCount - 1 ? Math.max(0, Math.min(8, electronsAfter - s * 8)) : 2 + s * 4
      for (let i = 0; i < count; i++) {
        const ang = (i / Math.max(1, count)) * Math.PI * 2
        const em = new THREE.Mesh(eGeo, eMat)
        em.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0)
        g.add(em)
      }
      root.add(g)
      orbiting.push(g)
    }

    // Animated transferred electron(s) for Atom -> Ion transition mode
    const transferred: THREE.Mesh[] = []
    if (mode === 'transition') {
      const diff = Math.min(3, Math.abs(electronsBefore - electronsAfter) || Math.abs(charge))
      const tMat = new THREE.MeshStandardMaterial({
        color: charge > 0 ? 0xf59e0b : 0x10b981,
        emissive: charge > 0 ? 0xd97706 : 0x059669,
        emissiveIntensity: 0.5,
      })
      for (let i = 0; i < diff; i++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), tMat)
        root.add(m)
        transferred.push(m)
      }
    }

    const ro = new ResizeObserver(() => {
      if (!node.clientWidth || !node.clientHeight) return
      camera.aspect = node.clientWidth / node.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(node.clientWidth, node.clientHeight, false)
    })
    ro.observe(node)

    let active = true
    let frameId = 0
    let timerId = 0
    let elapsed = 0
    let lastTime = performance.now()

    const tick = () => {
      if (!active) return
      const now = performance.now()
      const dt = Math.min((now - lastTime) / 1000, 0.1)
      lastTime = now
      elapsed += dt
      orbiting.forEach((g, idx) => {
        g.rotation.z += dt * (idx % 2 === 0 ? 0.7 : -0.55)
      })
      if (transferred.length > 0) {
        const cycle = (elapsed * 0.45) % 1
        transferred.forEach((m, i) => {
          const ang = (i / transferred.length) * Math.PI * 2 + elapsed * 1.4
          // Cation: electron leaves outward; Anion: electron arrives inward
          const dist = charge > 0 ? 1.15 + cycle * 1.85 : 3.0 - cycle * 1.7
          m.position.set(Math.cos(ang) * dist, Math.sin(cycle * Math.PI) * 0.4, Math.sin(ang) * dist)
        })
      }
      controls.update()
      renderer.render(scene, camera)
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id
        })
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }
    tick()

    return () => {
      active = false
      cancelAnimationFrame(frameId)
      clearTimeout(timerId)
      ro.disconnect()
      controls.dispose()
      disposeScene(scene, envTex, renderer)
    }
  }, [charge, electronsBefore, electronsAfter, mode])

  return (
    <div
      ref={mountRef}
      data-testid="ion-3d-canvas"
      className="size-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label="Visualisasi 3D ion"
    />
  )
}
