'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Droplets,
  Eye,
  Flame,
  Hand,
  Maximize2,
  Minimize2,
  Moon,
  Pipette,
  RotateCcw,
  Snowflake,
  Sparkles,
  Sun,
  X,
} from 'lucide-react'
import { playBubble, playPop, playSuccess } from '@/components/kimylab/kimy-sound'
import {
  EXPERIMENT_1_TUBES,
  EXPERIMENT_2_TUBES,
  TUBE_VISUAL_STATES,
  simulateExperiment1Tube,
  simulateExperiment2Tube,
  type Experiment1Tube,
  type Experiment2Tube,
  type Tube4CrystalOption,
  type TubeVisualState,
} from './equilibrium-data'
import {
  INTERACTIVE_ROOM_PROPS,
  LAB_CAMERA_PRESETS,
  REAGENT_DROPPER_TOOLS,
  isReagentBottleId,
  requiredDropsForTube,
  type InteractiveRoomPropId,
  type InteractiveRoomPropInfo,
  type LabCameraPresetId,
  type ReagentBottleId,
} from './lab-props-catalog'
import {
  createBeakerScaleTexture,
  createBottleLabelTexture,
  createCeilingTileTexture,
  createCityWindowTexture,
  createContactShadowTexture,
  createEpoxyCounterTexture,
  createFloorTileTexture,
  createKimyLabPlaqueTexture,
  createKimyLabWallTexture,
  createLaptopScreenTexture,
  createLcdTexture,
  createPeriodicPosterTexture,
  createSafetyPosterTexture,
  createSolubilityPosterTexture,
  createWoodGrainTexture,
} from './lab-textures'

export interface EquilibriumLab3DProps {
  experiment: 'exp1' | 'exp2'
  selectedTubeId: string
  testedMap: Record<string, boolean>
  nh3PrecipitateVisible: boolean
  joveFollowUp: 'none' | 'add-scn' | 'add-fe'
  tube4Crystal: Tube4CrystalOption
  onSelectTube: (tubeId: string) => void
  onTestTube: (tubeId: string) => void
  onTestAll: () => void
  onResetAll: () => void
  onOpenSafetyTab?: () => void
}

interface Tube3DHandle {
  id: string
  shortLabel: string
  group: THREE.Group
  liquidMesh: THREE.Mesh
  liquidBottom: THREE.Mesh
  meniscusMesh: THREE.Mesh
  rippleMesh: THREE.Mesh
  rippleMat: THREE.MeshBasicMaterial
  liquidMat: THREE.MeshPhysicalMaterial
  meniscusMat: THREE.MeshStandardMaterial
  cloudMesh: THREE.Mesh
  cloudMat: THREE.MeshStandardMaterial
  precipitateGroup: THREE.Group
  precipitateMat: THREE.MeshStandardMaterial
  selectionRing: THREE.Mesh
  aimRing: THREE.Mesh
  worldAnchor: THREE.Vector3
  currentColor: THREE.Color
  targetColor: THREE.Color
  currentFill: number
  targetFill: number
  rippleTimer: number
  freeformOverride: {
    color: string
    precipitate: 'none' | 'white' | 'red-brown'
    fillBoost: number
  } | null
}

interface Bottle3DHandle {
  id: ReagentBottleId
  group: THREE.Group
  capMesh: THREE.Mesh
  capBaseY: number
  glowRing: THREE.Mesh
}

// Module-scope reusable scratch objects (Zero GC inside render loop)
const _targetCamPos = new THREE.Vector3()
const _targetLookAt = new THREE.Vector3()
const _pipetteGoal = new THREE.Vector3()
const _mouseNdc = new THREE.Vector2()

function detectSoftwareWebGL(): boolean {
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

function makeLabelSprite(text: string, bgColor = '#1e1b4b', fgColor = '#ffffff'): THREE.Sprite {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 68
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = bgColor
    ctx.beginPath()
    ctx.roundRect(6, 6, 180, 56, 20)
    ctx.fill()
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)'
    ctx.lineWidth = 3.5
    ctx.stroke()

    ctx.fillStyle = fgColor
    ctx.font = 'bold 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 96, 35)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set(0.22, 0.078, 1)
  sprite.renderOrder = 10
  return sprite
}

/** Map a tube ID to its canonical reagent bottle ID so 1-click dripping grabs the right color */
function reagentForTube(experiment: 'exp1' | 'exp2', tubeId: string): ReagentBottleId | null {
  if (experiment === 'exp1') {
    if (tubeId === 'b') return 'reagent-fecl3'
    if (tubeId === 'c') return 'reagent-kscn'
    if (tubeId === 'd') return 'reagent-agno3'
    if (tubeId === 'e') return 'reagent-na2hpo4'
    if (tubeId === 'f') return 'reagent-nh3'
    return null
  }
  if (tubeId === '2') return 'reagent-fecl3'
  if (tubeId === '3') return 'reagent-kscn'
  if (tubeId === '4') return 'reagent-na2hpo4'
  if (tubeId === '5') return 'reagent-h2o'
  return null
}

