export const reagents = {
  water: { name: 'Air', formula: 'H₂O', color: 0xdbf4ff, category: 'Air' },
  acid: { name: 'Asam klorida', formula: 'HCl', color: 0xe6f5ff, category: 'Asam' },
  base: { name: 'Natrium hidroksida', formula: 'NaOH', color: 0xe4f3ff, category: 'Basa' },
  salt: { name: 'Natrium klorida', formula: 'NaCl', color: 0xffffff, category: 'Garam' },
  copper: { name: 'Tembaga', formula: 'Cu', color: 0xc27950, category: 'Unsur netral' },
  indicator: { name: 'Fenolftalein', formula: 'PP', color: 0xff9ed5, category: 'Indikator' },
} as const

export type Reagent = keyof typeof reagents
export type Liquid = 'water' | 'acid' | 'base' | 'indicator'
export type Vessel = 'flask' | 'beaker' | 'tube'
export const capacity: Record<Vessel, number> = { flask: 350, beaker: 350, tube: 45 }
export type Contents = Record<Reagent, number> & { dissolved: number }
export const empty: Contents = {
  water: 0,
  acid: 0,
  base: 0,
  salt: 0,
  copper: 0,
  indicator: 0,
  dissolved: 0,
}

export function volume(c: Contents) {
  return c.water + c.acid + c.base + c.indicator
}

export function dissolvedTarget(c: Contents, heat: number) {
  // Illustrative NaCl saturation curve, not a laboratory prediction.
  return Math.min(c.salt, volume(c) * (0.356 + heat * 0.00035))
}

export function readings(c: Contents) {
  const ml = volume(c)
  const neutralized = Math.min(c.acid, c.base)
  // Ideal strong acid/base demonstration: both stock solutions are 0.1 mol/L at 25 °C.
  const excess = ml ? (0.1 * (c.acid - c.base)) / ml : 0
  const hydrogen = (excess >= 0 ? 1 : -1) * Math.hypot(excess, 2e-7)
  const ph = !ml
    ? null
    : excess >= 0
      ? -Math.log10((excess + hydrogen) / 2)
      : 14 + Math.log10((-excess - hydrogen) / 2)
  return {
    ph,
    neutralized,
    color: c.indicator && ph !== null && ph >= 8.2 ? 0xe85eab : 0xbddeeb,
  }
}

export function step(
  c: Contents,
  options: {
    dt: number
    flow: number
    reagent: Liquid
    vessel: Vessel
    heat: number
    speed: number
    stirring: boolean
  },
): Contents {
  const { dt, flow, reagent, vessel, heat, speed, stirring } = options
  const incoming = Math.min(flow * 18 * dt, Math.max(0, capacity[vessel] - volume(c)))
  const next = incoming > 0 ? { ...c, [reagent]: c[reagent] + incoming } : c
  const target = dissolvedTarget(next, heat)
  const dissolved = Math.min(
    target,
    c.dissolved + dt * speed * (0.7 + heat / 60) * (stirring ? 3 : 1),
  )
  return dissolved === c.dissolved ? next : { ...next, dissolved }
}
