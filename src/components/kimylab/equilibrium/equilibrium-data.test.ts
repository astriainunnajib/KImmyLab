import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  BONUS_GOGGLES_PPE,
  CHEMICAL_HAZARD_SYMBOLS,
  EQUILIBRIUM_QUIZ_QUESTIONS,
  EXPERIMENT_1_TUBES,
  EXPERIMENT_2_TUBES,
  LAB_EQUIPMENT_GUIDE,
  LAB_PPE_ITEMS,
  LE_CHATELIER_FACTORS,
  MODULE_CORRECTIONS,
  PROCEDURE_FLOWCHART_EXP1,
  PROCEDURE_FLOWCHART_EXP2,
  SAFETY_MINI_QUIZ,
  SHORT_ESSAY_QUESTIONS,
  TRUE_FALSE_QUESTIONS,
  evaluateEquilibriumQuiz,
  evaluateFullEquilibriumQuiz,
  evaluateSafetyMiniQuiz,
  simulateExperiment1Tube,
  simulateExperiment2Tube,
} from './equilibrium-data'
import {
  INTERACTIVE_ROOM_PROPS,
  LAB_CAMERA_PRESETS,
  REAGENT_DROPPER_TOOLS,
  isReagentBottleId,
  requiredDropsForTube,
} from './lab-props-catalog'