export default function EquilibriumLab3D(props: EquilibriumLab3DProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const mountRef = useRef<HTMLDivElement>(null)
  const propsRef = useRef(props)
  propsRef.current = props

  const [nightMode, setNightMode] = useState(false)
  const [cameraPreset, setCameraPreset] = useState<LabCameraPresetId>('bench')
  const [dockCollapsed, setDockCollapsed] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [heldReagent, setHeldReagent] = useState<ReagentBottleId | null>(null)
  const [dropByDropMode, setDropByDropMode] = useState(false)
  const [dropProgress, setDropProgress] = useState<Record<string, number>>({})
  const [activePropInfo, setActivePropInfo] = useState<InteractiveRoomPropInfo | null>(null)
  const [reactionToast, setReactionToast] = useState<{
    title: string
    detail: string
    color: string
  } | null>(null)
  const [hoveredInfo, setHoveredInfo] = useState<{
    kind: 'tube' | 'prop'
    id: string
    label: string
  } | null>(null)
  const [webglError, setWebglError] = useState(false)

  // Refs bridging React controls into the imperative Three.js scene
  const nightModeRef = useRef(nightMode)
  nightModeRef.current = nightMode

  const heldReagentRef = useRef<ReagentBottleId | null>(heldReagent)
  heldReagentRef.current = heldReagent

  const dropByDropRef = useRef(dropByDropMode)
  dropByDropRef.current = dropByDropMode

  const dropProgressRef = useRef<Record<string, number>>(dropProgress)
  dropProgressRef.current = dropProgress

  const stirTimerRef = useRef(0)

  const hoveredTubeIdRef = useRef<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  const showReactionToast = (title: string, detail: string, color: string) => {
    setReactionToast({ title, detail, color })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => {
      setReactionToast(null)
    }, 4400)
  }

  const camTransitionRef = useRef<{
    active: boolean
    pos: THREE.Vector3
    target: THREE.Vector3
  }>({
    active: false,
    pos: new THREE.Vector3(...LAB_CAMERA_PRESETS[0].position),
    target: new THREE.Vector3(...LAB_CAMERA_PRESETS[0].target),
  })

  // Direct interactive 3D pipette state (hovering + squeeze-drop animation!)
  const pipetteAnimRef = useRef<{
    squeezing: boolean
    t: number
    targetTubeId: string | null
    targetPos: THREE.Vector3
    dropColor: THREE.Color
    bulbColor: THREE.Color
    autoHideAfterDrop: boolean
  }>({
    squeezing: false,
    t: 0,
    targetTubeId: null,
    targetPos: new THREE.Vector3(0, 1.48, 0.14),
    dropColor: new THREE.Color('#0ea5e9'),
    bulbColor: new THREE.Color('#6366f1'),
    autoHideAfterDrop: true,
  })

  const syncSceneRef = useRef<(() => void) | null>(null)
  const resetFreeformRef = useRef<(() => void) | null>(null)
  const triggerPipetteOnTubeRef = useRef<
    ((tubeId: string, reagentId: ReagentBottleId, keepHeld: boolean) => void) | null
  >(null)

  const jumpToCamera = (presetId: LabCameraPresetId) => {
    const preset = LAB_CAMERA_PRESETS.find((p) => p.id === presetId) ?? LAB_CAMERA_PRESETS[0]
    playPop(1.06)
    setCameraPreset(presetId)
    camTransitionRef.current.pos.set(...preset.position)
    camTransitionRef.current.target.set(...preset.target)
    camTransitionRef.current.active = true
  }

  // Toggle true Fullscreen (Native Fullscreen API + seamless full-viewport fallback inside iframes!)
  const toggleFullscreen = async () => {
    playPop(1.08)
    const next = !isFullscreen
    setIsFullscreen(next)

    try {
      if (next && sectionRef.current && !document.fullscreenElement) {
        await sectionRef.current.requestFullscreen?.()
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen?.()
      }
    } catch {
      // Iframe sandbox may restrict native fullscreen; CSS fixed inset-0 overlay handles it seamlessly!
    }
  }

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen((prev) => (prev ? false : prev))
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (heldReagentRef.current) {
          setHeldReagent(null)
          playPop(0.88)
        } else if (isFullscreen) {
          setIsFullscreen(false)
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {})
          }
        }
      }
    }
    document.addEventListener('fullscreenchange', onFsChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isFullscreen])

  // Clear freeform overrides on experiment switch
  const lastExperimentRef = useRef(props.experiment)
  useEffect(() => {
    if (lastExperimentRef.current !== props.experiment) {
      lastExperimentRef.current = props.experiment
      setHeldReagent(null)
      setReactionToast(null)
      resetFreeformRef.current?.()
    }
  }, [props.experiment])

  // Sync 3D scene whenever experiment props change
  const lastTestedSignature = useRef('')
  useEffect(() => {
    const sig = `${props.experiment}:${props.selectedTubeId}:${JSON.stringify(props.testedMap)}:${props.nh3PrecipitateVisible}:${props.joveFollowUp}:${props.tube4Crystal}`
    if (sig !== lastTestedSignature.current) {
      lastTestedSignature.current = sig
      syncSceneRef.current?.()
    }
  }, [
    props.experiment,
    props.selectedTubeId,
    props.testedMap,
    props.nh3PrecipitateVisible,
    props.joveFollowUp,
    props.tube4Crystal,
  ])

  useEffect(() => {
    syncSceneRef.current?.()
  }, [nightMode, heldReagent])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    const isSoftwareGl = detectSoftwareWebGL()

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglError(true)
      return
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = !isSoftwareGl
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.className = 'block size-full touch-none select-none'
    container.appendChild(renderer.domElement)

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xc5daf5)
    scene.fog = new THREE.Fog(0xc5daf5, 11.5, 25)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envTarget = pmrem.fromScene(roomEnv, 0.04)
    scene.environment = envTarget.texture
    scene.environmentIntensity = 0.42
    roomEnv.dispose()
    pmrem.dispose()

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 45)
    camera.position.set(...LAB_CAMERA_PRESETS[0].position)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...LAB_CAMERA_PRESETS[0].target)
    controls.enableDamping = !isSoftwareGl
    controls.dampingFactor = 0.06
    controls.enablePan = true
    controls.minDistance = 0.95
    controls.maxDistance = 6.3
    controls.minPolarAngle = 0.08
    controls.maxPolarAngle = Math.PI * 0.485
    controls.minAzimuthAngle = -Infinity
    controls.maxAzimuthAngle = Infinity
    controls.update()

    controls.addEventListener('start', () => {
      camTransitionRef.current.active = false
    })

    // ================= LIGHTING RIG (CRISP DAY KIMYLAB & DRAMATIC NIGHT) =================
    const hemiLight = new THREE.HemisphereLight(0xdce8ff, 0x5d6d8e, 0.72)
    scene.add(hemiLight)

    const windowDirLight = new THREE.DirectionalLight(0xfff5e4, 1.55)
    windowDirLight.position.set(-4.6, 4.3, -3.4)
    windowDirLight.target.position.set(0.3, 0.6, 0.7)
    windowDirLight.castShadow = !isSoftwareGl
    windowDirLight.shadow.mapSize.set(1024, 1024)
    windowDirLight.shadow.camera.left = -6
    windowDirLight.shadow.camera.right = 6
    windowDirLight.shadow.camera.top = 5
    windowDirLight.shadow.camera.bottom = -5
    windowDirLight.shadow.bias = -0.0004
    windowDirLight.shadow.normalBias = 0.02
    scene.add(windowDirLight)
    scene.add(windowDirLight.target)

    // Cool cyan-lavender sculptural rim/fill light for depth separation
    const fillLight = new THREE.DirectionalLight(0xb8d8ff, 0.52)
    fillLight.position.set(4.5, 3.6, 3.8)
    scene.add(fillLight)

    // Focused overhead island workbench spotlight for crisp glass highlights
    const benchLight = new THREE.PointLight(0xf8fafc, 1.3, 6.2, 1.4)
    benchLight.position.set(-0.1, 2.75, 0.45)
    scene.add(benchLight)

    // Warm golden glow light from the Spirit Lamp / Bunsen burner on the island bench
    const flamePointLight = new THREE.PointLight(0xff9e2c, 1.1, 5.8, 1.55)
    flamePointLight.position.set(1.06, 1.24, 0.12)
    scene.add(flamePointLight)

    // Soft cool moonlight floor patch visible only in Night Mode
    const moonFloorPatchMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const moonFloorPatch = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.5), moonFloorPatchMat)
    moonFloorPatch.rotation.x = -Math.PI / 2
    moonFloorPatch.rotation.z = 0.28
    moonFloorPatch.position.set(-2.35, 0.012, -1.1)
    scene.add(moonFloorPatch)

    // Clickable registry for raycasting
    const interactables: THREE.Object3D[] = []
    const registerClickable = (
      obj: THREE.Object3D,
      meta:
        | { kind: 'tube'; tubeId: string; label: string }
        | { kind: 'prop'; propId: InteractiveRoomPropId; label: string },
    ) => {
      obj.userData.interactive = meta
      obj.traverse((child) => {
        child.userData.interactive = meta
      })
      interactables.push(obj)
    }

    // ================= PROCEDURAL PBR TEXTURES & MATERIALS =================
    const lavenderWallTex = createKimyLabWallTexture('lavender', maxAniso)
    const cyanWallTex = createKimyLabWallTexture('cyan', maxAniso)
    const epoxyCounterTex = createEpoxyCounterTexture(maxAniso)
    const woodTex = createWoodGrainTexture(maxAniso)
    const contactShadowTex = createContactShadowTexture()
    const floorTex = createFloorTileTexture(maxAniso)
    const ceilingTex = createCeilingTileTexture(maxAniso)
    const solubilityTex = createSolubilityPosterTexture(maxAniso)
    const periodicTex = createPeriodicPosterTexture(maxAniso)
    const safetyTex = createSafetyPosterTexture(maxAniso)
    const plaqueTex = createKimyLabPlaqueTexture(maxAniso)
    const laptopTex = createLaptopScreenTexture(maxAniso)
    const balanceLcdTex = createLcdTexture('0.120 g', '#4ade80', maxAniso)
    const phLcdTex = createLcdTexture('pH 2.45', '#38bdf8', maxAniso)
    const cityDayTex = createCityWindowTexture(false, maxAniso)
    const cityNightTex = createCityWindowTexture(true, maxAniso)
    const beaker100Tex = createBeakerScaleTexture(100, maxAniso)
    const erlen250Tex = createBeakerScaleTexture(250, maxAniso)

    const disposables: Array<{ dispose: () => void }> = [
      lavenderWallTex,
      cyanWallTex,
      epoxyCounterTex,
      woodTex,
      contactShadowTex,
      floorTex,
      ceilingTex,
      solubilityTex,
      periodicTex,
      safetyTex,
      plaqueTex,
      laptopTex,
      balanceLcdTex,
      phLcdTex,
      cityDayTex,
      cityNightTex,
      beaker100Tex,
      erlen250Tex,
    ]

    // Helper: Add grounded contact shadow plane directly beneath props/furniture
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
    const addContactShadow = (
      parent: THREE.Object3D,
      width: number,
      depth: number,
      x: number,
      y: number,
      z: number,
    ) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), contactShadowMat)
      mesh.rotation.x = -Math.PI / 2
      mesh.position.set(x, y + 0.004, z)
      mesh.renderOrder = 1
      parent.add(mesh)
      return mesh
    }

    // KimyLab Architectural Palette Materials (NO washed-out white walls!)
    const lavenderWallMat = new THREE.MeshStandardMaterial({
      map: lavenderWallTex,
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.25,
    })
    const cyanWallMat = new THREE.MeshStandardMaterial({
      map: cyanWallTex,
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.25,
    })
    const kimyCoveLedMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.48,
      roughness: 0.3,
    })
    const kimyLilacTrimMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.25,
      roughness: 0.42,
    })
    // Soft lavender-slate cabinet doors + dark phenolic epoxy countertops (realistic chemistry lab!)
    const cabinetMat = new THREE.MeshStandardMaterial({
      color: 0xc8c5ea,
      roughness: 0.52,
      metalness: 0.05,
    })
    const cabinetInsetMat = new THREE.MeshStandardMaterial({
      color: 0xb1aedc,
      roughness: 0.58,
      metalness: 0.06,
    })
    const counterTopMat = new THREE.MeshPhysicalMaterial({
      map: epoxyCounterTex,
      roughness: 0.26,
      metalness: 0.08,
      clearcoat: 0.48,
      clearcoatRoughness: 0.22,
    })
    const kickboardMat = new THREE.MeshStandardMaterial({
      color: 0x1e253e,
      roughness: 0.72,
      metalness: 0.15,
    })
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.24,
      metalness: 0.88,
    })
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.66,
      metalness: 0.03,
    })
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.32,
      metalness: 0.78,
    })
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.15,
      metalness: 0.94,
    })

    // High-contrast sculptural borosilicate glass (reads super realistically over dark epoxy & lavender/cyan walls!)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbe8ff,
      roughness: 0.06,
      metalness: 0.04,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.96,
      ior: 1.49,
      thickness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
      side: THREE.DoubleSide,
    })

    const glassRimMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.08,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    })

    const amberGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x854d0e,
      roughness: 0.12,
      metalness: 0.06,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1.0,
    })

    const clearBottleMat = new THREE.MeshPhysicalMaterial({
      color: 0xbbe5fd,
      roughness: 0.1,
      metalness: 0.04,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    })

    const ceilingLightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 1.1,
      roughness: 0.2,
    })

    const underCounterLedMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })

    const windowBackdropMat = new THREE.MeshBasicMaterial({ map: cityDayTex })

    // ================= 1. 360° KIMYLAB ARCHITECTURAL LAB ROOM =================
    const roomW = 10.2
    const roomD = 9.0
    const roomH = 4.1

    // Floor (cool lavender-cyan terrazzo tiles)
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(roomW, roomD),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.32, metalness: 0.08 }),
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // Ceiling (cool lavender-mist acoustic tiles)
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(roomW, roomD),
      new THREE.MeshStandardMaterial({ map: ceilingTex, roughness: 0.88 }),
    )
    ceiling.rotation.x = Math.PI / 2
    ceiling.position.y = roomH
    scene.add(ceiling)

    // 4 Recessed Ceiling LED Panels with indigo aluminum frames
    const ledPositions: [number, number][] = [
      [-2.4, -1.8],
      [2.2, -1.8],
      [-2.4, 2.0],
      [2.2, 2.0],
    ]
    ledPositions.forEach(([lx, lz]) => {
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.05, 0.82), darkMetalMat)
      bezel.position.set(lx, roomH - 0.025, lz)
      scene.add(bezel)
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.055, 0.72), ceilingLightMat)
      panel.position.set(lx, roomH - 0.028, lz)
      scene.add(panel)
    })

    // 4 Full Walls enclosing the 360° room (Lavender-Lilac Side Walls + KimyLab Cyan Feature Walls!)
    const addWall = (
      w: number,
      h: number,
      x: number,
      y: number,
      z: number,
      ry: number,
      mat: THREE.Material,
    ) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
      mesh.position.set(x, y, z)
      mesh.rotation.y = ry
      mesh.receiveShadow = true
      scene.add(mesh)
    }

    // Left Wall (Lavender-Lilac)
    addWall(roomD, roomH, -roomW / 2, roomH / 2, 0, Math.PI / 2, lavenderWallMat)
    // Right Wall (Lavender-Lilac)
    addWall(roomD, roomH, roomW / 2, roomH / 2, 0, -Math.PI / 2, lavenderWallMat)
    // Front Wall behind user (KimyLab Cyan-Sky)
    addWall(roomW, roomH, 0, roomH / 2, roomD / 2, Math.PI, cyanWallMat)
    // Back Feature Wall (KimyLab Cyan-Sky) — with panoramic city window opening
    addWall(5.25, roomH, 2.475, roomH / 2, -roomD / 2, 0, cyanWallMat)
    addWall(2.75, roomH, -3.725, roomH / 2, -roomD / 2, 0, cyanWallMat)
    addWall(2.2, 1.15, -1.25, 0.575, -roomD / 2, 0, cyanWallMat)
    addWall(2.2, 0.55, -1.25, 3.825, -roomD / 2, 0, cyanWallMat)

    // Architectural Corner Columns (gives real 3D room depth & crisp corners!)
    const cornerPositions: [number, number][] = [
      [-roomW / 2 + 0.09, -roomD / 2 + 0.09],
      [roomW / 2 - 0.09, -roomD / 2 + 0.09],
      [-roomW / 2 + 0.09, roomD / 2 - 0.09],
      [roomW / 2 - 0.09, roomD / 2 - 0.09],
    ]
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x8b7fd4, roughness: 0.72 })
    cornerPositions.forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, roomH, 0.18), pillarMat)
      col.position.set(cx, roomH / 2, cz)
      scene.add(col)
    })

    // Dual KimyLab Top Trim Cove (Cyan LED glow band + Indigo accent bar around all 4 walls)
    const stripeConfigs: Array<[number, number, number, number, number, number]> = [
      [roomW, 0.075, 0, roomH - 0.12, -roomD / 2 + 0.015, 0],
      [roomW, 0.075, 0, roomH - 0.12, roomD / 2 - 0.015, Math.PI],
      [roomD, 0.075, -roomW / 2 + 0.015, roomH - 0.12, 0, Math.PI / 2],
      [roomD, 0.075, roomW / 2 - 0.015, roomH - 0.12, 0, -Math.PI / 2],
    ]
    stripeConfigs.forEach(([w, h, x, y, z, ry]) => {
      const st = new THREE.Mesh(new THREE.PlaneGeometry(w, h), kimyCoveLedMat)
      st.position.set(x, y, z)
      st.rotation.y = ry
      scene.add(st)

      const sub = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.035), kimyLilacTrimMat)
      sub.position.set(x, y - 0.055, z)
      sub.rotation.y = ry
      scene.add(sub)
    })

    // Panoramic Gridded Window + City Skyline Backdrop
    const winGroup = new THREE.Group()
    winGroup.position.set(-1.25, 2.35, -roomD / 2)
    const cityPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 2.48), windowBackdropMat)
    cityPlane.position.z = -0.18
    winGroup.add(cityPlane)

    const mullionMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.35 })
    const frameBars: Array<[number, number, number, number, number]> = [
      [2.26, 0.09, 0.14, 0, 1.2],
      [2.26, 0.09, 0.14, 0, -1.2],
      [0.09, 2.46, 0.14, -1.1, 0],
      [0.09, 2.46, 0.14, 1.1, 0],
      [0.05, 2.4, 0.08, -0.36, 0],
      [0.05, 2.4, 0.08, 0.36, 0],
      [2.2, 0.05, 0.08, 0, 0.36],
      [2.2, 0.05, 0.08, 0, -0.36],
    ]
    frameBars.forEach(([bw, bh, bd, bx, by]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mullionMat)
      bar.position.set(bx, by, -0.04)
      bar.castShadow = !isSoftwareGl
      winGroup.add(bar)
    })
    scene.add(winGroup)

    // ================= 2. FRAMED WALL POSTERS & KIMYLAB PLAQUE =================
    const addFramedPoster = (
      w: number,
      h: number,
      tex: THREE.Texture,
      frameColor: number,
      pos: [number, number, number],
      ry: number,
      propId?: InteractiveRoomPropId,
      label?: string,
    ) => {
      const group = new THREE.Group()
      group.position.set(...pos)
      group.rotation.y = ry

      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.055),
        new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.38, metalness: 0.2 }),
      )
      frame.castShadow = !isSoftwareGl
      group.add(frame)

      const canvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, envMapIntensity: 0.12 }),
      )
      canvasMesh.position.z = 0.03
      group.add(canvasMesh)

      scene.add(group)
      if (propId && label) {
        registerClickable(group, { kind: 'prop', propId, label })
      }
    }

    // Left Lavender Wall: Tabel Kelarutan & Warna Ion
    addFramedPoster(
      3.5,
      2.3,
      solubilityTex,
      0x312e81,
      [-roomW / 2 + 0.03, 2.42, -0.55],
      Math.PI / 2,
      'poster-solubility',
      'Poster Tabel Kelarutan & Warna Ion',
    )

    // Back-Left Cyan Wall: 3D Acrylic KimyLab Plaque
    addFramedPoster(
      1.28,
      0.56,
      plaqueTex,
      0x4f46e5,
      [-3.55, 2.85, -roomD / 2 + 0.04],
      0,
    )

    // Back-Right Cyan Wall: Tabel Periodik Unsur Kimia
    addFramedPoster(
      3.45,
      2.12,
      periodicTex,
      0x1e1b4b,
      [2.15, 2.45, -roomD / 2 + 0.03],
      0,
      'poster-periodic',
      'Poster Tabel Periodik Unsur',
    )

    // Right Lavender Wall: Keselamatan Kerja & 4 APD
    addFramedPoster(
      1.65,
      2.12,
      safetyTex,
      0x1e1b4b,
      [roomW / 2 - 0.03, 2.42, -1.1],
      -Math.PI / 2,
      'poster-safety',
      'Poster Keselamatan Kerja & APD',
    )

    // Front Wall (behind user, visible when spinning 360°): Lab Door + Glass Vision Panel
    const doorGroup = new THREE.Group()
    doorGroup.position.set(-2.2, 1.25, roomD / 2 - 0.04)
    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 2.54, 0.09),
      new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.45 }),
    )
    doorGroup.add(doorFrame)
    const doorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 2.4, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xc8c5ea, roughness: 0.42 }),
    )
    doorLeaf.position.z = -0.02
    doorGroup.add(doorLeaf)
    const doorWindow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.07), clearBottleMat)
    doorWindow.position.set(0, 0.45, -0.02)
    doorGroup.add(doorWindow)
    const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.08), chromeMat)
    doorHandle.position.set(0.36, -0.08, -0.06)
    doorGroup.add(doorHandle)
    scene.add(doorGroup)

    // ================= 3. PERIMETER L/U LAB COUNTERS & CABINETS =================
    const buildCabinetRun = (
      length: number,
      depth: number,
      height: number,
      bays: number,
      pos: [number, number, number],
      ry = 0,
      hasLedAccent = false,
    ) => {
      const grp = new THREE.Group()
      grp.position.set(...pos)
      grp.rotation.y = ry

      // Grounded floor contact shadow under cabinet
      addContactShadow(grp, length + 0.35, depth + 0.35, 0, 0, 0)

      // Dark indigo-slate toe kick
      const kick = new THREE.Mesh(new THREE.BoxGeometry(length - 0.06, 0.11, depth - 0.1), kickboardMat)
      kick.position.set(0, 0.055, 0)
      grp.add(kick)

      // Soft lavender-slate cabinet carcass
      const body = new THREE.Mesh(new THREE.BoxGeometry(length, height - 0.16, depth - 0.04), cabinetMat)
      body.position.set(0, 0.11 + (height - 0.16) / 2, 0)
      body.castShadow = !isSoftwareGl
      body.receiveShadow = true
      grp.add(body)

      // Subtle glowing cyan LED strip tucked right beneath countertop overhang
      if (hasLedAccent) {
        const ledBar = new THREE.Mesh(
          new THREE.BoxGeometry(length - 0.08, 0.014, depth + 0.01),
          underCounterLedMat,
        )
        ledBar.position.set(0, height - 0.058, 0)
        grp.add(ledBar)
      }

      // Realistic Dark Charcoal-Indigo Phenolic Epoxy Countertop
      const top = new THREE.Mesh(new THREE.BoxGeometry(length + 0.05, 0.055, depth + 0.05), counterTopMat)
      top.position.set(0, height - 0.0275, 0)
      top.castShadow = !isSoftwareGl
      top.receiveShadow = true
      grp.add(top)

      // Recessed drawer & door panels + brushed steel handles on front face (+z)
      const bayW = length / bays
      for (let i = 0; i < bays; i++) {
        const bx = -length / 2 + bayW * (i + 0.5)

        const drawerFace = new THREE.Mesh(
          new THREE.BoxGeometry(bayW - 0.05, 0.14, 0.014),
          cabinetInsetMat,
        )
        drawerFace.position.set(bx, height - 0.15, depth / 2 - 0.016)
        grp.add(drawerFace)

        const doorFace = new THREE.Mesh(
          new THREE.BoxGeometry(bayW - 0.05, height - 0.38, 0.014),
          cabinetInsetMat,
        )
        doorFace.position.set(bx, 0.12 + (height - 0.38) / 2, depth / 2 - 0.016)
        grp.add(doorFace)

        const drawerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.028), handleMat)
        drawerHandle.position.set(bx, height - 0.15, depth / 2 - 0.002)
        grp.add(drawerHandle)

        const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.028), handleMat)
        doorHandle.position.set(bx - bayW * 0.28, height * 0.45, depth / 2 - 0.002)
        grp.add(doorHandle)
      }

      scene.add(grp)
      return grp
    }

    const counterH = 0.92
    buildCabinetRun(roomW - 0.2, 0.78, counterH, 11, [0, 0, -roomD / 2 + 0.42], 0, true)
    buildCabinetRun(6.2, 0.78, counterH, 7, [-roomW / 2 + 0.42, 0, -0.6], Math.PI / 2, true)
    buildCabinetRun(5.4, 0.78, counterH, 6, [roomW / 2 - 0.42, 0, -1.0], -Math.PI / 2, true)

    // ================= 4. COMPOSITE INTERACTIVE PERIMETER & BENCH LAB PROPS =================
    const bottleHandles: Bottle3DHandle[] = []

    const buildReagentBottle = (
      formula: string,
      subtitle: string,
      accentHex: string,
      capColor: number,
      amber: boolean,
      pos: [number, number, number],
      propId: ReagentBottleId,
      ry = 0,
      registerHandle = false,
    ) => {
      const g = new THREE.Group()
      g.position.set(...pos)
      g.rotation.y = ry

      addContactShadow(g, 0.21, 0.21, 0, 0, 0)

      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.072, 0.21, 22),
        amber ? amberGlassMat : clearBottleMat,
      )
      body.position.y = 0.105
      body.castShadow = !isSoftwareGl
      g.add(body)

      // Internal colored liquid visible inside bottle!
      const toolInfo = REAGENT_DROPPER_TOOLS[propId]
      const innerLiq = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.063, 0.145, 18),
        new THREE.MeshPhysicalMaterial({
          color: toolInfo.liquidColor,
          roughness: 0.18,
          transparent: true,
          opacity: amber ? 0.65 : 0.85,
        }),
      )
      innerLiq.position.y = 0.082
      g.add(innerLiq)

      const shoulder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.068, 0.045, 20),
        amber ? amberGlassMat : clearBottleMat,
      )
      shoulder.position.y = 0.23
      g.add(shoulder)

      // Dropper cap (lifts cleanly when user picks up this bottle's pipette!)
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.044, 16),
        new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.36 }),
      )
      cap.position.y = 0.273
      g.add(cap)

      // Rubber bulb tip on top of dropper cap
      const bulbMini = new THREE.Mesh(
        new THREE.SphereGeometry(0.022, 12, 10),
        new THREE.MeshStandardMaterial({ color: toolInfo.bulbColor, roughness: 0.45 }),
      )
      bulbMini.scale.set(1, 1.35, 1)
      bulbMini.position.y = 0.034
      cap.add(bulbMini)

      const labelTex = createBottleLabelTexture(formula, subtitle, accentHex, maxAniso)
      disposables.push(labelTex)
      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.073, 0.073, 0.115, 20, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
        new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.52 }),
      )
      label.position.y = 0.116
      g.add(label)

      // Active Picked Bottle Halo Ring
      const glowRing = new THREE.Mesh(
        new THREE.RingGeometry(0.082, 0.106, 28),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.95,
        }),
      )
      glowRing.rotation.x = -Math.PI / 2
      glowRing.position.y = 0.008
      glowRing.visible = false
      g.add(glowRing)

      // Generous invisible click target
      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.092, 0.092, 0.34, 10),
        new THREE.MeshBasicMaterial({ visible: false }),
      )
      hit.position.y = 0.17
      g.add(hit)

      scene.add(g)
      registerClickable(g, { kind: 'prop', propId, label: `Ambil Pipet ${formula} (${subtitle})` })
      if (registerHandle) {
        bottleHandles.push({ id: propId, group: g, capMesh: cap, capBaseY: 0.273, glowRing })
      }
      return g
    }

    // Back-left counter: Microscope (Composite 6-part Group)
    const microGroup = new THREE.Group()
    microGroup.position.set(-4.65, counterH, -2.95)
    microGroup.rotation.y = Math.PI * 0.35
    addContactShadow(microGroup, 0.38, 0.44, 0, 0, 0)
    const mBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.32), cabinetMat)
    mBase.position.y = 0.02
    microGroup.add(mBase)
    const mArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.07), cabinetMat)
    mArm.position.set(0, 0.2, -0.09)
    mArm.rotation.x = 0.18
    microGroup.add(mArm)
    const mStage = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.18), darkMetalMat)
    mStage.position.set(0, 0.17, 0.03)
    microGroup.add(mStage)
    const mHead = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.16, 16), darkMetalMat)
    mHead.position.set(0, 0.34, 0.01)
    mHead.rotation.x = -0.35
    microGroup.add(mHead)
    const mEye = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 14), chromeMat)
    mEye.position.set(0, 0.44, 0.05)
    mEye.rotation.x = 0.45
    microGroup.add(mEye)
    const mObj = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 12), chromeMat)
    mObj.position.set(0, 0.24, 0.03)
    microGroup.add(mObj)
    scene.add(microGroup)
    registerClickable(microGroup, { kind: 'prop', propId: 'microscope', label: 'Mikroskop Optik Lab' })

    // Back counter: Analytical Balance with Glass Draft Shield + Glowing Green LCD
    const balanceGroup = new THREE.Group()
    balanceGroup.position.set(-2.95, counterH, -4.05)
    addContactShadow(balanceGroup, 0.46, 0.44, 0, 0, 0)
    const balBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.34), cabinetMat)
    balBase.position.y = 0.04
    balanceGroup.add(balBase)
    const balLcd = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.055),
      new THREE.MeshBasicMaterial({ map: balanceLcdTex }),
    )
    balLcd.position.set(0, 0.048, 0.173)
    balanceGroup.add(balLcd)
    const balPan = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.015, 24), chromeMat)
    balPan.position.set(0, 0.095, -0.01)
    balanceGroup.add(balPan)
    const balShield = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.28), glassMat)
    balShield.position.set(0, 0.22, -0.02)
    balanceGroup.add(balShield)
    const balTop = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.018, 0.29), cabinetMat)
    balTop.position.set(0, 0.365, -0.02)
    balanceGroup.add(balTop)
    scene.add(balanceGroup)
    registerClickable(balanceGroup, { kind: 'prop', propId: 'balance', label: 'Neraca Analitik Digital' })

    // Left counter: Digital pH Meter
    const phGroup = new THREE.Group()
    phGroup.position.set(-4.62, counterH, -0.6)
    phGroup.rotation.y = Math.PI / 2
    addContactShadow(phGroup, 0.34, 0.3, 0, 0, 0)
    const phBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.2), darkMetalMat)
    phBody.position.y = 0.04
    phGroup.add(phBody)
    const phScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.055),
      new THREE.MeshBasicMaterial({ map: phLcdTex }),
    )
    phScreen.position.set(0, 0.048, 0.103)
    phGroup.add(phScreen)
    const phArm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.32, 10), chromeMat)
    phArm.position.set(0.08, 0.2, 0)
    phGroup.add(phArm)
    const phProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.008, 0.22, 10), darkMetalMat)
    phProbe.position.set(0.02, 0.19, 0.03)
    phGroup.add(phProbe)
    scene.add(phGroup)
    registerClickable(phGroup, { kind: 'prop', propId: 'ph-meter', label: 'pH Meter Digital' })

    // Back-Right counter: Laptop displaying live [FeSCN2+] Equilibrium Curve
    const laptopGroup = new THREE.Group()
    laptopGroup.position.set(2.15, counterH, -4.02)
    addContactShadow(laptopGroup, 0.66, 0.48, 0, 0, 0)
    const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.38), chromeMat)
    lapBase.position.y = 0.013
    laptopGroup.add(lapBase)
    const lapLid = new THREE.Group()
    lapLid.position.set(0, 0.026, -0.18)
    lapLid.rotation.x = -0.22
    const lapBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.02), darkMetalMat)
    lapBack.position.y = 0.18
    lapLid.add(lapBack)
    const lapScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.51, 0.31),
      new THREE.MeshBasicMaterial({ map: laptopTex }),
    )
    lapScreen.position.set(0, 0.18, 0.012)
    lapLid.add(lapScreen)
    laptopGroup.add(lapLid)
    scene.add(laptopGroup)
    registerClickable(laptopGroup, { kind: 'prop', propId: 'laptop', label: 'Monitor Grafik Kesetimbangan' })

    // Back counter: Magnetic Stirrer + Retort Stand
    const stirrer = new THREE.Group()
    stirrer.position.set(-1.35, counterH, -4.05)
    addContactShadow(stirrer, 0.42, 0.38, 0, 0, 0)
    const stBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.28), cabinetMat)
    stBase.position.y = 0.035
    stirrer.add(stBase)
    const stPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 24), darkMetalMat)
    stPlate.position.y = 0.078
    stirrer.add(stPlate)
    const stBeaker = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.082, 0.18, 22, 1, true), glassMat)
    stBeaker.position.y = 0.175
    stirrer.add(stBeaker)
    scene.add(stirrer)

    const retort = new THREE.Group()
    retort.position.set(-0.62, counterH, -4.05)
    const rBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.32), darkMetalMat)
    rBase.position.y = 0.011
    retort.add(rBase)
    const rRod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.65, 12), chromeMat)
    rRod.position.set(0, 0.33, -0.09)
    retort.add(rRod)
    const rBulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 16), glassMat)
    rBulb.position.set(0, 0.24, 0.02)
    retort.add(rBulb)
    scene.add(retort)

    // Perimeter reserve reagent bottles
    buildReagentBottle('FeCl₃', '1 M', '#d97706', 0x1e293b, true, [-4.58, counterH, 1.35], 'reagent-fecl3', Math.PI / 2)
    buildReagentBottle('KSCN', '1 M', '#0284c7', 0x0284c7, false, [-4.58, counterH, 1.05], 'reagent-kscn', Math.PI / 2)
    buildReagentBottle('AgNO₃', '0,1 M', '#4f46e5', 0x1e293b, true, [-4.58, counterH, 0.75], 'reagent-agno3', Math.PI / 2)
    buildReagentBottle('Na₂HPO₄', '1 M', '#10b981', 0x10b981, false, [4.58, counterH, -0.45], 'reagent-na2hpo4', -Math.PI / 2)
    buildReagentBottle('NH₃', '1 M', '#e11d48', 0x1e293b, true, [4.58, counterH, -0.78], 'reagent-nh3', -Math.PI / 2)
    buildReagentBottle('H₂O', 'Akuades', '#0ea5e9', 0x0ea5e9, false, [3.15, counterH, -4.02], 'reagent-h2o', 0)

    // ================= 5. HERO CENTRAL ISLAND WORKBENCH (DARK PHENOLIC EPOXY TOP!) =================
    const islandW = 3.2
    const islandD = 1.5
    const islandH = 0.92
    buildCabinetRun(islandW, islandD, islandH, 4, [0, 0, 0], 0, true)

    // Rear electrical & gas rail on island bench
    const riser = new THREE.Mesh(new THREE.BoxGeometry(islandW - 0.14, 0.12, 0.12), cabinetMat)
    riser.position.set(0, islandH + 0.06, -islandD / 2 + 0.12)
    scene.add(riser)

    ;[-1.08, -0.72, 0.72, 1.04].forEach((ox) => {
      const outlet = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.065, 0.016),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 }),
      )
      outlet.position.set(ox, islandH + 0.06, -islandD / 2 + 0.185)
      scene.add(outlet)
    })
    const gasValve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.06, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.35 }),
    )
    gasValve.position.set(1.32, islandH + 0.075, -islandD / 2 + 0.19)
    gasValve.rotation.x = Math.PI / 2
    scene.add(gasValve)

    // 6 Interactive Bench Reagent Dropper Bottles (click directly to pick up pipette!)
    const benchBottleY = islandH
    buildReagentBottle('FeCl₃', '1 M', '#d97706', 0x1e293b, true, [-1.24, benchBottleY, -0.44], 'reagent-fecl3', 0, true)
    buildReagentBottle('KSCN', '1 M', '#0284c7', 0x0284c7, false, [-0.96, benchBottleY, -0.44], 'reagent-kscn', 0, true)
    buildReagentBottle('AgNO₃', '0,1 M', '#4f46e5', 0x1e293b, true, [-0.68, benchBottleY, -0.44], 'reagent-agno3', 0, true)
    buildReagentBottle('Na₂HPO₄', '1 M', '#10b981', 0x10b981, false, [-0.4, benchBottleY, -0.44], 'reagent-na2hpo4', 0, true)
    buildReagentBottle('NH₃', '1 M', '#e11d48', 0x1e293b, true, [-0.12, benchBottleY, -0.44], 'reagent-nh3', 0, true)
    buildReagentBottle('H₂O', 'Akuades', '#0ea5e9', 0x0ea5e9, false, [0.18, benchBottleY, -0.44], 'reagent-h2o', 0, true)

    // Island Bench: 100 mL Stock Beaker (FeCl3 + KSCN) + 250 mL KimyLab Erlenmeyer Flask
    const stockBeakerGroup = new THREE.Group()
    stockBeakerGroup.position.set(0.62, islandH, -0.34)
    addContactShadow(stockBeakerGroup, 0.3, 0.3, 0, 0, 0)
    const sbGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.105, 0.24, 28, 1, true), glassMat)
    sbGlass.position.y = 0.12
    sbGlass.renderOrder = 3
    stockBeakerGroup.add(sbGlass)
    const sbRim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.005, 10, 28), glassRimMat)
    sbRim.rotation.x = Math.PI / 2
    sbRim.position.y = 0.24
    stockBeakerGroup.add(sbRim)
    const sbBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.012, 28), glassMat)
    sbBottom.position.y = 0.006
    stockBeakerGroup.add(sbBottom)
    const sbScale = new THREE.Mesh(
      new THREE.CylinderGeometry(0.112, 0.107, 0.21, 24, 1, true, -0.7, 1.4),
      new THREE.MeshBasicMaterial({ map: beaker100Tex, transparent: true, depthWrite: false }),
    )
    sbScale.position.y = 0.12
    stockBeakerGroup.add(sbScale)
    const sbLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.098, 0.095, 0.13, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0xd94d1e,
        roughness: 0.14,
        transparent: true,
        opacity: 0.92,
        clearcoat: 0.45,
      }),
    )
    sbLiquid.position.y = 0.072
    stockBeakerGroup.add(sbLiquid)
    scene.add(stockBeakerGroup)
    registerClickable(stockBeakerGroup, {
      kind: 'prop',
      propId: 'beaker-stock',
      label: 'Gelas Kimia 100 mL (Larutan Induk)',
    })

    // 250 mL Erlenmeyer Flask (LatheGeometry!)
    const erlenGroup = new THREE.Group()
    erlenGroup.position.set(1.06, islandH, -0.34)
    addContactShadow(erlenGroup, 0.34, 0.34, 0, 0, 0)
    const erlenPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.13, 0.0),
      new THREE.Vector2(0.135, 0.025),
      new THREE.Vector2(0.044, 0.21),
      new THREE.Vector2(0.044, 0.29),
      new THREE.Vector2(0.052, 0.305),
    ]
    const erlenMesh = new THREE.Mesh(new THREE.LatheGeometry(erlenPts, 32), glassMat)
    erlenMesh.renderOrder = 3
    erlenGroup.add(erlenMesh)
    const erlenRim = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.005, 10, 24), glassRimMat)
    erlenRim.rotation.x = Math.PI / 2
    erlenRim.position.y = 0.304
    erlenGroup.add(erlenRim)
    const erlenLiqPts = [
      new THREE.Vector2(0.0, 0.012),
      new THREE.Vector2(0.122, 0.012),
      new THREE.Vector2(0.092, 0.095),
      new THREE.Vector2(0.0, 0.095),
    ]
    const erlenLiq = new THREE.Mesh(
      new THREE.LatheGeometry(erlenLiqPts, 28),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        roughness: 0.12,
        transparent: true,
        opacity: 0.65,
        clearcoat: 0.4,
      }),
    )
    erlenGroup.add(erlenLiq)
    const erlenScale = new THREE.Mesh(
      new THREE.CylinderGeometry(0.092, 0.128, 0.15, 24, 1, true, -0.6, 1.2),
      new THREE.MeshBasicMaterial({ map: erlen250Tex, transparent: true, depthWrite: false }),
    )
    erlenScale.position.y = 0.09
    erlenGroup.add(erlenScale)
    scene.add(erlenGroup)
    registerClickable(erlenGroup, {
      kind: 'prop',
      propId: 'erlenmeyer-stock',
      label: 'Labu Erlenmeyer 250 mL KimyLab',
    })

    // Glass Stirring Rod seated inside the 100 mL Stock Beaker (animates circularly on click!)
    const stirRodPivot = new THREE.Group()
    stirRodPivot.position.set(0.62, islandH + 0.08, -0.34)
    const stirRodMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0055, 0.0055, 0.31, 12),
      glassRimMat,
    )
    stirRodMesh.position.set(0.025, 0.11, 0)
    stirRodMesh.rotation.z = -0.22
    stirRodPivot.add(stirRodMesh)
    const stirRodHit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.28, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    )
    stirRodHit.position.set(0.025, 0.14, 0)
    stirRodPivot.add(stirRodHit)
    scene.add(stirRodPivot)
    registerClickable(stirRodPivot, {
      kind: 'prop',
      propId: 'stirring-rod',
      label: 'Batang Pengaduk Kaca (Klik untuk aduk!)',
    })

    // 100 mL Graduated Cylinder (Silinder Ukur 100 mL — Percobaan 2) on left side of island bench
    const gradCylGroup = new THREE.Group()
    gradCylGroup.position.set(-1.32, islandH, -0.02)
    addContactShadow(gradCylGroup, 0.22, 0.22, 0, 0, 0)
    const gcBase = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.014, 6), glassRimMat)
    gcBase.position.y = 0.007
    gradCylGroup.add(gcBase)
    const gcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.38, 22, 1, true), glassMat)
    gcBody.position.y = 0.2
    gcBody.renderOrder = 3
    gradCylGroup.add(gcBody)
    const gcRim = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0045, 10, 22), glassRimMat)
    gcRim.rotation.x = Math.PI / 2
    gcRim.position.y = 0.39
    gradCylGroup.add(gcRim)
    const gcLiquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.18, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        roughness: 0.1,
        transparent: true,
        opacity: 0.62,
      }),
    )
    gcLiquid.position.y = 0.105
    gradCylGroup.add(gcLiquid)
    const gcTickMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
    ;[0.1, 0.16, 0.22, 0.28, 0.34].forEach((ty) => {
      const tick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.037, 0.037, 0.0035, 14, 1, true, -0.45, 0.9),
        gcTickMat,
      )
      tick.position.y = ty
      gradCylGroup.add(tick)
    })
    scene.add(gradCylGroup)
    registerClickable(gradCylGroup, {
      kind: 'prop',
      propId: 'graduated-cylinder',
      label: 'Silinder Ukur 100 mL (50 mL Akuades)',
    })

    // Lab Sink & Gooseneck Chrome Faucet on Right Counter (Wastafel & Keran — PDF §2)
    const sinkGroup = new THREE.Group()
    sinkGroup.position.set(4.52, counterH, 1.15)
    sinkGroup.rotation.y = -Math.PI / 2
    const sinkRim = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.024, 0.46), chromeMat)
    sinkRim.position.y = 0.012
    sinkGroup.add(sinkRim)
    const sinkBasin = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.016, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 }),
    )
    sinkBasin.position.y = 0.018
    sinkGroup.add(sinkBasin)
    const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 12), chromeMat)
    faucetStem.position.set(0, 0.13, -0.17)
    sinkGroup.add(faucetStem)
    const faucetNeck = new THREE.Mesh(
      new THREE.TorusGeometry(0.065, 0.012, 10, 18, Math.PI),
      chromeMat,
    )
    faucetNeck.position.set(0, 0.245, -0.105)
    faucetNeck.rotation.y = Math.PI / 2
    sinkGroup.add(faucetNeck)
    ;[-0.08, 0.08].forEach((hx, hi) => {
      const knob = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.016, 0.036, 12),
        new THREE.MeshStandardMaterial({ color: hi === 0 ? 0x0ea5e9 : 0xf43f5e, roughness: 0.35 }),
      )
      knob.position.set(hx, 0.035, -0.17)
      sinkGroup.add(knob)
    })
    scene.add(sinkGroup)
    registerClickable(sinkGroup, {
      kind: 'prop',
      propId: 'lab-sink',
      label: 'Wastafel & Keran Lab',
    })

    // Chemical Waste Bin (Tempat Limbah Kimia — PDF §2)
    const wasteGroup = new THREE.Group()
    wasteGroup.position.set(3.86, 0, 1.58)
    addContactShadow(wasteGroup, 0.48, 0.48, 0, 0, 0)
    const wasteBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.15, 0.56, 20),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 }),
    )
    wasteBody.position.y = 0.28
    wasteGroup.add(wasteBody)
    const wasteBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.176, 0.17, 0.09, 20),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42 }),
    )
    wasteBand.position.y = 0.42
    wasteGroup.add(wasteBand)
    const wasteLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.05, 20),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.38 }),
    )
    wasteLid.position.y = 0.585
    wasteGroup.add(wasteLid)
    scene.add(wasteGroup)
    registerClickable(wasteGroup, {
      kind: 'prop',
      propId: 'waste-bin',
      label: 'Wadah Limbah Kimia Anorganik',
    })

    // APD & Lab Coat Stand (Tempat APD — PDF §2) near left room wall
    const apdGroup = new THREE.Group()
    apdGroup.position.set(-3.95, 0, 2.55)
    addContactShadow(apdGroup, 0.55, 0.55, 0, 0, 0)
    const apdBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.035, 20), darkMetalMat)
    apdBase.position.y = 0.018
    apdGroup.add(apdBase)
    const apdPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.72, 14), chromeMat)
    apdPole.position.y = 0.88
    apdGroup.add(apdPole)
    const apdCross = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 12), chromeMat)
    apdCross.rotation.z = Math.PI / 2
    apdCross.position.y = 1.66
    apdGroup.add(apdCross)
    const coatMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 })
    const coatBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.92, 16), coatMat)
    coatBody.position.set(0.02, 1.15, 0.03)
    apdGroup.add(coatBody)
    const coatCollar = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 }),
    )
    coatCollar.position.set(0.02, 1.56, 0.03)
    apdGroup.add(coatCollar)
    scene.add(apdGroup)
    registerClickable(apdGroup, {
      kind: 'prop',
      propId: 'apd-rack',
      label: 'Tempat APD & Jas Laboratorium',
    })

    // 2 Ergonomic KimyLab Stools (Kursi Lab — PDF §2) positioned low in front of island bench
    const stoolSeatMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.55 })
    ;[
      [-0.95, 1.16],
      [0.62, 1.16],
    ].forEach(([sx, sz]) => {
      const stool = new THREE.Group()
      stool.position.set(sx, 0, sz)
      addContactShadow(stool, 0.46, 0.46, 0, 0, 0)
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.055, 22), stoolSeatMat)
      seat.position.y = 0.55
      stool.add(seat)
      const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.01, 8, 22), chromeMat)
      footRing.rotation.x = Math.PI / 2
      footRing.position.y = 0.2
      stool.add(footRing)
      for (let li = 0; li < 4; li++) {
        const ang = (li / 4) * Math.PI * 2 + Math.PI / 4
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.54, 8), chromeMat)
        leg.position.set(Math.cos(ang) * 0.145, 0.27, Math.sin(ang) * 0.145)
        leg.rotation.z = Math.cos(ang) * 0.08
        leg.rotation.x = -Math.sin(ang) * 0.08
        stool.add(leg)
      }
      scene.add(stool)
    })

    // ================= 6. INTERACTIVE 3D TEST TUBES + BURNER + ICE BATH =================
    const rackGroup = new THREE.Group()
    rackGroup.position.set(-0.34, islandH, 0.14)
    addContactShadow(rackGroup, 1.72, 0.38, 0, 0, 0)
    const rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.036, 0.27), woodMat)
    rackBase.position.y = 0.018
    rackBase.castShadow = !isSoftwareGl
    rackBase.receiveShadow = true
    rackGroup.add(rackBase)
    const rackTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.026, 0.23), woodMat)
    rackTop.position.y = 0.235
    rackTop.castShadow = !isSoftwareGl
    rackGroup.add(rackTop)
    // Subtle dark collar holes on the wooden top bar so tubes look truly seated inside!
    const holeMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 })
    for (let hi = 0; hi < 6; hi++) {
      const hx = -0.6 + hi * 0.24
      const collar = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.056, 20), holeMat)
      collar.rotation.x = -Math.PI / 2
      collar.position.set(hx, 0.249, 0)
      rackGroup.add(collar)
    }
    ;[-0.74, 0.74].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.245, 0.23), woodMat)
      post.position.set(px, 0.122, 0)
      post.castShadow = !isSoftwareGl
      rackGroup.add(post)
    })
    scene.add(rackGroup)

    // Build borosilicate 3D Test Tube with liquid, meniscus, ripple ring, precipitates, selection & aim rings
    const buildTestTube3D = (
      id: string,
      shortLabel: string,
      pos: [number, number, number],
      tiltZ = 0,
    ): Tube3DHandle => {
      const group = new THREE.Group()
      group.position.set(...pos)
      group.rotation.z = tiltZ

      const tubeRadius = 0.045
      const tubeHeight = 0.44

      // Outer borosilicate glass cylinder + rounded U-bottom + flared glossy lip
      const glassCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(tubeRadius, tubeRadius, tubeHeight, 24, 1, true),
        glassMat,
      )
      glassCyl.position.y = tubeHeight / 2 + tubeRadius
      glassCyl.renderOrder = 4
      group.add(glassCyl)

      const glassBot = new THREE.Mesh(
        new THREE.SphereGeometry(tubeRadius, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        glassMat,
      )
      glassBot.position.y = tubeRadius
      glassBot.renderOrder = 4
      group.add(glassBot)

      const glassLip = new THREE.Mesh(
        new THREE.TorusGeometry(tubeRadius + 0.004, 0.0055, 12, 24),
        glassRimMat,
      )
      glassLip.rotation.x = Math.PI / 2
      glassLip.position.y = tubeHeight + tubeRadius
      group.add(glassLip)

      // Subtle white graduation rings on the glass body for authentic laboratory realism
      const gradRingMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      })
      ;[0.14, 0.24, 0.34].forEach((gy) => {
        const tick = new THREE.Mesh(
          new THREE.CylinderGeometry(tubeRadius + 0.001, tubeRadius + 0.001, 0.004, 16, 1, true, -0.45, 0.9),
          gradRingMat,
        )
        tick.position.y = gy
        group.add(tick)
      })

      // Inner Liquid Volume
      const initColor = new THREE.Color(TUBE_VISUAL_STATES['state-1'].liquidBottom)
      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: initColor.clone(),
        roughness: 0.18,
        metalness: 0.02,
        envMapIntensity: 0.28,
        transparent: true,
        opacity: 0.95,
        clearcoat: 0.45,
      })
      const liquidMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(tubeRadius - 0.005, tubeRadius - 0.005, 1, 20),
        liquidMat,
      )
      liquidMesh.position.y = tubeRadius + 0.1
      liquidMesh.scale.y = 0.2
      group.add(liquidMesh)

      const liquidBottom = new THREE.Mesh(
        new THREE.SphereGeometry(tubeRadius - 0.005, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
        liquidMat,
      )
      liquidBottom.position.y = tubeRadius
      group.add(liquidBottom)

      const meniscusMat = new THREE.MeshStandardMaterial({
        color: TUBE_VISUAL_STATES['state-1'].meniscusColor,
        roughness: 0.1,
        transparent: true,
        opacity: 0.94,
      })
      const meniscusMesh = new THREE.Mesh(
        new THREE.CircleGeometry(tubeRadius - 0.005, 20),
        meniscusMat,
      )
      meniscusMesh.rotation.x = -Math.PI / 2
      meniscusMesh.position.y = tubeRadius + 0.2
      group.add(meniscusMesh)

      // Animated Splash Ripple Ring on liquid surface when droplets impact!
      const rippleMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const rippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.01, 0.018, 22), rippleMat)
      rippleMesh.rotation.x = -Math.PI / 2
      rippleMesh.position.y = tubeRadius + 0.205
      rippleMesh.renderOrder = 5
      group.add(rippleMesh)

      // Cloudy turbidity cylinder
      const cloudMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.92,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
      const cloudMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(tubeRadius - 0.006, tubeRadius - 0.006, 0.22, 16),
        cloudMat,
      )
      cloudMesh.position.y = tubeRadius + 0.11
      group.add(cloudMesh)

      // 3D Precipitate sediment cluster
      const precipitateGroup = new THREE.Group()
      const precipitateMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
      })
      const pptDome = new THREE.Mesh(
        new THREE.SphereGeometry(tubeRadius - 0.007, 16, 10, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
        precipitateMat,
      )
      pptDome.position.y = tubeRadius
      precipitateGroup.add(pptDome)
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2
        const grain = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 8, 8), precipitateMat)
        grain.position.set(
          Math.cos(ang) * 0.018,
          tubeRadius + 0.006 + (i % 3) * 0.012,
          Math.sin(ang) * 0.018,
        )
        precipitateGroup.add(grain)
      }
      precipitateGroup.visible = false
      group.add(precipitateGroup)

      // Glowing KimyLab Cyan Selection Ring at base
      const selectionRing = new THREE.Mesh(
        new THREE.RingGeometry(0.056, 0.078, 28),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.96,
        }),
      )
      selectionRing.rotation.x = -Math.PI / 2
      selectionRing.position.y = 0.008
      selectionRing.visible = false
      group.add(selectionRing)

      // Glowing Lavender-Cyan Aim Halo Ring around the mouth when hovering with active pipette!
      const aimRing = new THREE.Mesh(
        new THREE.TorusGeometry(tubeRadius + 0.018, 0.007, 10, 28),
        new THREE.MeshBasicMaterial({
          color: 0x818cf8,
          transparent: true,
          opacity: 0.95,
        }),
      )
      aimRing.rotation.x = Math.PI / 2
      aimRing.position.y = tubeHeight + tubeRadius + 0.018
      aimRing.visible = false
      group.add(aimRing)

      // Enlarged invisible hit cylinder for effortless 360° hovering & clicking
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088, 0.088, 0.56, 10),
        new THREE.MeshBasicMaterial({ visible: false }),
      )
      hitMesh.position.y = 0.28
      group.add(hitMesh)

      // Floating compact KimyLab badge below tube
      const sprite = makeLabelSprite(shortLabel, '#1e1b4b', '#ffffff')
      sprite.position.set(0, -0.05, 0.14)
      group.add(sprite)

      scene.add(group)
      registerClickable(group, { kind: 'tube', tubeId: id, label: `Tabung ${shortLabel}` })

      return {
        id,
        shortLabel,
        group,
        liquidMesh,
        liquidBottom,
        meniscusMesh,
        rippleMesh,
        rippleMat,
        liquidMat,
        meniscusMat,
        cloudMesh,
        cloudMat,
        precipitateGroup,
        precipitateMat,
        selectionRing,
        aimRing,
        worldAnchor: new THREE.Vector3(pos[0], pos[1] + tubeHeight + 0.12, pos[2]),
        currentColor: initColor.clone(),
        targetColor: initColor.clone(),
        currentFill: 0.52,
        targetFill: 0.52,
        rippleTimer: 0,
        freeformOverride: null,
      }
    }

    // Spirit Lamp / Bunsen Burner Assembly
    const burnerGroup = new THREE.Group()
    burnerGroup.position.set(1.06, islandH, 0.12)
    addContactShadow(burnerGroup, 0.28, 0.28, 0, 0, 0)
    const lampPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.095, 0.0),
      new THREE.Vector2(0.11, 0.05),
      new THREE.Vector2(0.095, 0.115),
      new THREE.Vector2(0.032, 0.155),
      new THREE.Vector2(0.032, 0.175),
    ]
    const lampGlass = new THREE.Mesh(new THREE.LatheGeometry(lampPts, 24), glassMat)
    burnerGroup.add(lampGlass)
    const lampAlcohol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.088, 0.075, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.55, roughness: 0.1 }),
    )
    lampAlcohol.position.y = 0.044
    burnerGroup.add(lampAlcohol)
    const lampCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.026, 16), chromeMat)
    lampCollar.position.y = 0.18
    burnerGroup.add(lampCollar)
    const lampWick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.032, 10),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 }),
    )
    lampWick.position.y = 0.2
    burnerGroup.add(lampWick)

    const flameGroup = new THREE.Group()
    flameGroup.position.y = 0.215
    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.035, 0.13, 14),
      new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.9 }),
    )
    outerFlame.position.y = 0.065
    flameGroup.add(outerFlame)
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.018, 0.075, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.96 }),
    )
    innerFlame.position.y = 0.04
    flameGroup.add(innerFlame)
    burnerGroup.add(flameGroup)

    const clampHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 12), woodMat)
    clampHandle.position.set(0.24, 0.56, 0)
    clampHandle.rotation.z = -0.68
    burnerGroup.add(clampHandle)
    const clampWire = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0055, 8, 18), chromeMat)
    clampWire.position.set(0.14, 0.47, 0)
    clampWire.rotation.x = Math.PI / 2
    clampWire.rotation.y = 0.55
    burnerGroup.add(clampWire)

    scene.add(burnerGroup)
    registerClickable(burnerGroup, {
      kind: 'prop',
      propId: 'burner-lamp',
      label: 'Pembakar Spiritus / Bunsen (Klik untuk panaskan!)',
    })

    // Ice Bath Glass Vessel
    const iceBathGroup = new THREE.Group()
    iceBathGroup.position.set(0.68, islandH, 0.16)
    addContactShadow(iceBathGroup, 0.3, 0.3, 0, 0, 0)
    const iceVessel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.105, 0.22, 24, 1, true),
      glassMat,
    )
    iceVessel.position.y = 0.11
    iceVessel.renderOrder = 3
    iceBathGroup.add(iceVessel)
    const iceRim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.005, 10, 24), glassRimMat)
    iceRim.rotation.x = Math.PI / 2
    iceRim.position.y = 0.22
    iceBathGroup.add(iceRim)
    const iceWater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.102, 0.095, 0.15, 22),
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        roughness: 0.1,
        transparent: true,
        opacity: 0.48,
      }),
    )
    iceWater.position.y = 0.08
    iceBathGroup.add(iceWater)
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.06,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1,
    })
    const cubeCoords: [number, number, number][] = [
      [-0.055, 0.12, 0.03],
      [0.058, 0.13, -0.02],
      [0.01, 0.11, 0.062],
      [-0.04, 0.125, -0.055],
      [0.052, 0.115, 0.048],
    ]
    cubeCoords.forEach(([cx, cy, cz], i) => {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.042, 0.042), iceMat)
      cube.position.set(cx, cy, cz)
      cube.rotation.set(i * 0.4, i * 0.7, i * 0.3)
      iceBathGroup.add(cube)
    })
    scene.add(iceBathGroup)
    registerClickable(iceBathGroup, {
      kind: 'prop',
      propId: 'ice-bath',
      label: 'Gelas Penangas Es (Klik untuk dinginkan!)',
    })

    // Build all 8 Exp1 Tubes & 5 Exp2 Tubes
    const exp1Handles: Record<string, Tube3DHandle> = {}
    const exp1Positions: Record<Experiment1Tube['id'], { pos: [number, number, number]; tilt?: number }> = {
      a: { pos: [-0.94, islandH + 0.036, 0.14] },
      b: { pos: [-0.7, islandH + 0.036, 0.14] },
      c: { pos: [-0.46, islandH + 0.036, 0.14] },
      d: { pos: [-0.22, islandH + 0.036, 0.14] },
      e: { pos: [0.02, islandH + 0.036, 0.14] },
      f: { pos: [0.26, islandH + 0.036, 0.14] },
      dingin: { pos: [0.68, islandH + 0.045, 0.16] },
      panas: { pos: [1.02, islandH + 0.27, 0.12], tilt: -0.52 },
    }
    EXPERIMENT_1_TUBES.forEach((t) => {
      const cfg = exp1Positions[t.id]
      exp1Handles[t.id] = buildTestTube3D(t.id, t.shortLabel, cfg.pos, cfg.tilt ?? 0)
    })

    const exp2Handles: Record<string, Tube3DHandle> = {}
    const exp2Positions: Record<Experiment2Tube['id'], [number, number, number]> = {
      '1': [-0.82, islandH + 0.036, 0.14],
      '2': [-0.58, islandH + 0.036, 0.14],
      '3': [-0.34, islandH + 0.036, 0.14],
      '4': [-0.1, islandH + 0.036, 0.14],
      '5': [0.14, islandH + 0.036, 0.14],
    }
    EXPERIMENT_2_TUBES.forEach((t) => {
      exp2Handles[t.id] = buildTestTube3D(t.id, `T${t.shortLabel}`, exp2Positions[t.id], 0)
    })

    // ================= 7. INTERACTIVE 3D GLASS DROPPER PIPETTE (HOVERS & SQUEEZES DIRECTLY IN 3D!) =================
    const pipetteGroup = new THREE.Group()
    pipetteGroup.scale.setScalar(1.18)
    // Tapered borosilicate glass pipette barrel
    const pipTube = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.0048, 0.22, 16), glassMat)
    pipTube.position.y = 0.125
    pipTube.renderOrder = 6
    pipetteGroup.add(pipTube)

    // Colored reagent liquid drawn inside the glass pipette barrel!
    const pipInnerLiqMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.14,
      transparent: true,
      opacity: 0.94,
    })
    const pipInnerLiq = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0092, 0.004, 0.115, 14),
      pipInnerLiqMat,
    )
    pipInnerLiq.position.y = 0.078
    pipetteGroup.add(pipInnerLiq)

    // Glistening hanging droplet ready at the tip when holding pipette!
    const tipBead = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 10), pipInnerLiqMat)
    tipBead.scale.set(0.85, 1.3, 0.85)
    tipBead.position.y = 0.008
    pipetteGroup.add(tipBead)

    // Collar ring between glass & bulb
    const pipCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.02, 14), chromeMat)
    pipCollar.position.y = 0.242
    pipetteGroup.add(pipCollar)

    // Tactile rubber squeeze bulb (physically compresses during drop!)
    const pipBulbMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.42 })
    const pipBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 14), pipBulbMat)
    pipBulb.scale.set(1, 1.38, 1)
    pipBulb.position.y = 0.284
    pipetteGroup.add(pipBulb)

    // 3 Sequential Realistic Falling Droplets
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.08,
      clearcoat: 1.0,
    })
    const dropMeshes: THREE.Mesh[] = []
    for (let di = 0; di < 3; di++) {
      const dm = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 12, 10), dropMat)
      dm.scale.set(0.85, 1.25, 0.85)
      dm.visible = false
      pipetteGroup.add(dm)
      dropMeshes.push(dm)
    }

    pipetteGroup.position.set(0, 1.55, 0.14)
    pipetteGroup.visible = false
    scene.add(pipetteGroup)

    const allHandles = [...Object.values(exp1Handles), ...Object.values(exp2Handles)]

    // Reset freeform overrides
    resetFreeformRef.current = () => {
      allHandles.forEach((h) => {
        h.freeformOverride = null
      })
      syncSceneState()
    }

    // Trigger 3D pipette squeeze + 3 falling drops + surface ripple directly onto any tube!
    const triggerPipetteOnTube = (
      tubeId: string,
      reagentId: ReagentBottleId,
      keepHeld: boolean,
    ) => {
      const p = propsRef.current
      const handle = p.experiment === 'exp1' ? exp1Handles[tubeId] : exp2Handles[tubeId]
      if (!handle) return
      const tool = REAGENT_DROPPER_TOOLS[reagentId]
      pipetteAnimRef.current.squeezing = true
      pipetteAnimRef.current.t = 0
      pipetteAnimRef.current.targetTubeId = tubeId
      pipetteAnimRef.current.targetPos.copy(handle.worldAnchor)
      pipetteAnimRef.current.dropColor.set(tool.liquidColor)
      pipetteAnimRef.current.bulbColor.set(tool.bulbColor)
      pipetteAnimRef.current.autoHideAfterDrop = !keepHeld
      handle.rippleTimer = 0.001
    }
    triggerPipetteOnTubeRef.current = triggerPipetteOnTube

    // ================= 8. STATE SYNC FUNCTION =================
    const applyTubeState = (
      handle: Tube3DHandle,
      state: TubeVisualState,
      fillPercent: number,
      selected: boolean,
    ) => {
      if (handle.freeformOverride) {
        handle.targetColor.set(handle.freeformOverride.color)
        handle.meniscusMat.color.set(handle.freeformOverride.color)
        handle.targetFill = Math.min(0.86, Math.max(0.28, fillPercent / 100 + handle.freeformOverride.fillBoost))
        if (handle.freeformOverride.precipitate === 'white') {
          handle.precipitateGroup.visible = true
          handle.precipitateMat.color.set(0xf8fafc)
          handle.cloudMat.opacity = 0.45
          handle.cloudMat.color.set(0xffffff)
        } else if (handle.freeformOverride.precipitate === 'red-brown') {
          handle.precipitateGroup.visible = true
          handle.precipitateMat.color.set(0x7c2d12)
          handle.cloudMat.opacity = 0.42
          handle.cloudMat.color.set(0x9a3412)
        } else {
          handle.precipitateGroup.visible = false
          handle.cloudMat.opacity = 0
        }
        handle.selectionRing.visible = selected
        return
      }

      const targetHex =
        state.id === 'state-2'
          ? '#7f0d16'
          : state.id === 'state-1'
            ? '#d94d1e'
            : state.id === 'state-3-orange'
              ? '#f0932b'
              : state.liquidTop
      handle.targetColor.set(targetHex)
      handle.meniscusMat.color.set(state.meniscusColor)
      handle.targetFill = Math.max(0.24, Math.min(0.84, fillPercent / 100))

      handle.cloudMat.opacity = state.cloudiness * 0.55
      handle.cloudMat.color.set(state.precipitate === 'red-brown' ? 0x9a3412 : 0xffffff)

      if (state.precipitate === 'white') {
        handle.precipitateGroup.visible = true
        handle.precipitateMat.color.set(0xf8fafc)
      } else if (state.precipitate === 'red-brown') {
        handle.precipitateGroup.visible = true
        handle.precipitateMat.color.set(0x7c2d12)
      } else {
        handle.precipitateGroup.visible = false
      }

      handle.selectionRing.visible = selected
    }

    const syncSceneState = () => {
      const p = propsRef.current
      const isNight = nightModeRef.current
      const activeHeld = heldReagentRef.current

      // Highlight picked reagent bottle & lift its dropper cap
      for (const b of bottleHandles) {
        const picked = activeHeld === b.id
        b.glowRing.visible = picked
        b.capMesh.position.y = picked ? b.capBaseY + 0.085 : b.capBaseY
      }

      // Day (KimyLab Cyan + Lavender) vs Night (Midnight Indigo + Warm Golden Flame + Glowing Cyan Cove)
      if (isNight) {
        scene.background = new THREE.Color(0x070a1c)
        if (scene.fog instanceof THREE.Fog) scene.fog.color.set(0x070a1c)
        scene.environmentIntensity = 0.06
        renderer.toneMappingExposure = 0.98
        hemiLight.color.set(0x312e81)
        hemiLight.groundColor.set(0x050816)
        hemiLight.intensity = 0.2
        windowDirLight.color.set(0x818cf8)
        windowDirLight.intensity = 0.85
        fillLight.intensity = 0.08
        benchLight.intensity = 0.06
        ceilingLightMat.emissiveIntensity = 0.02
        kimyCoveLedMat.emissiveIntensity = 1.05
        underCounterLedMat.emissiveIntensity = 1.25
        moonFloorPatchMat.opacity = 0.16
        windowBackdropMat.map = cityNightTex
        windowBackdropMat.needsUpdate = true
        flamePointLight.intensity = p.experiment === 'exp1' ? 8.4 : 1.4
      } else {
        scene.background = new THREE.Color(0xc5daf5)
        if (scene.fog instanceof THREE.Fog) scene.fog.color.set(0xc5daf5)
        scene.environmentIntensity = 0.42
        renderer.toneMappingExposure = 1.0
        hemiLight.color.set(0xdce8ff)
        hemiLight.groundColor.set(0x5d6d8e)
        hemiLight.intensity = 0.72
        windowDirLight.color.set(0xfff5e4)
        windowDirLight.intensity = 1.55
        fillLight.intensity = 0.52
        benchLight.intensity = 1.3
        ceilingLightMat.emissiveIntensity = 1.05
        kimyCoveLedMat.emissiveIntensity = 0.48
        underCounterLedMat.emissiveIntensity = 0.65
        moonFloorPatchMat.opacity = 0
        windowBackdropMat.map = cityDayTex
        windowBackdropMat.needsUpdate = true
        flamePointLight.intensity = p.experiment === 'exp1' ? 1.1 : 0.0
      }

      const isExp1 = p.experiment === 'exp1'
      burnerGroup.visible = isExp1
      iceBathGroup.visible = isExp1

      EXPERIMENT_1_TUBES.forEach((t) => {
        const h = exp1Handles[t.id]
        h.group.visible = isExp1
        if (isExp1) {
          const tested = Boolean(p.testedMap[t.id])
          const sim = tested
            ? simulateExperiment1Tube(t.id, {
                nh3PrecipitateVisible: p.nh3PrecipitateVisible,
                joveFollowUp: t.id === 'd' ? p.joveFollowUp : 'none',
              })
            : simulateExperiment1Tube('a')
          applyTubeState(h, sim.visualState, sim.volumeFillPercent, p.selectedTubeId === t.id)
        }
      })

      EXPERIMENT_2_TUBES.forEach((t) => {
        const h = exp2Handles[t.id]
        h.group.visible = !isExp1
        if (!isExp1) {
          const tested = Boolean(p.testedMap[t.id])
          const sim = tested
            ? simulateExperiment2Tube(t.id, { tube4Crystal: p.tube4Crystal })
            : simulateExperiment2Tube('1')
          applyTubeState(h, sim.visualState, sim.volumeFillPercent, p.selectedTubeId === t.id)
        }
      })
    }

    syncSceneRef.current = syncSceneState
    syncSceneState()

    // ================= 9. DIRECT 360° RAYCASTING (PICK BOTTLE → HOVER TUBE → CLICK TO DRIP!) =================
    const raycaster = new THREE.Raycaster()
    let pointerDownPos = { x: 0, y: 0 }
    let lastHoverTime = 0

    const pickObject = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect()
      _mouseNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1
      _mouseNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(_mouseNdc, camera)
      const hits = raycaster.intersectObjects(interactables, true)
      for (const hit of hits) {
        let visible = true
        let node: THREE.Object3D | null = hit.object
        while (node) {
          if (!node.visible) {
            visible = false
            break
          }
          node = node.parent
        }
        if (!visible) continue
        if (hit.object.userData.interactive) {
          return hit.object.userData.interactive as
            | { kind: 'tube'; tubeId: string; label: string }
            | { kind: 'prop'; propId: InteractiveRoomPropId; label: string }
        }
      }
      return null
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 2 && heldReagentRef.current) {
        setHeldReagent(null)
        playPop(0.88)
        return
      }
      pointerDownPos = { x: e.clientX, y: e.clientY }
    }

    const onContextMenu = (e: MouseEvent) => {
      if (heldReagentRef.current) {
        e.preventDefault()
        setHeldReagent(null)
        playPop(0.88)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now()
      if (now - lastHoverTime < 45) return
      lastHoverTime = now
      const picked = pickObject(e.clientX, e.clientY)
      renderer.domElement.style.cursor = picked
        ? heldReagentRef.current && picked.kind === 'tube'
          ? 'crosshair'
          : 'pointer'
        : 'grab'

      if (picked && picked.kind === 'tube') {
        hoveredTubeIdRef.current = picked.tubeId
        setHoveredInfo({ kind: 'tube', id: picked.tubeId, label: picked.label })
      } else if (picked && picked.kind === 'prop') {
        hoveredTubeIdRef.current = null
        setHoveredInfo({ kind: 'prop', id: picked.propId, label: picked.label })
      } else {
        hoveredTubeIdRef.current = null
        setHoveredInfo(null)
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (e.button !== 0) return
      const dx = e.clientX - pointerDownPos.x
      const dy = e.clientY - pointerDownPos.y
      if (Math.hypot(dx, dy) > 7) return // User orbited camera, not a click

      const picked = pickObject(e.clientX, e.clientY)
      if (!picked) return

      const p = propsRef.current
      const activeBottle = heldReagentRef.current

      if (picked.kind === 'tube') {
        setActivePropInfo(null)
        const handle = p.experiment === 'exp1' ? exp1Handles[picked.tubeId] : exp2Handles[picked.tubeId]

        if (activeBottle) {
          // DIRECT 3D PIPETTE DRIPPING! User picked up a reagent bottle and clicked this tube!
          const tool = REAGENT_DROPPER_TOOLS[activeBottle]
          const expectedTube =
            p.experiment === 'exp1' ? tool.exp1TargetTube : tool.exp2TargetTube

          playBubble()
          triggerPipetteOnTube(picked.tubeId, activeBottle, true)

          if (expectedTube && picked.tubeId === expectedTube) {
            if (handle) handle.freeformOverride = null
            const reqDrops = requiredDropsForTube(p.experiment, picked.tubeId)
            const dropKey = `${p.experiment}:${picked.tubeId}`
            if (dropByDropRef.current && reqDrops > 1 && !p.testedMap[picked.tubeId]) {
              const nextDrops = Math.min(reqDrops, (dropProgressRef.current[dropKey] ?? 0) + 1)
              setDropProgress((prev) => ({ ...prev, [dropKey]: nextDrops }))
              p.onSelectTube(picked.tubeId)
              if (nextDrops >= reqDrops) {
                p.onTestTube(picked.tubeId)
                showReactionToast(
                  `Lengkap ${nextDrops}/${reqDrops} tetes ${tool.formula} → ${picked.label}`,
                  tool.effectSummary,
                  tool.bulbColor,
                )
              } else {
                showReactionToast(
                  `Tetesan ${nextDrops}/${reqDrops} ${tool.formula} → ${picked.label}`,
                  `Klik tabung lagi sampai ${reqDrops} tetes sesuai prosedur modul!`,
                  tool.bulbColor,
                )
              }
            } else {
              setDropProgress((prev) => ({ ...prev, [dropKey]: reqDrops }))
              p.onTestTube(picked.tubeId)
              showReactionToast(
                `${tool.dropCountLabel} ${tool.formula} → ${picked.label}`,
                tool.effectSummary,
                tool.bulbColor,
              )
            }
          } else {
            // Real-time free-form Le Châtelier reaction on ANY tube in 3D!
            p.onSelectTube(picked.tubeId)
            if (handle) {
              handle.freeformOverride = {
                color: tool.freeformColor,
                precipitate: tool.freeformPrecipitate ?? 'none',
                fillBoost: tool.freeformFillBoost ?? 0.04,
              }
              syncSceneState()
            }
            const hintTube =
              expectedTube
                ? ` (Tip tabel praktikum: teteskan juga ke Tabung ${p.experiment === 'exp2' ? 'T' : ''}${expectedTube})`
                : ''
            showReactionToast(
              `Uji Bebas: ${tool.formula} → ${picked.label}`,
              `${tool.effectSummary}${hintTube}`,
              tool.bulbColor,
            )
          }
          return
        }

        // NO pipette held yet: 1-CLICK DIRECT TEST (or 1-by-1 drop count when enabled!)
        const canonicalBottle = reagentForTube(p.experiment, picked.tubeId)
        if (handle) handle.freeformOverride = null
        if (canonicalBottle) {
          playBubble()
          triggerPipetteOnTube(picked.tubeId, canonicalBottle, false)
          const tool = REAGENT_DROPPER_TOOLS[canonicalBottle]
          const reqDrops = requiredDropsForTube(p.experiment, picked.tubeId)
          const dropKey = `${p.experiment}:${picked.tubeId}`
          if (dropByDropRef.current && reqDrops > 1 && !p.testedMap[picked.tubeId]) {
            const nextDrops = Math.min(reqDrops, (dropProgressRef.current[dropKey] ?? 0) + 1)
            setDropProgress((prev) => ({ ...prev, [dropKey]: nextDrops }))
            p.onSelectTube(picked.tubeId)
            if (nextDrops >= reqDrops) {
              p.onTestTube(picked.tubeId)
              showReactionToast(
                `Lengkap ${nextDrops}/${reqDrops} tetes ${tool.formula} → ${picked.label}`,
                tool.effectSummary,
                tool.bulbColor,
              )
            } else {
              showReactionToast(
                `Tetesan ${nextDrops}/${reqDrops} ${tool.formula} → ${picked.label}`,
                `Klik tabung lagi sampai ${reqDrops} tetes untuk menyelesaikan perlakuan!`,
                tool.bulbColor,
              )
            }
          } else {
            setDropProgress((prev) => ({ ...prev, [dropKey]: reqDrops }))
            p.onTestTube(picked.tubeId)
            showReactionToast(
              `${tool.dropCountLabel} ${tool.formula} → ${picked.label}`,
              tool.effectSummary,
              tool.bulbColor,
            )
          }
        } else {
          // Control tube ('a'/'1') or thermal tubes ('panas'/'dingin')
          playPop(1.08)
          p.onTestTube(picked.tubeId)
          if (picked.tubeId === 'panas') {
            showReactionToast(
              'Tabung Panas Dipanaskan',
              'Suhu naik → warna memudar oranye → bergeser ke KIRI (reaksi maju eksoterm ΔH < 0).',
              '#ea580c',
            )
          } else if (picked.tubeId === 'dingin') {
            showReactionToast(
              'Tabung Dingin dalam Penangas Es',
              'Suhu turun → warna merah makin pekat → bergeser ke KANAN (eksoterm).',
              '#0284c7',
            )
          } else {
            showReactionToast(
              `${picked.label} (Acuan Pembanding)`,
              'Larutan induk FeSCN²⁺ berwarna oranye kemerahan (State 1) sebagai acuan warna.',
              '#4f46e5',
            )
          }
        }
        return
      }

      // Clicked a 3D Lab Prop or Reagent Bottle!
      if (isReagentBottleId(picked.propId)) {
        const bottleId = picked.propId
        const tool = REAGENT_DROPPER_TOOLS[bottleId]
        if (activeBottle === bottleId) {
          // Clicking the same bottle again puts the pipette back
          setHeldReagent(null)
          playPop(0.88)
        } else {
          // Pick up this reagent's 3D dropper pipette!
          setActivePropInfo(null)
          setHeldReagent(bottleId)
          playPop(1.18)
          const recTube =
            p.experiment === 'exp1' ? tool.exp1TargetTube : tool.exp2TargetTube
          showReactionToast(
            `Pipet ${tool.formula} Siap Diteteskan!`,
            recTube
              ? `Arahkan kursor & klik langsung Tabung ${p.experiment === 'exp2' ? 'T' : ''}${recTube} (atau tabung lain) di lab 3D.`
              : 'Arahkan kursor & klik langsung tabung reaksi di lab 3D untuk meneteskan.',
            tool.bulbColor,
          )
        }
        return
      }

      const info = INTERACTIVE_ROOM_PROPS[picked.propId]
      setActivePropInfo(info)
      if (picked.propId === 'stirring-rod') {
        playBubble()
        stirTimerRef.current = 1.6
        showReactionToast(
          'Mengaduk Larutan Induk!',
          'Batang pengaduk menghomogenkan 50 mL akuades + FeCl₃ + KSCN sampai warna oranye kemerahan stabil.',
          '#0284c7',
        )
      } else if (picked.propId === 'burner-lamp' && p.experiment === 'exp1') {
        playPop(1.12)
        p.onTestTube('panas')
        showReactionToast(
          'Pembakar Spiritus Aktif → Tabung Panas',
          'Pemanasan menggeser kesetimbangan ke KIRI (warna memudar menjadi oranye).',
          '#ea580c',
        )
      } else if (picked.propId === 'ice-bath' && p.experiment === 'exp1') {
        playPop(1.12)
        p.onTestTube('dingin')
        showReactionToast(
          'Penangas Es Aktif → Tabung Dingin',
          'Pendinginan menggeser kesetimbangan ke KANAN (warna merah darah makin pekat!).',
          '#0284c7',
        )
      } else if (p.experiment === 'exp1' && info.triggersExp1Tube) {
        p.onTestTube(info.triggersExp1Tube)
      } else if (p.experiment === 'exp2' && info.triggersExp2Tube) {
        p.onTestTube(info.triggersExp2Tube)
      } else {
        playPop(1.1)
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    renderer.domElement.addEventListener('contextmenu', onContextMenu)

    // ================= 10. RESIZE OBSERVER =================
    const handleResize = () => {
      const w = container.clientWidth
      const h = container.clientHeight
      if (w <= 0 || h <= 0) return
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
    handleResize()
    const resizeObs = new ResizeObserver(handleResize)
    resizeObs.observe(container)

    if (!isSoftwareGl) {
      renderer.compile(scene, camera)
    }

    // ================= 11. ANIMATION LOOP (SOFTWARE-WEBGL SAFE, ZERO GC!) =================
    let disposed = false
    let frameId = 0
    let lastTimeMs = performance.now()
    const startTimeMs = lastTimeMs

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync)
          return
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS)
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5)
        } else {
          if (sync) gl.deleteSync(sync)
          frameId = window.setTimeout(cb, 80)
        }
      }
      frameId = window.setTimeout(poll, 5)
    }

    function tick() {
      if (disposed) return
      const nowMs = performance.now()
      const dt = Math.min((nowMs - lastTimeMs) / 1000, 0.08)
      lastTimeMs = nowMs
      const elapsed = (nowMs - startTimeMs) / 1000

      // 1. Smooth damped camera preset transitions
      if (camTransitionRef.current.active) {
        _targetCamPos.copy(camTransitionRef.current.pos)
        _targetLookAt.copy(camTransitionRef.current.target)
        const lambda = 6.5
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, dt)
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, dt)
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, dt)
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, lambda, dt)
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, lambda, dt)
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, lambda, dt)
        if (
          camera.position.distanceTo(_targetCamPos) < 0.015 &&
          controls.target.distanceTo(_targetLookAt) < 0.015
        ) {
          camTransitionRef.current.active = false
        }
      }

      // Clamp camera inside the 360° room walls
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -4.45, 4.45)
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, 0.98, 3.72)
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -3.75, 3.95)
      controls.update()

      // 2. Smooth color, fill height, aim-ring glow & surface splash ripple on all visible tubes
      const hoveredTubeId = hoveredTubeIdRef.current
      const activeHeld = heldReagentRef.current

      for (const h of allHandles) {
        if (!h.group.visible) continue
        h.currentColor.lerp(h.targetColor, 1 - Math.exp(-7 * dt))
        h.liquidMat.color.copy(h.currentColor)

        h.currentFill = THREE.MathUtils.damp(h.currentFill, h.targetFill, 6.5, dt)
        const cylH = 0.4 * h.currentFill
        h.liquidMesh.scale.y = cylH
        h.liquidMesh.position.y = 0.045 + cylH / 2
        h.meniscusMesh.position.y = 0.045 + cylH + 0.002

        // Aim ring glows brightly when hovering over a tube with an active pipette!
        const isAimed = Boolean(activeHeld && hoveredTubeId === h.id)
        h.aimRing.visible = isAimed
        if (isAimed) {
          const pulse = 1 + Math.sin(elapsed * 9) * 0.08
          h.aimRing.scale.setScalar(pulse)
        }

        // Animated ripple expansion on droplet impact
        if (h.rippleTimer > 0) {
          h.rippleTimer += dt
          const pRip = h.rippleTimer / 0.95
          if (pRip >= 1) {
            h.rippleTimer = 0
            h.rippleMat.opacity = 0
          } else {
            h.rippleMesh.position.y = 0.045 + cylH + 0.004
            const rScale = 0.6 + pRip * 2.1
            h.rippleMesh.scale.setScalar(rScale)
            h.rippleMat.opacity = (1 - pRip) * 0.85
          }
        }
      }

      // 3. Flickering Bunsen / Spirit Lamp flame & Glass Stirring Rod circular animation
      if (burnerGroup.visible) {
        const flicker = 1 + Math.sin(elapsed * 16) * 0.07 + Math.cos(elapsed * 23) * 0.05
        flameGroup.scale.set(1, flicker, 1)
        const baseLight = nightModeRef.current ? 8.4 : 1.1
        flamePointLight.intensity = baseLight * (0.94 + Math.sin(elapsed * 14) * 0.06)
      }
      if (stirTimerRef.current > 0) {
        stirTimerRef.current = Math.max(0, stirTimerRef.current - dt)
        stirRodPivot.rotation.y += dt * 9.5
      }

      // 4. Interactive 3D Hand-Held Pipette Tracking & Squeeze-Drip Animation!
      const pAnim = pipetteAnimRef.current
      if (pAnim.squeezing) {
        pAnim.t += dt
        const t = pAnim.t
        pipetteGroup.visible = true
        pipInnerLiqMat.color.copy(pAnim.dropColor)
        dropMat.color.copy(pAnim.dropColor)
        pipBulbMat.color.copy(pAnim.bulbColor)

        // Smooth glide directly over target tube mouth
        pipetteGroup.position.x = THREE.MathUtils.damp(pipetteGroup.position.x, pAnim.targetPos.x, 12, dt)
        pipetteGroup.position.y = THREE.MathUtils.damp(pipetteGroup.position.y, pAnim.targetPos.y - 0.04, 12, dt)
        pipetteGroup.position.z = THREE.MathUtils.damp(pipetteGroup.position.z, pAnim.targetPos.z, 12, dt)
        pipetteGroup.rotation.z = THREE.MathUtils.damp(pipetteGroup.rotation.z, 0.06, 10, dt)

        // Physical bulb squeeze pulse on each of the 3 drops
        const squeezePulse = Math.max(0, Math.sin(t * Math.PI * 3.1))
        pipBulb.scale.set(1 - squeezePulse * 0.24, 1.38 + squeezePulse * 0.12, 1 - squeezePulse * 0.24)
        tipBead.visible = false

        // 3 sequential droplets falling down into the tube
        for (let di = 0; di < 3; di++) {
          const dropLocalT = t - di * 0.24
          const dm = dropMeshes[di]
          if (dropLocalT > 0 && dropLocalT < 0.42) {
            const frac = dropLocalT / 0.42
            dm.visible = true
            // Parabolic gravity fall!
            dm.position.set(0, 0.01 - frac * frac * 0.32, 0)
          } else {
            dm.visible = false
          }
        }

        if (t > 1.15) {
          pAnim.squeezing = false
          pipBulb.scale.set(1, 1.38, 1)
          tipBead.visible = true
          dropMeshes.forEach((dm) => {
            dm.visible = false
          })
          if (pAnim.autoHideAfterDrop && !heldReagentRef.current) {
            pipetteGroup.visible = false
          }
        }
      } else if (activeHeld) {
        // Holding a reagent pipette: live 3D hover tracking right over whichever tube the cursor points to!
        const tool = REAGENT_DROPPER_TOOLS[activeHeld]
        pipetteGroup.visible = true
        tipBead.visible = true
        pipInnerLiqMat.color.set(tool.liquidColor)
        pipBulbMat.color.set(tool.bulbColor)
        pipBulb.scale.set(1, 1.38, 1)
        dropMeshes.forEach((dm) => {
          dm.visible = false
        })

        const p = propsRef.current
        const map = p.experiment === 'exp1' ? exp1Handles : exp2Handles
        const recTubeId = p.experiment === 'exp1' ? tool.exp1TargetTube : tool.exp2TargetTube
        const focusHandle =
          (hoveredTubeId && map[hoveredTubeId]) ||
          (recTubeId && map[recTubeId]) ||
          map[p.selectedTubeId] ||
          Object.values(map)[0]

        if (focusHandle) {
          const hoverBob = Math.sin(elapsed * 4.2) * 0.014
          _pipetteGoal.set(
            focusHandle.worldAnchor.x,
            focusHandle.worldAnchor.y + (hoveredTubeId ? -0.04 : 0.0) + hoverBob,
            focusHandle.worldAnchor.z,
          )
          pipetteGroup.position.x = THREE.MathUtils.damp(pipetteGroup.position.x, _pipetteGoal.x, 11, dt)
          pipetteGroup.position.y = THREE.MathUtils.damp(pipetteGroup.position.y, _pipetteGoal.y, 11, dt)
          pipetteGroup.position.z = THREE.MathUtils.damp(pipetteGroup.position.z, _pipetteGoal.z, 11, dt)
          pipetteGroup.rotation.z = THREE.MathUtils.damp(
            pipetteGroup.rotation.z,
            hoveredTubeId ? 0.05 : 0.14,
            8,
            dt,
          )
        }
      } else {
        pipetteGroup.visible = false
      }

      renderer.render(scene, camera)

      if (isSoftwareGl) {
        afterDraw(tick)
      } else {
        frameId = requestAnimationFrame(tick)
      }
    }

    tick()

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      window.clearTimeout(frameId)
      resizeObs.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      renderer.domElement.removeEventListener('contextmenu', onContextMenu)
      controls.dispose()
      envTarget.dispose()
      disposables.forEach((d) => d.dispose())
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose()
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose())
          else obj.material?.dispose()
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [])

  if (webglError) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
        Browser ini belum mendukung WebGL 3D. Kamu tetap dapat menjalankan simulasi dari kontrol
        percobaan di bawah.
      </div>
    )
  }

  const benchBottleList: ReagentBottleId[] =
    props.experiment === 'exp1'
      ? ['reagent-fecl3', 'reagent-kscn', 'reagent-agno3', 'reagent-na2hpo4', 'reagent-nh3']
      : ['reagent-fecl3', 'reagent-kscn', 'reagent-na2hpo4', 'reagent-h2o']

  const activeTool = heldReagent ? REAGENT_DROPPER_TOOLS[heldReagent] : null

  return (
    <section
      ref={sectionRef}
      aria-label="Ruang Laboratorium 3D 360 Derajat KimyLab"
      className={
        isFullscreen
          ? 'fixed inset-0 z-[120] h-screen w-screen overflow-hidden rounded-none border-0 bg-slate-950 shadow-none'
          : 'relative h-[490px] overflow-hidden rounded-3xl border border-indigo-200/90 bg-slate-900 shadow-lg transition-all duration-300 sm:h-[560px]'
      }
    >
      {/* Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 size-full" />

      {/* Top-Left Minimal Spec & Interactive Pipette Status Badge */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex max-w-[70%] flex-wrap items-center gap-2">
        <div className="rounded-2xl border border-indigo-200/90 bg-white/95 px-3 py-1.5 text-xs font-extrabold text-slate-800 shadow-sm">
          <span className="inline-flex items-center gap-1.5">
            <Compass size={14} className="text-indigo-600" />
            Lab 3D 360° KimyLab
          </span>
          <span className="ml-2 hidden font-normal text-slate-500 md:inline">
            Klik botol reagen → teteskan langsung ke tabung, atau klik tabung 1x!
          </span>
        </div>

        {activeTool && (
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-2xl border border-cyan-300 bg-indigo-950/95 px-3 py-1.5 text-xs font-extrabold text-white shadow-md">
            <Pipette size={14} className="text-cyan-300" />
            <span>
              Pipet Aktif: <span className="text-cyan-300">{activeTool.formula}</span> · Klik tabung
              untuk meneteskan!
            </span>
            <button
              type="button"
              onClick={() => {
                playPop(0.88)
                setHeldReagent(null)
              }}
              className="rounded-lg bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/25"
            >
              Lepas
            </button>
          </div>
        )}

        {hoveredInfo && (
          <div className="rounded-xl bg-slate-900/95 px-2.5 py-1 text-[11px] font-bold text-cyan-200 shadow-sm">
            {activeTool && hoveredInfo.kind === 'tube'
              ? `Teteskan ${activeTool.formula} ke ${hoveredInfo.label}`
              : hoveredInfo.label}
          </div>
        )}
      </div>

      {/* Top-Right Compact Controls: Day/Night Lamp + True Fullscreen */}
      <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playPop(nightMode ? 1.15 : 0.85)
            setNightMode((n) => !n)
          }}
          className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-extrabold shadow-sm transition active:scale-95 ${
            nightMode
              ? 'border-amber-400/70 bg-slate-900/95 text-amber-300 hover:bg-slate-800'
              : 'border-indigo-200 bg-white/95 text-slate-800 hover:border-sky-400'
          }`}
        >
          {nightMode ? <Sun size={14} /> : <Moon size={14} />}
          {nightMode ? 'Nyalakan Lampu' : 'Matikan Lampu'}
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh 3D'}
          className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-extrabold shadow-sm transition active:scale-95 ${
            isFullscreen
              ? 'border-rose-300 bg-rose-600 text-white hover:bg-rose-700'
              : 'border-indigo-200 bg-white/95 text-indigo-900 hover:border-indigo-400'
          }`}
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          <span>{isFullscreen ? 'Keluar Full' : 'Layar Penuh'}</span>
        </button>
      </div>

      {/* Live 3D Dripping Reaction Feedback Banner (above dock, never blocks center tubes) */}
      {reactionToast && !activePropInfo && (
        <div className="pointer-events-none absolute right-4 bottom-28 left-4 z-20 mx-auto max-w-lg sm:bottom-32">
          <div className="pointer-events-auto flex items-start gap-2.5 rounded-2xl border border-indigo-200 bg-white/97 px-3.5 py-2.5 text-xs shadow-xl">
            <span
              className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-lg text-white"
              style={{ backgroundColor: reactionToast.color }}
            >
              <Droplets size={13} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-black text-slate-900">{reactionToast.title}</p>
              <p className="mt-0.5 text-[11px] font-medium text-slate-600">{reactionToast.detail}</p>
            </div>
            <button
              type="button"
              onClick={() => setReactionToast(null)}
              aria-label="Tutup notifikasi"
              className="rounded-lg p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Clickable 3D Equipment / Poster Inspector Banner */}
      {activePropInfo && (
        <div className="absolute right-4 bottom-28 left-4 z-20 mx-auto max-w-xl rounded-2xl border border-indigo-300 bg-white/97 p-3.5 text-xs shadow-xl sm:bottom-32">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-[10px] font-extrabold text-indigo-800 uppercase">
                {activePropInfo.category}
              </span>
              <h4 className="mt-1 text-sm font-black text-slate-900">{activePropInfo.name}</h4>
            </div>
            <button
              type="button"
              onClick={() => {
                playPop(0.9)
                setActivePropInfo(null)
              }}
              aria-label="Tutup info alat"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={15} />
            </button>
          </div>
          <p className="mt-1 text-slate-600">{activePropInfo.description}</p>
          <p className="mt-1.5 rounded-xl bg-indigo-50/80 px-2.5 py-1.5 font-semibold text-indigo-950">
            {activePropInfo.chemistryNote}
          </p>
          {(activePropInfo.id === 'poster-safety' || activePropInfo.id === 'apd-rack') &&
            props.onOpenSafetyTab && (
              <button
                type="button"
                onClick={() => {
                  playPop(1.08)
                  props.onOpenSafetyTab?.()
                }}
                className="mt-2 rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-extrabold text-white hover:bg-indigo-700"
              >
                Buka Checklist APD &amp; K3 →
              </button>
            )}
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-col items-center">
        <button
          type="button"
          onClick={() => {
            playPop(1.0)
            setDockCollapsed((c) => !c)
          }}
          className="pointer-events-auto mb-1 inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-white/95 px-3 py-1 text-[11px] font-extrabold text-slate-700 shadow-sm transition hover:border-indigo-400 hover:text-indigo-700"
        >
          {dockCollapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {dockCollapsed ? 'Tampilkan Kontrol 3D' : 'Sembunyikan Kontrol (Mode Zen)'}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-[940px] rounded-2xl border border-indigo-200/90 bg-white/96 p-2.5 shadow-xl">
            {/* Row 1: 360° Camera Presets + Uji Semua + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200/80 pb-2">
              <div className="flex flex-wrap items-center gap-1">
                {LAB_CAMERA_PRESETS.map((preset) => {
                  const active = cameraPreset === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.hint}
                      onClick={() => jumpToCamera(preset.id)}
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-extrabold transition ${
                        active
                          ? 'bg-indigo-950 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-900'
                      }`}
                    >
                      {preset.id === 'topdown' && <Eye size={12} />}
                      {preset.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playPop(1.08)
                    setDropByDropMode((m) => !m)
                  }}
                  title="Mode Tetes 1-per-1 menghitung jumlah tetesan sesuai modul (0/3 atau 0/5)"
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95 ${
                    dropByDropMode
                      ? 'border-cyan-400 bg-cyan-50 text-cyan-900 ring-1 ring-cyan-300'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Droplets size={12} />
                  {dropByDropMode
                    ? `Tetes 1-per-1 (${dropProgress[`${props.experiment}:${props.selectedTubeId}`] ?? (props.testedMap[props.selectedTubeId] ? requiredDropsForTube(props.experiment, props.selectedTubeId) : 0)}/${requiredDropsForTube(props.experiment, props.selectedTubeId)})`
                    : 'Mode 1-Klik'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSuccess()
                    setHeldReagent(null)
                    resetFreeformRef.current?.()
                    props.onTestAll()
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-2.5 py-1 text-[11px] font-extrabold text-white transition hover:brightness-110 active:scale-95"
                >
                  <Sparkles size={12} /> Uji Semua
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop(0.85)
                    setHeldReagent(null)
                    setDropProgress({})
                    setActivePropInfo(null)
                    setReactionToast(null)
                    resetFreeformRef.current?.()
                    props.onResetAll()
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw size={12} /> Reset
                </button>
              </div>
            </div>

            {/* Row 2: Direct 3D Pipette Picker (Pick up & Drip directly on any 3D tube!) */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wide text-indigo-700 uppercase">
                <Pipette size={12} /> Ambil Pipet (Tetes di 3D):
              </span>

              {benchBottleList.map((bottleId) => {
                const tool = REAGENT_DROPPER_TOOLS[bottleId]
                const isHeld = heldReagent === bottleId
                return (
                  <button
                    key={bottleId}
                    type="button"
                    onClick={() => {
                      setActivePropInfo(null)
                      if (isHeld) {
                        setHeldReagent(null)
                        playPop(0.88)
                      } else {
                        setHeldReagent(bottleId)
                        playPop(1.18)
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-extrabold transition active:scale-95 ${
                      isHeld
                        ? 'border-cyan-400 bg-indigo-950 text-white ring-2 ring-cyan-300/70'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60'
                    }`}
                  >
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: tool.bulbColor }}
                    />
                    {tool.shortLabel}
                  </button>
                )
              })}

              {props.experiment === 'exp1' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playPop(1.1)
                      setHeldReagent(null)
                      props.onTestTube('panas')
                      jumpToCamera('burner')
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-extrabold text-orange-800 hover:bg-orange-100"
                  >
                    <Flame size={12} /> Panaskan
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPop(1.1)
                      setHeldReagent(null)
                      props.onTestTube('dingin')
                      jumpToCamera('burner')
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-extrabold text-sky-800 hover:bg-sky-100"
                  >
                    <Snowflake size={12} /> Es Batu
                  </button>
                </>
              )}

              {heldReagent && (
                <button
                  type="button"
                  onClick={() => {
                    playPop(0.88)
                    setHeldReagent(null)
                  }}
                  className="ml-auto inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-extrabold text-rose-700 hover:bg-rose-100"
                >
                  <Hand size={12} /> Taruh Pipet
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
