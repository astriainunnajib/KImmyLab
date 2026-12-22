import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  CHEMICAL_HAZARD_SYMBOLS,
  EQUILIBRIUM_QUIZ_QUESTIONS,
  EXPERIMENT_1_TUBES,
  EXPERIMENT_2_TUBES,
  LAB_PPE_ITEMS,
  LE_CHATELIER_FACTORS,
  MODULE_CORRECTIONS,
  evaluateEquilibriumQuiz,
  simulateExperiment1Tube,
  simulateExperiment2Tube,
} from './equilibrium-data'

describe('Class 11 Chemical Equilibrium Virtual Lab Data & Simulation', () => {
  it('contains exact APD items (4) and Chemical Hazard Symbols (7) from PDF 1', () => {
    assert.equal(LAB_PPE_ITEMS.length, 4)
    assert.equal(CHEMICAL_HAZARD_SYMBOLS.length, 7)
    assert.equal(CHEMICAL_HAZARD_SYMBOLS[3].code, 'Xi')
    assert.equal(CHEMICAL_HAZARD_SYMBOLS[4].code, 'Xn')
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

  it('includes all 7 Le Chatelier rows, 6 module corrections, and scores quiz accurately', () => {
    assert.equal(LE_CHATELIER_FACTORS.length, 7)
    assert.equal(MODULE_CORRECTIONS.length, 6)

    const perfectAnswers: Record<string, string> = {}
    for (const q of EQUILIBRIUM_QUIZ_QUESTIONS) {
      perfectAnswers[q.id] = q.correctOptionId
    }
    const evalPerfect = evaluateEquilibriumQuiz(perfectAnswers)
    assert.equal(evalPerfect.correctCount, EQUILIBRIUM_QUIZ_QUESTIONS.length)
    assert.equal(evalPerfect.percentage, 100)

    const evalEmpty = evaluateEquilibriumQuiz({})
    assert.equal(evalEmpty.correctCount, 0)
    assert.equal(evalEmpty.percentage, 0)
  })
})