describe('Class 11 Chemical Equilibrium Virtual Lab Data & Simulation', () => {
  it('defines 5 camera presets including 360° overview and topdown, plus interactive 3D props and 6 reagent droppers mapped to valid tubes', () => {
    assert.equal(LAB_CAMERA_PRESETS.length, 5)
    assert.ok(LAB_CAMERA_PRESETS.some((p) => p.id === 'room360'))
    assert.ok(LAB_CAMERA_PRESETS.some((p) => p.id === 'topdown'))

    const exp1Ids = new Set(EXPERIMENT_1_TUBES.map((t) => t.id))
    const exp2Ids = new Set(EXPERIMENT_2_TUBES.map((t) => t.id))
    const props = Object.values(INTERACTIVE_ROOM_PROPS)
    assert.ok(props.length >= 22)
    assert.ok('graduated-cylinder' in INTERACTIVE_ROOM_PROPS)
    assert.ok('stirring-rod' in INTERACTIVE_ROOM_PROPS)
    assert.ok('lab-sink' in INTERACTIVE_ROOM_PROPS)
    assert.ok('waste-bin' in INTERACTIVE_ROOM_PROPS)
    assert.ok('apd-rack' in INTERACTIVE_ROOM_PROPS)

    for (const prop of props) {
      if (prop.triggersExp1Tube) assert.ok(exp1Ids.has(prop.triggersExp1Tube))
      if (prop.triggersExp2Tube) assert.ok(exp2Ids.has(prop.triggersExp2Tube))
    }

    const droppers = Object.values(REAGENT_DROPPER_TOOLS)
    assert.equal(droppers.length, 6)
    assert.equal(isReagentBottleId('reagent-fecl3'), true)
    assert.equal(isReagentBottleId('microscope'), false)
    for (const d of droppers) {
      if (d.exp1TargetTube) assert.ok(exp1Ids.has(d.exp1TargetTube))
      if (d.exp2TargetTube) assert.ok(exp2Ids.has(d.exp2TargetTube))
    }

    assert.equal(requiredDropsForTube('exp1', 'b'), 3)
    assert.equal(requiredDropsForTube('exp1', 'd'), 5)
    assert.equal(requiredDropsForTube('exp2', '2'), 2)
    assert.equal(requiredDropsForTube('exp2', '5'), 5)
  })

  it('contains exact APD items (4), bonus goggles, K3 mini-quiz (3), and Chemical Hazard Symbols (7)', () => {
    assert.equal(LAB_PPE_ITEMS.length, 4)
    assert.equal(BONUS_GOGGLES_PPE.id, 'goggles')
    assert.equal(CHEMICAL_HAZARD_SYMBOLS.length, 7)
    assert.equal(CHEMICAL_HAZARD_SYMBOLS[3].code, 'Xi')
    assert.equal(CHEMICAL_HAZARD_SYMBOLS[4].code, 'Xn')

    assert.equal(SAFETY_MINI_QUIZ.length, 3)
    const perfectK3: Record<string, string> = {}
    for (const q of SAFETY_MINI_QUIZ) perfectK3[q.id] = q.correctOptionId
    const k3Pass = evaluateSafetyMiniQuiz(perfectK3)
    assert.equal(k3Pass.passed, true)
    assert.equal(k3Pass.correctCount, 3)

    const k3Fail = evaluateSafetyMiniQuiz({})
    assert.equal(k3Fail.passed, false)
    assert.equal(k3Fail.correctCount, 0)
  })

  it('models all 8 conditions of Percobaan 1 with exact visual states and shift directions', () => {
    assert.equal(EXPERIMENT_1_TUBES.length, 8)

    const a = simulateExperiment1Tube('a')
    assert.equal(a.visualState.id, 'state-1')
    assert.equal(a.shiftDirection, 'Setimbang awal')

    const b = simulateExperiment1Tube('b')
    assert.equal(b.visualState.id, 'state-2')
    assert.equal(b.shiftDirection, 'Kanan')

    const c = simulateExperiment1Tube('c')
    assert.equal(c.visualState.id, 'state-2')
    assert.equal(c.shiftDirection, 'Kanan')

    const d = simulateExperiment1Tube('d')
    assert.equal(d.visualState.id, 'state-4')
    assert.equal(d.visualState.precipitate, 'white')
    assert.equal(d.shiftDirection, 'Kiri')

    // JoVE follow-up proof: SCN- restores red, Fe3+ does not
    const dAddScn = simulateExperiment1Tube('d', { joveFollowUp: 'add-scn' })
    assert.equal(dAddScn.shiftDirection, 'Kanan')
    const dAddFe = simulateExperiment1Tube('d', { joveFollowUp: 'add-fe' })
    assert.equal(dAddFe.shiftDirection, 'Kiri')

    const e = simulateExperiment1Tube('e')
    assert.equal(e.visualState.id, 'state-3')
    assert.equal(e.shiftDirection, 'Kiri')

    const f = simulateExperiment1Tube('f')
    assert.equal(f.visualState.id, 'state-5')
    assert.equal(f.visualState.precipitate, 'red-brown')
    assert.equal(f.shiftDirection, 'Kiri')

    const fNoPpt = simulateExperiment1Tube('f', { nh3PrecipitateVisible: false })
    assert.equal(fNoPpt.visualState.id, 'state-3')

    // Heating uses orange variant of state 3 distinct from dilution
    const panas = simulateExperiment1Tube('panas')
    assert.equal(panas.visualState.id, 'state-3-orange')
    assert.equal(panas.shiftDirection, 'Kiri')

    const dingin = simulateExperiment1Tube('dingin')
    assert.equal(dingin.visualState.id, 'state-2')
    assert.equal(dingin.shiftDirection, 'Kanan')
  })

  it('models all 5 tubes of Percobaan 2 including crystal variant toggle and dilution shift', () => {
    assert.equal(EXPERIMENT_2_TUBES.length, 5)

    assert.equal(simulateExperiment2Tube('1').shiftDirection, 'Setimbang awal')
    assert.equal(simulateExperiment2Tube('2').shiftDirection, 'Kanan')
    assert.equal(simulateExperiment2Tube('3').shiftDirection, 'Kanan')

    const t4Default = simulateExperiment2Tube('4')
    assert.equal(t4Default.visualState.id, 'state-3')
    assert.equal(t4Default.shiftDirection, 'Kiri')

    const t4Kscn = simulateExperiment2Tube('4', { tube4Crystal: 'kscn' })
    assert.equal(t4Kscn.visualState.id, 'state-2')
    assert.equal(t4Kscn.shiftDirection, 'Kanan')

    const t5 = simulateExperiment2Tube('5')
    assert.equal(t5.visualState.id, 'state-3')
    assert.equal(t5.shiftDirection, 'Kiri')
    assert.ok(t5.volumeFillPercent > simulateExperiment2Tube('1').volumeFillPercent)
  })

  it('includes 7 Le Chatelier rows, 6 corrections, equipment guide, flowcharts, and full 10 PG + 5 B/S + 5 Essay quiz evaluation', () => {
    assert.equal(LE_CHATELIER_FACTORS.length, 7)
    assert.equal(MODULE_CORRECTIONS.length, 6)
    assert.ok(LAB_EQUIPMENT_GUIDE.length >= 10)
    assert.equal(PROCEDURE_FLOWCHART_EXP1.length, 5)
    assert.equal(PROCEDURE_FLOWCHART_EXP2.length, 5)

    assert.equal(EQUILIBRIUM_QUIZ_QUESTIONS.length, 10)
    assert.equal(TRUE_FALSE_QUESTIONS.length, 5)
    assert.equal(SHORT_ESSAY_QUESTIONS.length, 5)

    const perfectMc: Record<string, string> = {}
    for (const q of EQUILIBRIUM_QUIZ_QUESTIONS) perfectMc[q.id] = q.correctOptionId
    const perfectTf: Record<string, boolean> = {}
    for (const tf of TRUE_FALSE_QUESTIONS) perfectTf[tf.id] = tf.isTrue
    const sampleEssays: Record<string, string> = {
      'essay-1': 'Ion fosfat mengikat Fe3+ bebas sehingga berkurang dan kesetimbangan bergeser ke kiri.',
    }

    const evalPerfect = evaluateEquilibriumQuiz(perfectMc)
    assert.equal(evalPerfect.correctCount, 10)
    assert.equal(evalPerfect.percentage, 100)

    const fullPerfect = evaluateFullEquilibriumQuiz(perfectMc, perfectTf, sampleEssays)
    assert.equal(fullPerfect.objectiveCorrect, 15)
    assert.equal(fullPerfect.objectiveTotal, 15)
    assert.equal(fullPerfect.objectivePercentage, 100)
    assert.equal(fullPerfect.missedTopics.length, 0)
    assert.equal(fullPerfect.essayAnsweredCount, 1)
    assert.ok(fullPerfect.essayKeywordHits['essay-1'] >= 4)

    const fullEmpty = evaluateFullEquilibriumQuiz({}, {}, {})
    assert.equal(fullEmpty.objectiveCorrect, 0)
    assert.equal(fullEmpty.objectivePercentage, 0)
    assert.ok(fullEmpty.missedTopics.length >= 4)
    assert.ok(fullEmpty.recommendations.length >= 4)
  })
})
