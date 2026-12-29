import test from 'node:test'
import assert from 'node:assert/strict'
import {
  FOUNDER_LIQUID_PALETTES,
  computeMeltEnvelope,
  createExplosionSim,
  getActiveParticleCount,
  perspectiveScale,
  spawnFlaskExplosion,
  stepExplosionSim,
} from './flask-explosion-engine'

function makeDeterministicRng(seed = 42) {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 0xffffffff
  }
}

test('starts completely idle with zero active particles and no melting titles', () => {
  const sim = createExplosionSim()
  assert.equal(getActiveParticleCount(sim), 0)
  assert.equal(sim.meltDrips.length, 0)
  assert.equal(Object.keys(sim.roleMelts).length, 0)
})

test('spawns abundant volumetric fog/smoke, chimney emitter, liquid splashes, and melting drips for all 4 founders', () => {
  for (const role of ['CEO', 'CFO', 'CMO', 'CTO'] as const) {
    const palette = FOUNDER_LIQUID_PALETTES[role]
    assert.ok(palette, `Palette should exist for ${role}`)

    const sim = createExplosionSim()
    spawnFlaskExplosion(
      sim,
      {
        role,
        x: 500,
        y: 350,
        facingX: role === 'CEO' || role === 'CFO' ? 1 : -1,
        scale: 1,
        palette,
        roleBounds: { left: 420, width: 150, baselineY: 165, height: 64 },
      },
      makeDeterministicRng(100),
    )

    assert.equal(sim.flashes.length, 1)
    assert.equal(sim.shockwaves.length, 2)
    assert.equal(sim.smokeEmitters.length, 1)
    assert.ok(sim.vapors.length >= 26, `Expected abundant smoke/fog (>=26), got ${sim.vapors.length}`)
    assert.ok(sim.ribbons.length >= 10)
    assert.ok(sim.droplets.length >= 100)
    assert.ok(sim.meltDrips.length >= 16, `Expected rich melting letter drips, got ${sim.meltDrips.length}`)
    assert.ok(sim.roleMelts[role], `Expected active melt state for ${role}`)
  }
})

test('smoke & liquid spread widely (>300px) and melting letter drips stretch & snap off into falling droplets', () => {
  const sim = createExplosionSim()
  const rng = makeDeterministicRng(7)
  spawnFlaskExplosion(
    sim,
    {
      role: 'CFO',
      x: 600,
      y: 360,
      facingX: 1,
      scale: 1,
      palette: FOUNDER_LIQUID_PALETTES.CFO,
      roleBounds: { left: 500, width: 160, baselineY: 170, height: 66 },
    },
    rng,
  )

  let sawDetachedMeltDrop = false
  let peakMeltIntensity = 0

  for (let frame = 0; frame < 95; frame++) {
    stepExplosionSim(sim, 1 / 60, rng)
    if (sim.roleMelts.CFO) {
      peakMeltIntensity = Math.max(peakMeltIntensity, sim.roleMelts.CFO.intensity)
    }
    if (sim.meltDrips.some((d) => d.hasDetached)) {
      sawDetachedMeltDrop = true
    }
  }

  assert.ok(peakMeltIntensity > 0.9, `Expected strong melt envelope peak (>0.9), got ${peakMeltIntensity}`)
  assert.ok(sawDetachedMeltDrop, 'Expected molten letter drips to stretch and snap off into falling droplets')

  let minX = Infinity
  let maxX = -Infinity
  for (const v of sim.vapors) {
    if (v.x < minX) minX = v.x
    if (v.x > maxX) maxX = v.x
  }
  assert.ok(maxX - minX > 300, `Expected wide fog dispersion (>300px), got ${Math.round(maxX - minX)}px`)
})

test('simulation and letter melting settle cleanly back to zero active entities', () => {
  const sim = createExplosionSim()
  const rng = makeDeterministicRng(99)
  spawnFlaskExplosion(
    sim,
    {
      role: 'CTO',
      x: 400,
      y: 300,
      facingX: -1,
      scale: 1,
      palette: FOUNDER_LIQUID_PALETTES.CTO,
      roleBounds: { left: 320, width: 150, baselineY: 160, height: 64 },
    },
    rng,
  )

  // Step 4.6 seconds at 60fps so lingering chimney smoke & melt retraction finish completely
  for (let frame = 0; frame < 280; frame++) {
    stepExplosionSim(sim, 1 / 60, rng)
  }

  assert.equal(getActiveParticleCount(sim), 0)
  assert.equal(Object.keys(sim.roleMelts).length, 0)
  assert.equal(sim.meltDrips.length, 0)
})

