import test from 'node:test'
import assert from 'node:assert/strict'
import {
  balanceChemicalEquation,
  calculateMolarMass,
  checkCompoundSolubility,
  formatDensity,
  formatEnergy,
  formatTemp,
  generateWorksheetProblems,
  getVseprGeometry,
  inspectEquationBalance,
  parseChemicalFormula,
  predictReactionProducts,
  toSubscriptFormula,
} from './chemistry-engine'

test('parseChemicalFormula handles parentheses and hydrates accurately', () => {
  assert.deepEqual(parseChemicalFormula('CaCO3').counts, { Ca: 1, C: 1, O: 3 })
  assert.deepEqual(parseChemicalFormula('Ca(OH)2').counts, { Ca: 1, O: 2, H: 2 })
  assert.deepEqual(parseChemicalFormula('Al2(SO4)3').counts, { Al: 2, S: 3, O: 12 })
  assert.deepEqual(parseChemicalFormula('CuSO4·5H2O').counts, { Cu: 1, S: 1, O: 9, H: 10 })
  assert.equal(parseChemicalFormula('Xx2O3').valid, false)
  assert.equal(parseChemicalFormula('Ca(OH').valid, false)
})

test('calculateMolarMass computes accurate molar mass and percentages for CaCO3', () => {
  const res = calculateMolarMass('CaCO3')
  assert.equal(res.valid, true)
  assert.equal(res.formattedFormula, 'CaCO₃')
  assert.ok(Math.abs(res.totalMass - 100.086) < 0.01)
  assert.equal(res.breakdown.length, 3)
  const totalPct = res.breakdown.reduce((acc, b) => acc + b.percent, 0)
  assert.ok(Math.abs(totalPct - 100) < 0.01)
})

test('balanceChemicalEquation balances simple and complex equations', () => {
  const fe = balanceChemicalEquation('Fe + O2', 'Fe2O3')
  assert.equal(fe.success, true)
  assert.equal(fe.formattedEquation, '4Fe + 3O₂ → 2Fe₂O₃')

  const propane = balanceChemicalEquation('C3H8 + O2', 'CO2 + H2O')
  assert.equal(propane.success, true)
  assert.equal(propane.formattedEquation, 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O')

  const acidBase = balanceChemicalEquation('H3PO4 + Ca(OH)2', 'Ca3(PO4)2 + H2O')
  assert.equal(acidBase.success, true)
  assert.equal(acidBase.reactants[0].coef, 2)
  assert.equal(acidBase.reactants[1].coef, 3)
  assert.equal(acidBase.products[0].coef, 1)
  assert.equal(acidBase.products[1].coef, 6)
})

test('inspectEquationBalance detects imbalances accurately', () => {
  const unbalanced = inspectEquationBalance('Fe + O2', 'Fe2O3')
  assert.equal(unbalanced.valid, true)
  assert.equal(unbalanced.balanced, false)
  assert.equal(unbalanced.mismatches.length, 2)

  const balanced = inspectEquationBalance('4Fe + 3O2', '2Fe2O3')
  assert.equal(balanced.valid, true)
  assert.equal(balanced.balanced, true)
  assert.equal(balanced.mismatches.length, 0)
})

test('predictReactionProducts predicts synthesis and combustion products', () => {
  const nacl = predictReactionProducts('Na + Cl2', 'auto')
  assert.equal(nacl.success, true)
  assert.equal(nacl.detectedType, 'sintesis')
  assert.equal(nacl.predictedProducts, 'NaCl')
  assert.equal(nacl.balancedEquation, '2Na + Cl₂ → 2NaCl')

  const butane = predictReactionProducts('C4H10 + O2', 'auto')
  assert.equal(butane.success, true)
  assert.equal(butane.detectedType, 'pembakaran')
  assert.equal(butane.balancedEquation, '2C₄H₁₀ + 13O₂ → 8CO₂ + 10H₂O')
})

test('checkCompoundSolubility classifies AgCl, Na2CO3, BaSO4, and KNO3 correctly', () => {
  assert.equal(checkCompoundSolubility('AgCl').status, 'tidak_larut')
  assert.equal(checkCompoundSolubility('Na2CO3').status, 'larut')
  assert.equal(checkCompoundSolubility('BaSO4').status, 'tidak_larut')
  assert.equal(checkCompoundSolubility('KNO3').status, 'larut')
  assert.equal(checkCompoundSolubility('Ca(OH)2').status, 'sedikit_larut')
})

test('getVseprGeometry returns accurate notation, geometry, and 3D coordinates', () => {
  const water = getVseprGeometry(2, 2)
  assert.equal(water.notation, 'AX₂E₂')
  assert.equal(water.electronGeometry, 'Tetrahedral')
  assert.equal(water.molecularGeometry, 'Bengkok (Bentuk V)')
  assert.equal(water.atomPositions.length, 2)
  assert.equal(water.lonePairPositions.length, 2)

  const seesaw = getVseprGeometry(4, 1)
  assert.equal(seesaw.notation, 'AX₄E')
  assert.equal(seesaw.hybridization, 'sp³d')
})

test('unit formatters and worksheet generator work deterministically', () => {
  assert.equal(formatTemp(0, 'K'), '273,1 K')
  assert.equal(formatTemp(100, 'F'), '212,0 °F')
  assert.equal(formatDensity(4.506, 'kg/m3'), '4506 kg/m³')
  assert.equal(formatEnergy(96.485, 'eV'), '1,00 eV')
  assert.equal(toSubscriptFormula('Fe2O3'), 'Fe₂O₃')

  const ws = generateWorksheetProblems({
    count: 10,
    types: ['sintesis', 'dekomposisi'],
    difficulty: 'sedang',
    seed: 42,
  })
  assert.equal(ws.length, 10)
  assert.ok(ws.every((p) => p.reactants.length > 0 && p.products.length > 0))
})
