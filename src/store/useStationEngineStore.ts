import { create } from 'zustand'
import { stations, type StationId, type Run } from '@/data/classroom'

type State = {
  id: StationId
  index: number
  mistakes: number
  answer: number | null
  prediction: { correct: boolean; why: string } | null
  evidence: string | null
  pending: boolean
  run: Run | null
  counts: number[]
  results: Partial<Record<StationId, number>>
  start: (id: StationId) => void
  activate: (target: number) => void
  settle: () => void
  choose: (answer: number) => void
  advance: () => void
}
export const useStationEngineStore = create<State>((set) => ({
  id: 'atom',
  index: 0,
  mistakes: 0,
  answer: null,
  prediction: null,
  evidence: null,
  pending: false,
  run: null,
  counts: [0, 0, 0, 0],
  results: {},
  start: (id) =>
    set({
      id,
      index: 0,
      mistakes: 0,
      answer: null,
      prediction: null,
      evidence: null,
      pending: false,
      run: null,
      counts: [0, 0, 0, 0],
    }),
  activate: (target) =>
    set((s) => {
      const step = stations[s.id].steps[s.index]
      if (s.pending || step?.kind !== 'action') return s
      if (step.target !== target) return { mistakes: s.mistakes + 1 }
      const counts = s.counts.map((v, i) => v + Number(i === target))
      return {
        counts,
        run: step.run ?? null,
        pending: Boolean(step.run),
        index: s.index + Number(!step.run),
        ...(step.run ? { evidence: null } : reveal(s)),
      }
    }),
  settle: () => set((s) => (s.pending ? { pending: false, index: s.index + 1, ...reveal(s) } : s)),
  choose: (answer) =>
    set((s) => {
      const step = stations[s.id].steps[s.index]
      return step &&
        step.kind !== 'action' &&
        s.answer === null &&
        step.answers[answer] !== undefined
        ? {
            answer,
            mistakes: s.mistakes + Number(step.correct !== answer && step.kind === 'check'),
          }
        : s
    }),
  advance: () =>
    set((s) => {
      if (s.answer === null) return s
      const step = stations[s.id].steps[s.index]
      const index = s.index + 1
      return {
        index,
        answer: null,
        ...(step?.kind === 'prediction'
          ? { prediction: { correct: s.answer === step.correct, why: step.why }, evidence: null }
          : {}),
        results:
          index === stations[s.id].steps.length
            ? { ...s.results, [s.id]: Math.max(1, 3 - s.mistakes) }
            : s.results,
      }
    }),
}))

function reveal(s: State) {
  return s.prediction
    ? {
        prediction: null,
        evidence: `${s.prediction.correct ? 'Prediksimu tepat.' : 'Hasilnya berbeda dari dugaanmu.'} ${s.prediction.why}`,
      }
    : { evidence: null }
}
