export interface FounderLiquidPalette {
  /** Specular / internal caustic bright tint */
  highlight: string
  /** Luminous translucent liquid body */
  bright: string
  /** Core saturated liquid hue */
  mid: string
  /** Subsurface / shaded meniscus edge */
  deep: string
  /** Deep shadow / drop shadow tint */
  shadow: string
  /** Volumetric vapor & mist tint */
  vapor: string
  /** Denser mid-tone smoke tint so fog reads crisply on light and dark themes */
  smokeMid: string
}

export const FOUNDER_LIQUID_PALETTES: Record<string, FounderLiquidPalette> = {
  CEO: {
    highlight: '#e6f9ff',
    bright: '#38bdf8',
    mid: '#0284c7',
    deep: '#075985',
    shadow: '#082f49',
    vapor: '#bae6fd',
    smokeMid: '#0ea5e9',
  },
  CFO: {
    highlight: '#ffe8f5',
    bright: '#f472b6',
    mid: '#db2777',
    deep: '#9d174d',
    shadow: '#500724',
    vapor: '#fbcfe8',
    smokeMid: '#ec4899',
  },
  CMO: {
    highlight: '#e2fce9',
    bright: '#34d399',
    mid: '#059669',
    deep: '#065f46',
    shadow: '#022c22',
    vapor: '#a7f3d0',
    smokeMid: '#10b981',
  },
  CTO: {
    highlight: '#f5ebff',
    bright: '#c084fc',
    mid: '#7e22ce',
    deep: '#581c87',
    shadow: '#2e1065',
    vapor: '#e9d5ff',
    smokeMid: '#9333ea',
  },
}

export interface RoleTextBounds {
  /** Left edge in canvas CSS pixels */
  left: number
  /** Width in canvas CSS pixels */
  width: number
  /** Baseline Y near bottom of the CEO/CFO/CMO/CTO letters in canvas CSS pixels */
  baselineY: number
  /** Height of the role text in canvas CSS pixels */
  height: number
}

export type FounderRole = 'CEO' | 'CFO' | 'CMO' | 'CTO'

export interface BurstOrigin {
  /** Role identifier so letter melting and particle budgets track fairly per founder */
  role: FounderRole
  /** X position of flask mouth in canvas CSS pixels */
  x: number
  /** Y position of flask mouth in canvas CSS pixels */
  y: number
  /** Horizontal tilt direction of the Erlenmeyer neck: +1 right, -1 left */
  facingX: 1 | -1
  /** Visual scale multiplier derived from portrait size (1.0 on desktop) */
  scale: number
  /** Liquid color palette matching the founder's flask */
  palette: FounderLiquidPalette
  /** Optional bounding box of the CEO/CFO/CMO/CTO heading for viscous melting drips */
  roleBounds?: RoleTextBounds
  /** Optional intensity boost (1.0 normal click, 1.15 all-flask blast) */
  intensity?: number
  /** Optional reduced-motion flag */
  reducedMotion?: boolean
}

export interface TrailNode {
  x: number
  y: number
  z: number
  r: number
}

export interface FlashEffect {
  x: number
  y: number
  facingX: 1 | -1
  scale: number
  age: number
  maxAge: number
  palette: FounderLiquidPalette
}

export interface ShockwaveRing {
  x: number
  y: number
  tiltRad: number
  age: number
  maxAge: number
  maxRadius: number
  delay: number
  palette: FounderLiquidPalette
}

export interface VaporPlume {
  role: FounderRole
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  radius: number
  maxRadius: number
  age: number
  maxAge: number
  rotation: number
  vRot: number
  drag: number
  buoyancy: number
  alpha: number
  lobeSeed: number
  layer: 'fogBank' | 'billow' | 'wisp'
  palette: FounderLiquidPalette
}

/** Lingering post-explosion smoke chimney streaming out of the hot Erlenmeyer mouth */
export interface SmokeEmitter {
  role: FounderRole
  x: number
  y: number
  facingX: 1 | -1
  scale: number
  age: number
  maxAge: number
  cooldown: number
  palette: FounderLiquidPalette
}

export interface LiquidRibbon {
  role: FounderRole
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  baseRadius: number
  age: number
  maxAge: number
  gravity: number
  drag: number
  curlPhase: number
  curlFreq: number
  curlAmp: number
  pinchPhase: number
  trail: TrailNode[]
  maxTrail: number
  shedCooldown: number
  palette: FounderLiquidPalette
}

export interface LiquidDroplet {
  role: FounderRole
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  radius: number
  age: number
  maxAge: number
  gravity: number
  drag: number
  wobblePhase: number
  wobbleSpeed: number
  asymmetry: number
  kind: 'drop' | 'mist' | 'bubble'
  palette: FounderLiquidPalette
}

/** Viscous 3D molten drip hanging & snapping off the bottom of CEO / CFO / CMO / CTO letters */
export interface LetterMeltDrip {
  role: FounderRole
  anchorX: number
  anchorY: number
  baseWidth: number
  maxLength: number
  currentLength: number
  delay: number
  growDuration: number
  retractDuration: number
  age: number
  hasDetached: boolean
  wobblePhase: number
  scale: number
  palette: FounderLiquidPalette
}

/** Tracks animated melt strength & baseline bounds per founder title (0..1) */
export interface RoleMeltState {
  role: 'CEO' | 'CFO' | 'CMO' | 'CTO'
  age: number
  duration: number
  intensity: number
  bounds?: RoleTextBounds
  palette: FounderLiquidPalette
}

export interface ExplosionSimState {
  flashes: FlashEffect[]
  shockwaves: ShockwaveRing[]
  vapors: VaporPlume[]
  smokeEmitters: SmokeEmitter[]
  ribbons: LiquidRibbon[]
  droplets: LiquidDroplet[]
  meltDrips: LetterMeltDrip[]
  roleMelts: Record<string, RoleMeltState>
}

// Per-founder budgets guarantee CEO, CFO, CMO, and CTO all get identical, full-size explosions
// simultaneously without later bursts ever evicting earlier founders' smoke or droplets.
const MAX_RIBBONS_PER_ROLE = 13
const MAX_DROPLETS_PER_ROLE = 175
const MAX_VAPORS_PER_ROLE = 38
const MAX_MELT_DRIPS_PER_ROLE = 22
const MAX_SMOKE_EMITTERS_PER_ROLE = 2

function countByRole<T extends { role: FounderRole }>(items: T[], role: FounderRole): number {
  let count = 0
  for (let i = 0; i < items.length; i++) {
    if (items[i].role === role) count++
  }
  return count
}

function trimPerRole<T extends { role: FounderRole }>(
  items: T[],
  role: FounderRole,
  maxPerRole: number,
): void {
  let excess = countByRole(items, role) - maxPerRole
  if (excess <= 0) return
  for (let i = 0; i < items.length && excess > 0; ) {
    if (items[i].role === role) {
      items.splice(i, 1)
      excess--
    } else {
      i++
    }
  }
}

const smokeSpriteCache = new Map<string, HTMLCanvasElement>()

