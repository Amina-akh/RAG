import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { QUIZ_STEPS } from '@/features/quiz/quizConfig'
import { QUIZ_STEP_COUNT } from '@/features/quiz/quizConfig'
import { buildStyleMatrix, isQuizComplete } from '@/lib/algorithm'
import type { QuizAnswers, StyleMatrix } from '@/lib/types'

export type FreeIntakeAnswers = {
  age: string
  height: string
  weight: string
  occupation: string
  dayRoutine: string
  frequentSituations: string[]
  naturalHairColor: string
  hairInSun: 'golden_warm' | 'ashy_cool' | 'no_change' | null
  wristVeinsColor: 'blue' | 'purple' | 'green' | null
  skinSunReaction: 'tan_warm' | 'redden_then_tan' | 'almost_no_tan' | null
}

const initialAnswers: QuizAnswers = {
  presence: null,
  motivation: null,
  stress: null,
  material: null,
  rhythm: null,
  undertone: null,
  eyeTone: null,
  hair: null,
  contrast: null,
  faceShape: null,
  features: null,
  body: null,
}

const initialFreeIntakeAnswers: FreeIntakeAnswers = {
  age: '',
  height: '',
  weight: '',
  occupation: '',
  dayRoutine: '',
  frequentSituations: [],
  naturalHairColor: '',
  hairInSun: null,
  wristVeinsColor: null,
  skinSunReaction: null,
}

export function getIncompleteQuizStepKeys(answers: QuizAnswers): (keyof QuizAnswers)[] {
  return QUIZ_STEPS.filter((step) => answers[step.key] == null).map((step) => step.key)
}

export function isFreeIntakeComplete(freeIntake: FreeIntakeAnswers): boolean {
  return Boolean(
    freeIntake.age.trim() &&
      freeIntake.height.trim() &&
      freeIntake.weight.trim() &&
      freeIntake.occupation.trim() &&
      freeIntake.dayRoutine.trim() &&
      freeIntake.frequentSituations.length > 0 &&
      freeIntake.naturalHairColor.trim() &&
      freeIntake.hairInSun &&
      freeIntake.wristVeinsColor &&
      freeIntake.skinSunReaction,
  )
}

interface QuizState {
  step: number
  answers: QuizAnswers
  freeIntake: FreeIntakeAnswers
  paidPhotoNames: string[]
  result: StyleMatrix | null
  /** Локальная гидрация persist завершена — до этого не перезаписывать result из «черновика» анкеты */
  hasHydrated: boolean
  /** Подпись последнего успешного облачного сохранения (без дублей при каждом заходе) */
  cloudSaveSignature: string | null
  setAnswer: <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => void
  setFreeIntakeField: <K extends keyof FreeIntakeAnswers>(key: K, value: FreeIntakeAnswers[K]) => void
  setPaidPhotoNames: (names: string[]) => void
  next: () => void
  back: () => void
  finish: () => StyleMatrix | null
  resetQuiz: () => void
  setResult: (r: StyleMatrix | null) => void
  patchResult: (partial: Partial<StyleMatrix>) => void
  mergeSession: (payload: {
    answers?: QuizAnswers
    result?: StyleMatrix | null
    step?: number
  }) => void
  noteCloudSaved: (signature: string) => void
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      step: 0,
      answers: initialAnswers,
      freeIntake: initialFreeIntakeAnswers,
      paidPhotoNames: [],
      result: null,
      hasHydrated: false,
      cloudSaveSignature: null,
      setAnswer: (key, value) =>
        set((s) => {
          const nextAnswers = { ...s.answers, [key]: value }
          const complete = isQuizComplete(nextAnswers)
          console.log('[quizStore] setAnswer', { key, value, nextAnswers, isComplete: complete })
          return {
            answers: nextAnswers,
          }
        }),
      setFreeIntakeField: (key, value) =>
        set((s) => ({
          freeIntake: { ...s.freeIntake, [key]: value },
        })),
      setPaidPhotoNames: (names) => set({ paidPhotoNames: names }),
      next: () =>
        set((s) => {
          const nextStep = Math.min(s.step + 1, QUIZ_STEP_COUNT - 1)
          console.log('[quizStore] next', { from: s.step, to: nextStep })
          return {
            step: nextStep,
          }
        }),
      back: () =>
        set((s) => {
          const nextStep = Math.max(s.step - 1, 0)
          console.log('[quizStore] back', { from: s.step, to: nextStep })
          return {
            step: nextStep,
          }
        }),
      finish: () => {
        const { answers } = get()
        const complete = isQuizComplete(answers)
        console.log('[quizStore] finish:start', { answers, isComplete: complete })
        if (!complete) {
          console.log('[quizStore] finish:abort_incomplete')
          return null
        }
        const matrix = buildStyleMatrix(answers)
        console.log('[quizStore] finish:matrix_built', { matrix })
        set({ result: matrix })
        console.log('[quizStore] finish:result_saved')
        return matrix
      },
      resetQuiz: () =>
        set({
          step: 0,
          answers: initialAnswers,
          freeIntake: initialFreeIntakeAnswers,
          paidPhotoNames: [],
          result: null,
          cloudSaveSignature: null,
        }),
      setResult: (r) => set({ result: r }),
      patchResult: (partial) =>
        set((s) => (s.result ? { result: { ...s.result, ...partial } } : {})),
      mergeSession: (payload) =>
        set((s) => ({
          answers: payload.answers ?? s.answers,
          result: payload.result !== undefined ? payload.result : s.result,
          step: payload.step ?? s.step,
        })),
      noteCloudSaved: (signature) => set({ cloudSaveSignature: signature }),
    }),
    {
      name: 'ideal-silhouette-quiz-v4',
      partialize: (s) => ({
        answers: s.answers,
        freeIntake: s.freeIntake,
        paidPhotoNames: s.paidPhotoNames,
        step: s.step,
        result: s.result,
        cloudSaveSignature: s.cloudSaveSignature,
      }),
      onRehydrateStorage: () => () => {
        useQuizStore.setState({ hasHydrated: true })
      },
    },
  ),
)

export const TOTAL_STEPS = QUIZ_STEP_COUNT
