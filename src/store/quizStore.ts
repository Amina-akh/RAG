import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { QUIZ_STEPS } from '@/features/quiz/quizConfig'
import { QUIZ_STEP_COUNT } from '@/features/quiz/quizConfig'
import { buildStyleMatrix, isQuizComplete } from '@/lib/algorithm'
import type { QuizAnswers, StyleMatrix } from '@/lib/types'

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

function withFallbackAnswers(answers: QuizAnswers): QuizAnswers {
  const next: QuizAnswers = { ...answers }
  const mutable = next as unknown as Record<string, unknown>
  for (const step of QUIZ_STEPS) {
    const key = step.key
    if (next[key] === null) {
      const fallback = (step.options[0]?.value ?? null) as QuizAnswers[typeof key]
      mutable[key] = fallback
    }
  }
  return next
}

interface QuizState {
  step: number
  answers: QuizAnswers
  result: StyleMatrix | null
  setAnswer: <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => void
  next: () => void
  back: () => void
  finish: () => StyleMatrix | null
  resetQuiz: () => void
  setResult: (r: StyleMatrix | null) => void
  patchResult: (partial: Partial<StyleMatrix>) => void
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      step: 0,
      answers: initialAnswers,
      result: null,
      setAnswer: (key, value) =>
        set((s) => ({
          answers: { ...s.answers, [key]: value },
        })),
      next: () =>
        set((s) => ({
          step: Math.min(s.step + 1, QUIZ_STEP_COUNT - 1),
        })),
      back: () =>
        set((s) => ({
          step: Math.max(s.step - 1, 0),
        })),
      finish: () => {
        const { answers } = get()
        const safeAnswers = isQuizComplete(answers) ? answers : withFallbackAnswers(answers)
        const matrix = buildStyleMatrix(safeAnswers)
        // Сохраняем результат, но не перезаписываем исходные ответы пользователя.
        set({ result: matrix })
        return matrix
      },
      resetQuiz: () =>
        set({
          step: 0,
          answers: initialAnswers,
          result: null,
        }),
      setResult: (r) => set({ result: r }),
      patchResult: (partial) =>
        set((s) => (s.result ? { result: { ...s.result, ...partial } } : {})),
    }),
    {
      name: 'ideal-silhouette-quiz-v4',
      partialize: (s) => ({
        answers: s.answers,
        step: s.step,
        result: s.result,
      }),
    },
  ),
)

export const TOTAL_STEPS = QUIZ_STEP_COUNT