function getSmokeSprite(palette: FounderLiquidPalette, isDark: boolean): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const key = `${palette.mid}:${isDark ? 'd' : 'l'}`
  const existing = smokeSpriteCache.get(key)
  if (existing) return existing

  const size = 128
  const half = size / 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const c = canvas.getContext('2d')
  if (!c) return null

  // Sculpted 6-lobe volumetric 3D cloud sprite pre-rendered once per color & theme
  const lobes = [
    { ox: 0, oy: 0, r: half * 0.84, w: 1.0 },
    { ox: -half * 0.28, oy: -half * 0.14, r: half * 0.6, w: 0.85 },
    { ox: half * 0.28, oy: -half * 0.08, r: half * 0.56, w: 0.78 },
    { ox: -half * 0.12, oy: half * 0.22, r: half * 0.58, w: 0.74 },
    { ox: half * 0.18, oy: half * 0.2, r: half * 0.52, w: 0.68 },
    { ox: 0, oy: -half * 0.26, r: half * 0.5, w: 0.82 },
  ]

  for (let i = 0; i < lobes.length; i++) {
    const l = lobes[i]
    const gx = half + l.ox
    const gy = half + l.oy
    const grad = c.createRadialGradient(gx - l.r * 0.25, gy - l.r * 0.26, l.r * 0.06, gx, gy, l.r)

    if (isDark) {
      grad.addColorStop(0, hexToRgba(palette.highlight, 0.44 * l.w))
      grad.addColorStop(0.32, hexToRgba(palette.vapor, 0.36 * l.w))
      grad.addColorStop(0.68, hexToRgba(palette.smokeMid, 0.22 * l.w))
      grad.addColorStop(1, hexToRgba(palette.deep, 0))
    } else {
      grad.addColorStop(0, hexToRgba('#ffffff', 0.54 * l.w))
      grad.addColorStop(0.28, hexToRgba(palette.vapor, 0.58 * l.w))
      grad.addColorStop(0.6, hexToRgba(palette.smokeMid, 0.34 * l.w))
      grad.addColorStop(0.85, hexToRgba(palette.mid, 0.14 * l.w))
      grad.addColorStop(1, hexToRgba(palette.deep, 0))
    }

    c.fillStyle = grad
    c.beginPath()
    c.arc(gx, gy, l.r, 0, Math.PI * 2)
    c.fill()
  }

  // Volumetric shadowed cloud belly at bottom-right for believable 3D billowing mass
  const under = c.createRadialGradient(
    half + half * 0.2,
    half + half * 0.24,
    half * 0.06,
    half + half * 0.1,
    half + half * 0.16,
    half * 0.68,
  )
  under.addColorStop(0, hexToRgba(palette.deep, isDark ? 0.24 : 0.2))
  under.addColorStop(1, hexToRgba(palette.deep, 0))
  c.fillStyle = under
  c.beginPath()
  c.arc(half, half, half * 0.88, 0, Math.PI * 2)
  c.fill()

  smokeSpriteCache.set(key, canvas)
  return canvas
}

export function createExplosionSim(): ExplosionSimState {
  return {
    flashes: [],
    shockwaves: [],
    vapors: [],
    smokeEmitters: [],
    ribbons: [],
    droplets: [],
    meltDrips: [],
    roleMelts: {},
  }
}

export function getActiveParticleCount(sim: ExplosionSimState): number {
  return (
    sim.flashes.length +
    sim.shockwaves.length +
    sim.vapors.length +
    sim.smokeEmitters.length +
    sim.ribbons.length +
    sim.droplets.length +
    sim.meltDrips.length +
    Object.keys(sim.roleMelts).length
  )
}

/** Smooth envelope (0..1) for how strongly a founder's CEO/CFO/CMO/CTO title is currently melting */
export function computeMeltEnvelope(age: number, duration: number): number {
  if (age <= 0 || age >= duration) return 0
  const t = age / duration
  // Fast blast-heat liquefaction onset (0..0.18), gooey molten hold (0.18..0.68), smooth solidification (0.68..1.0)
  if (t < 0.18) {
    const p = t / 0.18
    return p * p * (3 - 2 * p)
  }
  if (t < 0.68) {
    const p = (t - 0.18) / 0.5
    return 1 - p * 0.14
  }
  const p = (t - 0.68) / 0.32
  return 0.86 * Math.pow(1 - p, 2.1)
}

/** 3D perspective multiplier for z in [-0.7, +0.95] */
export function perspectiveScale(z: number): number {
  const clamped = Math.max(-0.7, Math.min(0.95, z))
  return 1 / (1 - clamped * 0.44)
}