test('melt envelope and 3D perspective math behave smoothly', () => {
  assert.equal(computeMeltEnvelope(0, 3.4), 0)
  assert.ok(computeMeltEnvelope(0.7, 3.4) > 0.95)
  assert.equal(computeMeltEnvelope(3.4, 3.4), 0)
  assert.ok(perspectiveScale(0.7) > perspectiveScale(0))
  assert.ok(perspectiveScale(0) > perspectiveScale(-0.5))
})

test('Ledakkan Semua Labu preserves full, equal smoke & splash counts across CEO, CFO, CMO, and CTO', () => {
  const sim = createExplosionSim()
  const rng = makeDeterministicRng(2026)
  const roles = ['CEO', 'CFO', 'CMO', 'CTO'] as const

  roles.forEach((role, idx) => {
    spawnFlaskExplosion(
      sim,
      {
        role,
        x: 240 + idx * 280,
        y: 360,
        facingX: idx < 2 ? 1 : -1,
        scale: 1,
        intensity: 1.12,
        palette: FOUNDER_LIQUID_PALETTES[role],
        roleBounds: { left: 170 + idx * 280, width: 140, baselineY: 165, height: 64 },
      },
      rng,
    )
    // Simulate 85ms stagger between each founder burst
    for (let step = 0; step < 5; step++) {
      stepExplosionSim(sim, 0.017, rng)
    }
  })

  for (const role of roles) {
    const vapors = sim.vapors.filter((v) => v.role === role).length
    const droplets = sim.droplets.filter((d) => d.role === role).length
    const ribbons = sim.ribbons.filter((r) => r.role === role).length
    const drips = sim.meltDrips.filter((m) => m.role === role).length
    const emitters = sim.smokeEmitters.filter((e) => e.role === role).length

    assert.ok(vapors >= 28, `Expected ${role} to retain full smoke clouds (>=28), got ${vapors}`)
    assert.ok(droplets >= 140, `Expected ${role} to retain full splash droplets (>=140), got ${droplets}`)
    assert.ok(ribbons >= 10, `Expected ${role} to retain full liquid ribbons (>=10), got ${ribbons}`)
    assert.ok(drips >= 18, `Expected ${role} to retain full melting drips (>=18), got ${drips}`)
    assert.equal(emitters, 1, `Expected ${role} to retain lingering chimney emitter`)
  }
})

test('repeated rapid blasts on CTO never evict CEO particles', () => {
  const sim = createExplosionSim()
  const rng = makeDeterministicRng(314)
  spawnFlaskExplosion(
    sim,
    {
      role: 'CEO',
      x: 240,
      y: 360,
      facingX: 1,
      scale: 1,
      intensity: 1.12,
      palette: FOUNDER_LIQUID_PALETTES.CEO,
      roleBounds: { left: 170, width: 140, baselineY: 165, height: 64 },
    },
    rng,
  )
  const ceoVaporsBefore = sim.vapors.filter((v) => v.role === 'CEO').length
  const ceoDropsBefore = sim.droplets.filter((d) => d.role === 'CEO').length

  for (let n = 0; n < 3; n++) {
    spawnFlaskExplosion(
      sim,
      {
        role: 'CTO',
        x: 1080,
        y: 360,
        facingX: -1,
        scale: 1,
        intensity: 1.12,
        palette: FOUNDER_LIQUID_PALETTES.CTO,
        roleBounds: { left: 1010, width: 140, baselineY: 165, height: 64 },
      },
      rng,
    )
  }

  assert.equal(sim.vapors.filter((v) => v.role === 'CEO').length, ceoVaporsBefore)
  assert.equal(sim.droplets.filter((d) => d.role === 'CEO').length, ceoDropsBefore)
})