function randBetween(min: number, max: number, rng: () => number): number {
  return min + (max - min) * rng()
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`
}

/**
 * Spawns a dramatic wide-spreading 3D liquid explosion, abundant billowing chemical
 * smoke & fog clouds, lingering flask chimney steam, and viscous melting letter drips
 * on the founder's CEO / CFO / CMO / CTO headline.
 */
export function spawnFlaskExplosion(
  sim: ExplosionSimState,
  origin: BurstOrigin,
  rng: () => number = Math.random,
): void {
  const { role, x, y, facingX, palette, roleBounds, reducedMotion = false } = origin
  const scale = Math.max(0.58, Math.min(1.35, origin.scale))
  const intensity = origin.intensity ?? 1
  const spreadMul = scale * intensity

  const nozzleAngle = -Math.PI / 2 + facingX * 0.34

  // 1. Bright chemical ignition flash right at the glass flask rim
  sim.flashes.push({
    x,
    y,
    facingX,
    scale: spreadMul,
    age: 0,
    maxAge: reducedMotion ? 0.32 : 0.28,
    palette,
  })

  // 2. Perspective-foreshortened air-blast shockwaves
  sim.shockwaves.push(
    {
      x,
      y,
      tiltRad: facingX * 0.3,
      age: 0,
      maxAge: reducedMotion ? 0.55 : 0.42,
      maxRadius: 175 * spreadMul,
      delay: 0,
      palette,
    },
    {
      x,
      y,
      tiltRad: facingX * 0.3,
      age: 0,
      maxAge: reducedMotion ? 0.72 : 0.6,
      maxRadius: 295 * spreadMul,
      delay: 0.055,
      palette,
    },
  )

  // Trigger smooth letter-melt state for this founder's CEO/CFO/CMO/CTO title
  sim.roleMelts[role] = {
    role,
    age: 0,
    duration: reducedMotion ? 1.8 : 3.4,
    intensity: 0,
    bounds: roleBounds,
    palette,
  }

  // Spawn viscous 3D molten drips clinging & falling from the CEO/CFO/CMO/CTO letters!
  if (roleBounds && roleBounds.width > 20) {
    // Remove stale fully-retracted drips for same role before spawning fresh melt drips
    const dripCount = reducedMotion ? 8 : 19
    for (let i = 0; i < dripCount; i++) {
      // Distribute across the 3 letters (avoiding tiny inter-letter kerning gaps gently while keeping full coverage)
      const u = (i + 0.5) / dripCount
      const jitter = randBetween(-0.025, 0.025, rng)
      const normX = Math.max(0.05, Math.min(0.95, u + jitter))
      const anchorX = roleBounds.left + normX * roleBounds.width
      const anchorY = roleBounds.baselineY - randBetween(1, 5, rng) * scale
      const isLongDrip = i % 3 === 0 || i % 5 === 0
      const baseWidth = (isLongDrip ? randBetween(6.8, 11.4, rng) : randBetween(4.2, 7.6, rng)) * scale
      const maxLength =
        (isLongDrip ? randBetween(42, 92, rng) : randBetween(16, 46, rng)) * spreadMul

      sim.meltDrips.push({
        role,
        anchorX,
        anchorY,
        baseWidth,
        maxLength,
        currentLength: 0,
        delay: randBetween(0.08, 0.46, rng),
        growDuration: isLongDrip ? randBetween(0.75, 1.35, rng) : randBetween(0.52, 0.95, rng),
        retractDuration: randBetween(0.9, 1.45, rng),
        age: 0,
        hasDetached: false,
        wobblePhase: randBetween(0, Math.PI * 2, rng),
        scale,
        palette,
      })

      // Subtle hot chemical steam wisp rising off the melting letters!
      if (!reducedMotion && i % 3 === 0) {
        sim.vapors.push({
          role,
          x: anchorX,
          y: anchorY - randBetween(8, 22, rng) * scale,
          z: randBetween(-0.1, 0.35, rng),
          vx: randBetween(-38, 38, rng) * scale,
          vy: randBetween(-75, -30, rng) * scale,
          vz: randBetween(-0.08, 0.16, rng),
          radius: randBetween(16, 28, rng) * scale,
          maxRadius: randBetween(56, 98, rng) * spreadMul,
          age: 0,
          maxAge: randBetween(1.2, 2.0, rng),
          rotation: randBetween(0, Math.PI * 2, rng),
          vRot: randBetween(-0.7, 0.7, rng),
          drag: randBetween(1.6, 2.4, rng),
          buoyancy: randBetween(-46, -24, rng) * scale,
          alpha: randBetween(0.24, 0.38, rng),
          lobeSeed: rng() * 6.28,
          layer: 'wisp',
          palette,
        })
      }
    }
  }

  if (reducedMotion) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2
      const spd = randBetween(70, 175, rng) * spreadMul
      sim.vapors.push({
        role,
        x: x + Math.cos(a) * 12,
        y: y + Math.sin(a) * 12,
        z: randBetween(-0.2, 0.35, rng),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        vz: randBetween(-0.1, 0.2, rng),
        radius: randBetween(34, 58, rng) * scale,
        maxRadius: randBetween(110, 185, rng) * scale,
        age: 0,
        maxAge: randBetween(1.1, 1.6, rng),
        rotation: randBetween(0, Math.PI * 2, rng),
        vRot: 0,
        drag: 2.6,
        buoyancy: -24,
        alpha: 0.45,
        lobeSeed: rng() * 6.28,
        layer: 'billow',
        palette,
      })
    }
    trimPerRole(sim.vapors, role, MAX_VAPORS_PER_ROLE)
    trimPerRole(sim.meltDrips, role, MAX_MELT_DRIPS_PER_ROLE)
    return
  }

  // 3A. Wide-Spreading Atmospheric Fog Banks (mirror-symmetric around -PI/2 + nozzle tilt bias)
  const fogBankCount = 10
  for (let i = 0; i < fogBankCount; i++) {
    const angle = randBetween(-Math.PI * 1.18, Math.PI * 0.18, rng)
    const speed = randBetween(260, 680, rng) * spreadMul
    const z = randBetween(-0.48, 0.3, rng)
    sim.vapors.push({
      role,
      x: x + randBetween(-16, 16, rng) * scale,
      y: y + randBetween(-12, 12, rng) * scale,
      z,
      vx: Math.cos(angle) * speed + facingX * randBetween(20, 110, rng) * scale,
      vy: Math.sin(angle) * speed * 0.72 - randBetween(20, 75, rng) * scale,
      vz: randBetween(-0.12, 0.22, rng),
      radius: randBetween(28, 48, rng) * scale,
      maxRadius: randBetween(115, 175, rng) * spreadMul,
      age: 0,
      maxAge: randBetween(1.75, 2.75, rng),
      rotation: randBetween(0, Math.PI * 2, rng),
      vRot: randBetween(-0.75, 0.75, rng),
      drag: randBetween(1.65, 2.35, rng),
      buoyancy: randBetween(-38, -12, rng) * scale,
      alpha: randBetween(0.42, 0.58, rng),
      lobeSeed: rng() * 6.28,
      layer: 'fogBank',
      palette,
    })
  }

  // 3B. Sculpted 3D-Lit Volumetric Chemical Smoke Billows erupting from the Erlenmeyer mouth
  const billowCount = 14
  for (let i = 0; i < billowCount; i++) {
    const isCoreJet = i < 6
    const angle = isCoreJet
      ? nozzleAngle + randBetween(-0.78, 0.78, rng)
      : randBetween(-Math.PI * 1.14, Math.PI * 0.14, rng)
    const speed = isCoreJet
      ? randBetween(165, 440, rng) * spreadMul
      : randBetween(240, 620, rng) * spreadMul
    const z = randBetween(-0.35, 0.45, rng)
    sim.vapors.push({
      role,
      x: x + randBetween(-10, 10, rng) * scale,
      y: y + randBetween(-10, 10, rng) * scale,
      z,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - randBetween(35, 95, rng) * scale,
      vz: randBetween(-0.14, 0.3, rng),
      radius: randBetween(18, 34, rng) * scale,
      maxRadius: randBetween(78, 134, rng) * spreadMul,
      age: 0,
      maxAge: randBetween(1.35, 2.25, rng),
      rotation: randBetween(0, Math.PI * 2, rng),
      vRot: randBetween(-1.25, 1.25, rng),
      drag: randBetween(1.85, 2.85, rng),
      buoyancy: randBetween(-66, -28, rng) * scale,
      alpha: isCoreJet ? randBetween(0.56, 0.72, rng) : randBetween(0.4, 0.56, rng),
      lobeSeed: rng() * 6.28,
      layer: 'billow',
      palette,
    })
  }

  // 3C. Lingering post-explosion smoke emitter (flask continues steaming chemical fog for ~1.2s!)
  sim.smokeEmitters.push({
    role,
    x,
    y,
    facingX,
    scale: spreadMul,
    age: 0,
    maxAge: 1.2,
    cooldown: 0.12,
    palette,
  })

  // 4. Organic curving translucent fluid ligaments (Rayleigh-Plateau pinched splash whips)
  const ribbonCount = 11
  for (let i = 0; i < ribbonCount; i++) {
    const fanProgress = i / (ribbonCount - 1)
    const baseFan = -Math.PI * 0.98 + fanProgress * Math.PI * 0.96
    const angle =
      i % 3 === 0
        ? nozzleAngle + randBetween(-0.55, 0.55, rng)
        : baseFan + facingX * 0.12 + randBetween(-0.22, 0.22, rng)
    const speed = randBetween(360, 760, rng) * spreadMul
    const z = randBetween(-0.35, 0.62, rng)
    const baseRadius = randBetween(2.8, 5.4, rng) * scale

    sim.ribbons.push({
      role,
      x: x + Math.cos(angle) * 5 * scale,
      y: y + Math.sin(angle) * 5 * scale,
      z,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - randBetween(50, 140, rng) * scale,
      vz: randBetween(-0.22, 0.62, rng),
      baseRadius,
      age: 0,
      maxAge: randBetween(0.48, 0.86, rng),
      gravity: randBetween(820, 1220, rng) * scale,
      drag: randBetween(0.95, 1.65, rng),
      curlPhase: randBetween(0, Math.PI * 2, rng),
      curlFreq: randBetween(10, 18, rng),
      curlAmp: randBetween(280, 580, rng) * scale * (rng() > 0.5 ? 1 : -1),
      pinchPhase: randBetween(0, Math.PI * 2, rng),
      trail: [{ x, y, z, r: baseRadius }],
      maxTrail: 8,
      shedCooldown: randBetween(0.03, 0.08, rng),
      palette,
    })
  }

  // 5. Photorealistic 3D refractive liquid splash droplets (varied organic sizes, wide scatter)
  const dropCount = 64
  for (let i = 0; i < dropCount; i++) {
    const isForegroundHero = i < 14
    const angle = isForegroundHero
      ? randBetween(-Math.PI * 0.96, -Math.PI * 0.04, rng)
      : randBetween(-Math.PI * 1.2, Math.PI * 0.2, rng)
    const speed = isForegroundHero
      ? randBetween(340, 780, rng) * spreadMul
      : randBetween(220, 920, rng) * spreadMul
    const z = isForegroundHero ? randBetween(0.28, 0.8, rng) : randBetween(-0.55, 0.55, rng)

    sim.droplets.push({
      role,
      x: x + randBetween(-10, 10, rng) * scale,
      y: y + randBetween(-8, 8, rng) * scale,
      z,
      vx: Math.cos(angle) * speed + facingX * randBetween(15, 110, rng) * scale,
      vy: Math.sin(angle) * speed - randBetween(40, 155, rng) * scale,
      vz: isForegroundHero ? randBetween(0.32, 0.82, rng) : randBetween(-0.35, 0.55, rng),
      radius: isForegroundHero
        ? randBetween(4.6, 8.8, rng) * scale
        : randBetween(2.2, 6.2, rng) * scale,
      age: 0,
      maxAge: randBetween(0.88, 1.72, rng),
      gravity: randBetween(680, 1080, rng) * scale,
      drag: randBetween(0.45, 1.15, rng),
      wobblePhase: randBetween(0, Math.PI * 2, rng),
      wobbleSpeed: randBetween(8, 17, rng),
      asymmetry: randBetween(-0.24, 0.24, rng),
      kind: 'drop',
      palette,
    })
  }

  // 6. High-density glistening micro-spray mist fanning across the entire showcase
  const mistCount = 72
  for (let i = 0; i < mistCount; i++) {
    const angle = randBetween(-Math.PI * 1.22, Math.PI * 0.22, rng)
    const speed = randBetween(240, 1040, rng) * spreadMul
    sim.droplets.push({
      role,
      x: x + randBetween(-12, 12, rng) * scale,
      y: y + randBetween(-10, 10, rng) * scale,
      z: randBetween(-0.45, 0.68, rng),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45 * scale,
      vz: randBetween(-0.22, 0.48, rng),
      radius: randBetween(1.1, 2.7, rng) * scale,
      age: 0,
      maxAge: randBetween(0.65, 1.48, rng),
      gravity: randBetween(340, 680, rng) * scale,
      drag: randBetween(1.25, 2.45, rng),
      wobblePhase: randBetween(0, Math.PI * 2, rng),
      wobbleSpeed: randBetween(6, 12, rng),
      asymmetry: 0,
      kind: 'mist',
      palette,
    })
  }

  // 7. Translucent refractive 3D reaction foam bubbles
  const bubbleCount = 16
  for (let i = 0; i < bubbleCount; i++) {
    const angle = nozzleAngle + randBetween(-1.35, 1.35, rng)
    const speed = randBetween(130, 420, rng) * spreadMul
    sim.droplets.push({
      role,
      x: x + randBetween(-10, 10, rng) * scale,
      y: y + randBetween(-10, 10, rng) * scale,
      z: randBetween(-0.2, 0.65, rng),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 55 * scale,
      vz: randBetween(-0.1, 0.35, rng),
      radius: randBetween(3.6, 8.6, rng) * scale,
      age: 0,
      maxAge: randBetween(1.05, 1.85, rng),
      gravity: randBetween(-55, -18, rng) * scale,
      drag: randBetween(1.8, 2.8, rng),
      wobblePhase: randBetween(0, Math.PI * 2, rng),
      wobbleSpeed: randBetween(4.5, 8.5, rng),
      asymmetry: 0,
      kind: 'bubble',
      palette,
    })
  }

  trimPerRole(sim.vapors, role, MAX_VAPORS_PER_ROLE)
  trimPerRole(sim.ribbons, role, MAX_RIBBONS_PER_ROLE)
  trimPerRole(sim.droplets, role, MAX_DROPLETS_PER_ROLE)
  trimPerRole(sim.meltDrips, role, MAX_MELT_DRIPS_PER_ROLE)
  trimPerRole(sim.smokeEmitters, role, MAX_SMOKE_EMITTERS_PER_ROLE)
}

/**
 * Advances all fluid, droplet, ribbon, volumetric smoke, lingering chimney steam,
 * and melting-letter drip physics by dt seconds.
 */
export function stepExplosionSim(
  sim: ExplosionSimState,
  dt: number,
  rng: () => number = Math.random,
): void {
  const safeDt = Math.min(0.05, Math.max(0.001, dt))

  for (let i = sim.flashes.length - 1; i >= 0; i--) {
    const f = sim.flashes[i]
    f.age += safeDt
    if (f.age >= f.maxAge) sim.flashes.splice(i, 1)
  }

  for (let i = sim.shockwaves.length - 1; i >= 0; i--) {
    const s = sim.shockwaves[i]
    s.age += safeDt
    if (s.age >= s.maxAge + s.delay) sim.shockwaves.splice(i, 1)
  }

  // Update per-role CEO/CFO/CMO/CTO melt envelopes
  for (const roleKey of Object.keys(sim.roleMelts)) {
    const melt = sim.roleMelts[roleKey]
    melt.age += safeDt
    if (melt.age >= melt.duration) {
      delete sim.roleMelts[roleKey]
    } else {
      melt.intensity = computeMeltEnvelope(melt.age, melt.duration)
    }
  }

  // Post-explosion lingering smoke plumes billowing continuously out of the flask mouth
  for (let i = sim.smokeEmitters.length - 1; i >= 0; i--) {
    const em = sim.smokeEmitters[i]
    em.age += safeDt
    if (em.age >= em.maxAge) {
      sim.smokeEmitters.splice(i, 1)
      continue
    }
    em.cooldown -= safeDt
    if (em.cooldown <= 0 && countByRole(sim.vapors, em.role) < MAX_VAPORS_PER_ROLE) {
      const lifeLeft = 1 - em.age / em.maxAge
      em.cooldown = randBetween(0.14, 0.22, rng)
      const nozzleAngle = -Math.PI / 2 + em.facingX * 0.34 + randBetween(-0.65, 0.65, rng)
      const spd = randBetween(85, 220, rng) * em.scale * (0.45 + lifeLeft * 0.65)
      sim.vapors.push({
        role: em.role,
        x: em.x + randBetween(-8, 8, rng) * em.scale,
        y: em.y + randBetween(-6, 6, rng) * em.scale,
        z: randBetween(-0.22, 0.32, rng),
        vx: Math.cos(nozzleAngle) * spd,
        vy: Math.sin(nozzleAngle) * spd - 30 * em.scale,
        vz: randBetween(-0.08, 0.16, rng),
        radius: randBetween(14, 24, rng) * em.scale,
        maxRadius: randBetween(68, 118, rng) * em.scale,
        age: 0,
        maxAge: randBetween(1.0, 1.65, rng),
        rotation: randBetween(0, Math.PI * 2, rng),
        vRot: randBetween(-0.9, 0.9, rng),
        drag: randBetween(1.5, 2.2, rng),
        buoyancy: randBetween(-62, -32, rng) * em.scale,
        alpha: randBetween(0.36, 0.52, rng) * (0.35 + lifeLeft * 0.65),
        lobeSeed: rng() * 6.28,
        layer: 'wisp',
        palette: em.palette,
      })
    }
  }

  // Volumetric smoke, fog banks, and rising steam wisps
  for (let i = sim.vapors.length - 1; i >= 0; i--) {
    const v = sim.vapors[i]
    v.age += safeDt
    if (v.age >= v.maxAge) {
      sim.vapors.splice(i, 1)
      continue
    }
    const damp = Math.exp(-v.drag * safeDt)
    v.vx *= damp
    v.vy = v.vy * damp + v.buoyancy * safeDt
    v.vz *= damp
    // Gentle atmospheric horizontal swirl as the fog spreads wide
    const swirlX = Math.sin(v.age * 2.1 + v.lobeSeed) * (v.layer === 'fogBank' ? 28 : 14)
    v.x += (v.vx + swirlX) * safeDt
    v.y += v.vy * safeDt
    v.z = Math.max(-0.65, Math.min(0.88, v.z + v.vz * safeDt))
    v.rotation += v.vRot * safeDt
  }

  // Viscous melting drips hanging off CEO/CFO/CMO/CTO letters & snapping into falling drops
  for (let i = sim.meltDrips.length - 1; i >= 0; i--) {
    const md = sim.meltDrips[i]
    md.age += safeDt
    const activeAge = md.age - md.delay
    if (activeAge <= 0) continue

    const totalActive = md.growDuration + md.retractDuration
    if (activeAge >= totalActive) {
      sim.meltDrips.splice(i, 1)
      continue
    }

    if (activeAge <= md.growDuration) {
      const p = activeAge / md.growDuration
      // Viscous ease-in-out droop (starts slow like thick paint/molten glass, accelerates under gravity!)
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      md.currentLength = md.maxLength * ease

      // Snap off a falling glossy 3D molten droplet at peak stretch!
      if (
        !md.hasDetached &&
        p >= 0.86 &&
        md.maxLength >= 26 * md.scale &&
        countByRole(sim.droplets, md.role) < MAX_DROPLETS_PER_ROLE
      ) {
        md.hasDetached = true
        sim.droplets.push({
          role: md.role,
          x: md.anchorX,
          y: md.anchorY + md.currentLength,
          z: 0.25,
          vx: randBetween(-14, 14, rng) * md.scale,
          vy: randBetween(45, 110, rng) * md.scale,
          vz: randBetween(-0.05, 0.12, rng),
          radius: Math.max(3.2, md.baseWidth * 0.52),
          age: 0,
          maxAge: randBetween(0.72, 1.18, rng),
          gravity: randBetween(720, 960, rng) * md.scale,
          drag: 0.35,
          wobblePhase: randBetween(0, Math.PI * 2, rng),
          wobbleSpeed: 11,
          asymmetry: randBetween(-0.15, 0.15, rng),
          kind: 'drop',
          palette: md.palette,
        })
      }
    } else {
      // Smoothly retract the clinging liquid remnant back up as the letters re-solidify
      const p = (activeAge - md.growDuration) / md.retractDuration
      const baseRemain = md.hasDetached ? md.maxLength * 0.52 : md.maxLength
      md.currentLength = baseRemain * Math.pow(1 - p, 1.75)
    }
  }

  // Organic curving fluid ligaments with turbulent perpendicular curl + droplet breakup
  for (let i = sim.ribbons.length - 1; i >= 0; i--) {
    const r = sim.ribbons[i]
    r.age += safeDt
    if (r.age >= r.maxAge) {
      if (countByRole(sim.droplets, r.role) < MAX_DROPLETS_PER_ROLE) {
        for (let k = 0; k < 2; k++) {
          sim.droplets.push({
            role: r.role,
            x: r.x + randBetween(-4, 4, rng),
            y: r.y + randBetween(-4, 4, rng),
            z: r.z,
            vx: r.vx * randBetween(0.75, 1.08, rng) + randBetween(-45, 45, rng),
            vy: r.vy * randBetween(0.75, 1.05, rng) + randBetween(-35, 35, rng),
            vz: r.vz * 0.85,
            radius: Math.max(2.0, r.baseRadius * randBetween(0.6, 1.05, rng)),
            age: 0,
            maxAge: randBetween(0.45, 0.82, rng),
            gravity: r.gravity,
            drag: r.drag,
            wobblePhase: randBetween(0, Math.PI * 2, rng),
            wobbleSpeed: randBetween(9, 15, rng),
            asymmetry: randBetween(-0.2, 0.2, rng),
            kind: 'drop',
            palette: r.palette,
          })
        }
      }
      sim.ribbons.splice(i, 1)
      continue
    }

    const speed = Math.hypot(r.vx, r.vy) || 1
    const perpX = -r.vy / speed
    const perpY = r.vx / speed
    const curlForce = Math.sin(r.age * r.curlFreq + r.curlPhase) * r.curlAmp * (1 - r.age / r.maxAge)

    const damp = Math.exp(-r.drag * safeDt)
    r.vx = r.vx * damp + perpX * curlForce * safeDt
    r.vy = r.vy * damp + (r.gravity + perpY * curlForce) * safeDt
    r.vz *= damp
    r.x += r.vx * safeDt
    r.y += r.vy * safeDt
    r.z = Math.max(-0.6, Math.min(0.9, r.z + r.vz * safeDt))

    const lifeRatio = r.age / r.maxAge
    const currentRadius = r.baseRadius * (1 - lifeRatio * 0.58)
    r.trail.push({ x: r.x, y: r.y, z: r.z, r: currentRadius })
    if (r.trail.length > r.maxTrail) {
      r.trail.shift()
    }

    r.shedCooldown -= safeDt
    if (
      r.shedCooldown <= 0 &&
      lifeRatio > 0.1 &&
      lifeRatio < 0.85 &&
      countByRole(sim.droplets, r.role) < MAX_DROPLETS_PER_ROLE
    ) {
      r.shedCooldown = randBetween(0.055, 0.115, rng)
      sim.droplets.push({
        role: r.role,
        x: r.x + randBetween(-5, 5, rng),
        y: r.y + randBetween(-5, 5, rng),
        z: r.z,
        vx: r.vx * randBetween(0.62, 0.96, rng) + randBetween(-75, 75, rng),
        vy: r.vy * randBetween(0.68, 1.0, rng) + randBetween(-55, 55, rng),
        vz: r.vz * 0.8 + randBetween(-0.18, 0.28, rng),
        radius: Math.max(1.8, currentRadius * randBetween(0.5, 0.92, rng)),
        age: 0,
        maxAge: randBetween(0.52, 0.98, rng),
        gravity: r.gravity * 0.98,
        drag: r.drag * 1.08,
        wobblePhase: randBetween(0, Math.PI * 2, rng),
        wobbleSpeed: randBetween(9, 15, rng),
        asymmetry: randBetween(-0.22, 0.22, rng),
        kind: 'drop',
        palette: r.palette,
      })
    }
  }

  for (let i = sim.droplets.length - 1; i >= 0; i--) {
    const d = sim.droplets[i]
    d.age += safeDt
    if (d.age >= d.maxAge) {
      sim.droplets.splice(i, 1)
      continue
    }
    const damp = Math.exp(-d.drag * safeDt)
    d.vx *= damp
    d.vy = d.vy * damp + d.gravity * safeDt
    d.vz *= damp
    if (d.kind === 'bubble') {
      d.x += (d.vx + Math.sin(d.age * d.wobbleSpeed + d.wobblePhase) * 26) * safeDt
    } else {
      d.x += d.vx * safeDt
    }
    d.y += d.vy * safeDt
    d.z = Math.max(-0.65, Math.min(0.92, d.z + d.vz * safeDt))
  }
}

/* ============================================================================
 * 3D PHOTOREALISTIC FLUID, VOLUMETRIC FOG & MELTING LETTER CANVAS RENDERER
 * ========================================================================== */

function drawVaporPlume(ctx: CanvasRenderingContext2D, v: VaporPlume, isDark: boolean) {
  const t = v.age / v.maxAge
  const easeOut = 1 - Math.pow(1 - t, 2.2)
  const persp = perspectiveScale(v.z)
  const radius = (v.radius + (v.maxRadius - v.radius) * easeOut) * persp

  const fadeIn = Math.min(1, t / 0.1)
  const fadeOut = Math.pow(Math.max(0, 1 - t), 1.45)
  const alpha = Math.min(1, v.alpha * fadeIn * fadeOut * (isDark ? 1.08 : 1.0))
  if (alpha <= 0.012 || radius <= 2) return

  const sprite = getSmokeSprite(v.palette, isDark)
  if (!sprite) return

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(v.x, v.y)
  ctx.rotate(v.rotation)
  if (v.layer === 'fogBank') {
    ctx.scale(1.42, 0.84)
  } else if (v.layer === 'wisp') {
    ctx.scale(0.92, 1.18)
  }
  ctx.drawImage(sprite, -radius, -radius, radius * 2, radius * 2)
  ctx.restore()
}

function drawRoleMeltLip(
  ctx: CanvasRenderingContext2D,
  bounds: RoleTextBounds,
  palette: FounderLiquidPalette,
  intensity: number,
  age: number,
  isDark: boolean,
) {
  const alpha = Math.min(1, intensity * 1.15)
  if (alpha <= 0.02 || bounds.width <= 12) return

  // Draw 3 glossy undulating molten meniscus pools aligned with the 3 letters (C, E/F/M/T, O)
  const segments = 3
  const segW = bounds.width / segments
  const yBase = bounds.baselineY + intensity * 4.5

  ctx.save()
  for (let s = 0; s < segments; s++) {
    const x0 = bounds.left + s * segW + segW * 0.08
    const x1 = bounds.left + (s + 1) * segW - segW * 0.08
    const w = x1 - x0
    const sag = (7 + Math.sin(age * 4.2 + s * 2.1) * 2.5) * intensity

    const grad = ctx.createLinearGradient(x0, yBase - 8, x0, yBase + sag + 6)
    if (isDark) {
      grad.addColorStop(0, hexToRgba(palette.bright, alpha * 0.85))
      grad.addColorStop(0.55, hexToRgba(palette.mid, alpha * 0.94))
      grad.addColorStop(1, hexToRgba(palette.deep, alpha * 0.9))
    } else {
      grad.addColorStop(0, hexToRgba(palette.deep, alpha * 0.88))
      grad.addColorStop(0.55, hexToRgba(palette.mid, alpha * 0.92))
      grad.addColorStop(1, hexToRgba(palette.bright, alpha * 0.86))
    }

    ctx.beginPath()
    ctx.moveTo(x0, yBase - 4)
    ctx.quadraticCurveTo(x0 + w * 0.25, yBase + sag * 0.95, x0 + w * 0.5, yBase + sag * 0.6)
    ctx.quadraticCurveTo(x0 + w * 0.78, yBase + sag * 1.12, x1, yBase - 4)
    ctx.quadraticCurveTo(x0 + w * 0.5, yBase - 8, x0, yBase - 4)
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()

    // Crisp glossy liquid rim glint across the molten lip
    ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.58).toFixed(3)})`
    ctx.lineWidth = 1.4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x0 + w * 0.14, yBase + sag * 0.15)
    ctx.quadraticCurveTo(x0 + w * 0.5, yBase + sag * 0.45, x0 + w * 0.84, yBase + sag * 0.2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawLetterMeltDrip(ctx: CanvasRenderingContext2D, md: LetterMeltDrip, isDark: boolean) {
  const activeAge = md.age - md.delay
  if (activeAge <= 0 || md.currentLength <= 1.2) return

  const totalActive = md.growDuration + md.retractDuration
  const retractProgress =
    activeAge > md.growDuration ? (activeAge - md.growDuration) / md.retractDuration : 0
  const alpha = retractProgress > 0.65 ? Math.max(0, 1 - (retractProgress - 0.65) / 0.35) : 1
  if (alpha <= 0.02 || activeAge >= totalActive) return

  const L = md.currentLength
  const W = md.baseWidth
  const sway = Math.sin(md.age * 4.5 + md.wobblePhase) * Math.min(2.2, L * 0.04)
  const tipX = md.anchorX + sway
  const tipY = md.anchorY + L

  // Viscous neck narrows dramatically right before snapping off, while leading bead swells!
  const pinchRatio = md.hasDetached ? 0.28 : Math.max(0.24, 0.56 - (L / Math.max(1, md.maxLength)) * 0.28)
  const neckW = W * pinchRatio
  const bulbR = md.hasDetached ? Math.max(1.8, W * 0.34) : Math.max(2.6, W * (0.48 + Math.min(0.22, L / 140)))

  ctx.save()

  // 1. Soft 3D drop shadow behind the hanging molten strand
  ctx.save()
  ctx.translate(1.8, 3.0)
  ctx.beginPath()
  ctx.moveTo(md.anchorX - W * 0.78, md.anchorY)
  ctx.bezierCurveTo(
    md.anchorX - W * 0.45,
    md.anchorY + L * 0.28,
    tipX - neckW * 0.65,
    tipY - bulbR * 1.45,
    tipX - bulbR * 0.92,
    tipY - bulbR * 0.2,
  )
  ctx.arc(tipX, tipY, bulbR * 0.95, Math.PI, 0, true)
  ctx.bezierCurveTo(
    tipX + neckW * 0.65,
    tipY - bulbR * 1.45,
    md.anchorX + W * 0.45,
    md.anchorY + L * 0.28,
    md.anchorX + W * 0.78,
    md.anchorY,
  )
  ctx.closePath()
  ctx.fillStyle = hexToRgba(md.palette.shadow, alpha * (isDark ? 0.35 : 0.18))
  ctx.fill()
  ctx.restore()

  // 2. Main glossy viscous molten drip silhouette blending seamlessly from letter tone -> liquid tip
  const grad = ctx.createLinearGradient(md.anchorX, md.anchorY, tipX, tipY + bulbR)
  if (isDark) {
    grad.addColorStop(0, hexToRgba(md.palette.bright, alpha * 0.98))
    grad.addColorStop(0.5, hexToRgba(md.palette.mid, alpha * 0.95))
    grad.addColorStop(1, hexToRgba(md.palette.deep, alpha * 0.96))
  } else {
    grad.addColorStop(0, hexToRgba(md.palette.deep, alpha * 0.96))
    grad.addColorStop(0.55, hexToRgba(md.palette.mid, alpha * 0.94))
    grad.addColorStop(1, hexToRgba(md.palette.bright, alpha * 0.92))
  }

  ctx.beginPath()
  ctx.moveTo(md.anchorX - W * 0.82, md.anchorY)
  ctx.bezierCurveTo(
    md.anchorX - W * 0.42,
    md.anchorY + L * 0.28,
    tipX - neckW * 0.62,
    tipY - bulbR * 1.45,
    tipX - bulbR,
    tipY - bulbR * 0.18,
  )
  ctx.arc(tipX, tipY, bulbR, Math.PI, 0, true)
  ctx.bezierCurveTo(
    tipX + neckW * 0.62,
    tipY - bulbR * 1.45,
    md.anchorX + W * 0.42,
    md.anchorY + L * 0.28,
    md.anchorX + W * 0.82,
    md.anchorY,
  )
  ctx.closePath()
  ctx.fillStyle = grad
  ctx.fill()

  // 3. Refracted glowing internal caustic inside the hanging droplet bulb
  if (bulbR > 2.2) {
    const caustic = ctx.createRadialGradient(
      tipX + bulbR * 0.2,
      tipY + bulbR * 0.3,
      bulbR * 0.05,
      tipX,
      tipY,
      bulbR * 0.92,
    )
    caustic.addColorStop(0, hexToRgba(md.palette.highlight, alpha * 0.82))
    caustic.addColorStop(0.6, hexToRgba(md.palette.bright, alpha * 0.25))
    caustic.addColorStop(1, hexToRgba(md.palette.bright, 0))
    ctx.fillStyle = caustic
    ctx.beginPath()
    ctx.arc(tipX, tipY, bulbR, 0, Math.PI * 2)
    ctx.fill()
  }

  // 4. Wet glossy top-left specular highlight down the stretched liquid neck & bead
  ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.72).toFixed(3)})`
  ctx.lineWidth = Math.max(0.9, W * 0.15)
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(md.anchorX - W * 0.22, md.anchorY + 3)
  ctx.quadraticCurveTo(
    (md.anchorX + tipX) * 0.5 - neckW * 0.26,
    md.anchorY + L * 0.55,
    tipX - bulbR * 0.34,
    tipY - bulbR * 0.15,
  )
  ctx.stroke()

  // Crisp bright pinpoint glint on the swollen bead tip
  ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.94).toFixed(3)})`
  ctx.beginPath()
  ctx.ellipse(
    tipX - bulbR * 0.3,
    tipY - bulbR * 0.28,
    Math.max(0.9, bulbR * 0.32),
    Math.max(0.6, bulbR * 0.18),
    -Math.PI / 5,
    0,
    Math.PI * 2,
  )
  ctx.fill()

  ctx.restore()
}

function drawShockwave(ctx: CanvasRenderingContext2D, s: ShockwaveRing, isDark: boolean) {
  const localAge = s.age - s.delay
  if (localAge <= 0) return
  const t = localAge / s.maxAge
  if (t >= 1) return

  const ease = 1 - Math.pow(1 - t, 3.1)
  const rx = 14 + s.maxRadius * ease
  const ry = rx * 0.42
  const alpha = Math.pow(1 - t, 2.0) * (isDark ? 0.56 : 0.44)

  ctx.save()
  ctx.translate(s.x, s.y - ease * 18)
  ctx.rotate(s.tiltRad)

  ctx.strokeStyle = hexToRgba(s.palette.vapor, alpha * 0.58)
  ctx.lineWidth = Math.max(1, (1 - t) * 5.2)
  ctx.beginPath()
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = hexToRgba('#ffffff', alpha * 0.72)
  ctx.lineWidth = Math.max(0.7, (1 - t) * 1.8)
  ctx.beginPath()
  ctx.ellipse(0, -1, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2)
  ctx.stroke()

  ctx.restore()
}

function drawFlash(ctx: CanvasRenderingContext2D, f: FlashEffect) {
  const t = f.age / f.maxAge
  if (t >= 1) return
  const env = Math.sin(Math.min(1, t * 2.8) * Math.PI * 0.5) * Math.pow(1 - t, 2.0)
  const radius = (32 + t * 76) * f.scale

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const grad = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, radius)
  grad.addColorStop(0, `rgba(255, 255, 255, ${(env * 0.9).toFixed(3)})`)
  grad.addColorStop(0.28, hexToRgba(f.palette.highlight, env * 0.72))
  grad.addColorStop(0.62, hexToRgba(f.palette.bright, env * 0.36))
  grad.addColorStop(1, hexToRgba(f.palette.mid, 0))
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(f.x, f.y, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawLiquidRibbon(ctx: CanvasRenderingContext2D, r: LiquidRibbon, isDark: boolean) {
  if (r.trail.length < 3) return
  const t = r.age / r.maxAge
  const alpha = Math.min(1, (1 - t) * 1.35)
  if (alpha <= 0.02) return

  const nodes = r.trail
  const n = nodes.length

  const leftEdge: Array<{ x: number; y: number }> = []
  const rightEdge: Array<{ x: number; y: number }> = []

  for (let i = 0; i < n; i++) {
    const prev = nodes[Math.max(0, i - 1)]
    const next = nodes[Math.min(n - 1, i + 1)]
    let tx = next.x - prev.x
    let ty = next.y - prev.y
    const len = Math.hypot(tx, ty) || 1
    tx /= len
    ty /= len
    const nx = -ty
    const ny = tx

    const progress = i / (n - 1)
    const persp = perspectiveScale(nodes[i].z)
    const pinch = 0.62 + 0.48 * Math.sin(progress * Math.PI * 2.6 + r.pinchPhase + r.age * 14)
    const envelope = Math.pow(progress, 0.85) * (progress > 0.84 ? 1.24 : 0.9)
    const halfWidth = Math.max(0.6, nodes[i].r * persp * envelope * pinch)

    leftEdge.push({ x: nodes[i].x + nx * halfWidth, y: nodes[i].y + ny * halfWidth })
    rightEdge.push({ x: nodes[i].x - nx * halfWidth, y: nodes[i].y - ny * halfWidth })
  }

  const head = nodes[n - 1]
  const tail = nodes[0]
  const headPersp = perspectiveScale(head.z)
  const headR = head.r * headPersp * 1.05

  ctx.save()

  ctx.save()
  ctx.translate(2 * headPersp, 4 * headPersp)
  ctx.beginPath()
  ctx.moveTo(leftEdge[0].x, leftEdge[0].y)
  for (let i = 1; i < n; i++) ctx.lineTo(leftEdge[i].x, leftEdge[i].y)
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(rightEdge[i].x, rightEdge[i].y)
  ctx.closePath()
  ctx.fillStyle = hexToRgba(r.palette.shadow, alpha * (isDark ? 0.24 : 0.13))
  ctx.fill()
  ctx.restore()

  const bodyGrad = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y)
  bodyGrad.addColorStop(0, hexToRgba(r.palette.bright, alpha * 0.08))
  bodyGrad.addColorStop(0.32, hexToRgba(r.palette.bright, alpha * 0.56))
  bodyGrad.addColorStop(0.75, hexToRgba(r.palette.mid, alpha * 0.78))
  bodyGrad.addColorStop(1, hexToRgba(r.palette.deep, alpha * 0.86))

  ctx.beginPath()
  ctx.moveTo(leftEdge[0].x, leftEdge[0].y)
  for (let i = 1; i < n; i++) ctx.lineTo(leftEdge[i].x, leftEdge[i].y)
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(rightEdge[i].x, rightEdge[i].y)
  ctx.closePath()
  ctx.fillStyle = bodyGrad
  ctx.fill()

  ctx.strokeStyle = hexToRgba(r.palette.deep, alpha * 0.42)
  ctx.lineWidth = 0.8
  ctx.stroke()

  ctx.beginPath()
  const specStart = Math.max(1, Math.floor(n * 0.3))
  ctx.moveTo(nodes[specStart].x - headR * 0.18, nodes[specStart].y - headR * 0.22)
  for (let i = specStart + 1; i < n; i++) {
    ctx.lineTo(nodes[i].x - headR * 0.18, nodes[i].y - headR * 0.22)
  }
  ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.72).toFixed(3)})`
  ctx.lineWidth = Math.max(0.7, headR * 0.22)
  ctx.lineCap = 'round'
  ctx.stroke()

  if (headR > 1.1) {
    const tipGrad = ctx.createRadialGradient(
      head.x - headR * 0.3,
      head.y - headR * 0.32,
      headR * 0.08,
      head.x,
      head.y,
      headR * 1.15,
    )
    tipGrad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`)
    tipGrad.addColorStop(0.28, hexToRgba(r.palette.highlight, alpha * 0.78))
    tipGrad.addColorStop(0.62, hexToRgba(r.palette.mid, alpha * 0.86))
    tipGrad.addColorStop(1, hexToRgba(r.palette.deep, alpha * 0.88))
    ctx.fillStyle = tipGrad
    ctx.beginPath()
    ctx.arc(head.x, head.y, headR, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

function drawLiquidDroplet(ctx: CanvasRenderingContext2D, d: LiquidDroplet, isDark: boolean) {
  const t = d.age / d.maxAge
  const fadeOut = t > 0.68 ? Math.max(0, 1 - (t - 0.68) / 0.32) : 1
  const fadeIn = Math.min(1, t / 0.05)
  const alpha = fadeIn * fadeOut
  if (alpha <= 0.02) return

  const persp = perspectiveScale(d.z)
  const r = d.radius * persp
  if (r < 0.7) return

  if (d.kind === 'mist') {
    ctx.save()
    const grad = ctx.createRadialGradient(d.x - r * 0.3, d.y - r * 0.3, 0.1, d.x, d.y, r * 1.15)
    grad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`)
    grad.addColorStop(0.45, hexToRgba(d.palette.bright, alpha * 0.76))
    grad.addColorStop(1, hexToRgba(d.palette.mid, alpha * 0.14))
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    return
  }

  if (d.kind === 'bubble') {
    ctx.save()
    ctx.translate(d.x, d.y)

    const shell = ctx.createRadialGradient(-r * 0.28, -r * 0.28, r * 0.12, 0, 0, r)
    shell.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.12).toFixed(3)})`)
    shell.addColorStop(0.65, hexToRgba(d.palette.vapor, alpha * 0.12))
    shell.addColorStop(0.88, hexToRgba(d.palette.bright, alpha * 0.52))
    shell.addColorStop(1, hexToRgba(d.palette.mid, alpha * 0.76))
    ctx.fillStyle = shell
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = hexToRgba(d.palette.highlight, alpha * 0.74)
    ctx.lineWidth = Math.max(0.75, r * 0.11)
    ctx.stroke()

    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`
    ctx.beginPath()
    ctx.ellipse(-r * 0.34, -r * 0.34, r * 0.28, r * 0.14, -Math.PI / 4, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = hexToRgba(d.palette.highlight, alpha * 0.68)
    ctx.beginPath()
    ctx.arc(r * 0.34, r * 0.36, Math.max(0.7, r * 0.1), 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()
    return
  }

  const speed = Math.hypot(d.vx, d.vy)
  const angle = Math.atan2(d.vy, d.vx)
  const wobble = Math.sin(d.age * d.wobbleSpeed + d.wobblePhase) * 0.13
  const stretchX = 1 + Math.min(0.92, speed / 720) + wobble
  const stretchY = Math.max(0.65, 1 / Math.sqrt(stretchX))

  ctx.save()
  ctx.translate(d.x, d.y)

  ctx.save()
  ctx.translate(2.2 * persp, 3.6 * persp)
  ctx.rotate(angle)
  ctx.scale(stretchX, stretchY)
  ctx.fillStyle = hexToRgba(d.palette.shadow, alpha * (isDark ? 0.28 : 0.16))
  ctx.beginPath()
  ctx.arc(0, 0, r * 1.0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.rotate(angle)
  ctx.scale(stretchX, stretchY)

  const body = ctx.createRadialGradient(-r * 0.18, -r * 0.18, r * 0.08, 0, 0, r * 1.08)
  body.addColorStop(0, hexToRgba(d.palette.highlight, alpha * 0.52))
  body.addColorStop(0.38, hexToRgba(d.palette.bright, alpha * 0.72))
  body.addColorStop(0.76, hexToRgba(d.palette.mid, alpha * 0.88))
  body.addColorStop(1, hexToRgba(d.palette.deep, alpha * 0.92))

  ctx.fillStyle = body
  ctx.beginPath()
  if (speed > 240) {
    const skew = d.asymmetry * r
    ctx.moveTo(r * 1.04, 0)
    ctx.bezierCurveTo(r * 0.9, -r * 0.85 + skew, -r * 0.35, -r * 0.88, -r * 1.15, 0)
    ctx.bezierCurveTo(-r * 0.35, r * 0.88 + skew, r * 0.9, r * 0.85, r * 1.04, 0)
  } else {
    ctx.arc(0, 0, r, 0, Math.PI * 2)
  }
  ctx.closePath()
  ctx.fill()

  const caustic = ctx.createRadialGradient(
    r * 0.24,
    r * 0.32,
    r * 0.04,
    r * 0.22,
    r * 0.28,
    r * 0.58,
  )
  caustic.addColorStop(0, hexToRgba(d.palette.highlight, alpha * 0.86))
  caustic.addColorStop(0.55, hexToRgba(d.palette.bright, alpha * 0.34))
  caustic.addColorStop(1, hexToRgba(d.palette.bright, 0))
  ctx.fillStyle = caustic
  ctx.fill()

  ctx.restore()

  ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.94).toFixed(3)})`
  ctx.beginPath()
  ctx.ellipse(
    -r * 0.28,
    -r * 0.3,
    Math.max(0.85, r * 0.34),
    Math.max(0.55, r * 0.16),
    -Math.PI / 4,
    0,
    Math.PI * 2,
  )
  ctx.fill()

  if (r >= 3.8) {
    ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.78).toFixed(3)})`
    ctx.beginPath()
    ctx.arc(-r * 0.04, -r * 0.54, Math.max(0.65, r * 0.1), 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

type RenderSortable =
  | { kind: 'vapor'; z: number; item: VaporPlume }
  | { kind: 'ribbon'; z: number; item: LiquidRibbon }
  | { kind: 'droplet'; z: number; item: LiquidDroplet }

/**
 * Renders the full 3D depth-sorted chemical liquid explosion, dense billowing
 * volumetric fog clouds, and viscous melting letter drips onto the canvas.
 */
export function renderExplosionSim(
  ctx: CanvasRenderingContext2D,
  sim: ExplosionSimState,
  width: number,
  height: number,
  isDark: boolean,
): void {
  ctx.clearRect(0, 0, width, height)

  if (getActiveParticleCount(sim) === 0) return

  // 1. Background wide atmospheric fog banks first so everything emerges through rich mist
  for (let i = 0; i < sim.vapors.length; i++) {
    if (sim.vapors[i].layer === 'fogBank') {
      drawVaporPlume(ctx, sim.vapors[i], isDark)
    }
  }

  // 2. Elliptical pressure shockwaves
  for (let i = 0; i < sim.shockwaves.length; i++) {
    drawShockwave(ctx, sim.shockwaves[i], isDark)
  }

  // 3. Undulating molten liquid lip + viscous 3D drips hanging directly off CEO / CFO / CMO / CTO letters
  for (const roleKey of Object.keys(sim.roleMelts)) {
    const rm = sim.roleMelts[roleKey]
    if (rm && rm.bounds && rm.intensity > 0.02) {
      drawRoleMeltLip(ctx, rm.bounds, rm.palette, rm.intensity, rm.age, isDark)
    }
  }
  for (let i = 0; i < sim.meltDrips.length; i++) {
    drawLetterMeltDrip(ctx, sim.meltDrips[i], isDark)
  }

  // 4. Depth-sorted billowing chemical smoke clouds, fluid ligaments, and 3D glossy droplets
  const queue: RenderSortable[] = []
  for (let i = 0; i < sim.vapors.length; i++) {
    const v = sim.vapors[i]
    if (v.layer !== 'fogBank') {
      queue.push({ kind: 'vapor', z: v.z - 0.14, item: v })
    }
  }
  for (let i = 0; i < sim.ribbons.length; i++) {
    queue.push({ kind: 'ribbon', z: sim.ribbons[i].z, item: sim.ribbons[i] })
  }
  for (let i = 0; i < sim.droplets.length; i++) {
    queue.push({ kind: 'droplet', z: sim.droplets[i].z, item: sim.droplets[i] })
  }

  queue.sort((a, b) => a.z - b.z)

  for (let i = 0; i < queue.length; i++) {
    const entry = queue[i]
    if (entry.kind === 'vapor') {
      drawVaporPlume(ctx, entry.item, isDark)
    } else if (entry.kind === 'ribbon') {
      drawLiquidRibbon(ctx, entry.item, isDark)
    } else {
      drawLiquidDroplet(ctx, entry.item, isDark)
    }
  }

  // 5. Incandescent refractive nozzle flash on top
  for (let i = 0; i < sim.flashes.length; i++) {
    drawFlash(ctx, sim.flashes[i])
  }
}
