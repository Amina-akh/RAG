import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { QUIZ_STEPS } from '@/features/quiz/quizConfig'
import type { QuizAnswers } from '@/lib/types'
import { useAuthStore } from '@/store/authStore'
import { TOTAL_STEPS, useQuizStore } from '@/store/quizStore'

export function QuizPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const authLoading = useAuthStore((s) => s.loading)
  const step = useQuizStore((s) => s.step)
  const answers = useQuizStore((s) => s.answers)
  const setAnswer = useQuizStore((s) => s.setAnswer)
  const next = useQuizStore((s) => s.next)
  const back = useQuizStore((s) => s.back)
  const finish = useQuizStore((s) => s.finish)

  const current = QUIZ_STEPS[step]
  const progress = ((step + 1) / TOTAL_STEPS) * 100

  const selected = answers[current.key as keyof QuizAnswers]

  const onPick = (value: string) => {
    setAnswer(current.key as keyof QuizAnswers, value as never)
  }

  const onNext = () => {
    if (step >= TOTAL_STEPS - 1) {
      const matrix = finish()
      if (!matrix) return
      if (!authLoading && !user) {
        navigate('/auth?next=/results')
        return
      }
      navigate('/results')
      return
    }
    next()
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-10">
        <div className="mb-3 flex justify-between text-xs uppercase tracking-[0.2em] text-taupe/40">
          <span>Шаг {step + 1}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-white/40">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-neon/90 via-accent-hot/70 to-white/30"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.key}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35 }}
        >
          <GlassPanel glow>
            <p className="text-xs uppercase tracking-[0.3em] text-neon">Анкета</p>
            <h1 className="mt-3 font-display text-3xl text-taupe">{current.title}</h1>
            <p className="mt-2 text-sm text-taupe/55">{current.subtitle}</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {current.options.map((opt) => {
                const active = selected === opt.value
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    onClick={() => onPick(opt.value)}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`rounded-2xl border px-4 py-4 text-left backdrop-blur-md transition ${
                      active
                        ? 'border-neon/50 bg-gradient-to-br from-white/15 to-white/5 shadow-[0_0_0_1px_rgba(255,61,122,0.35)]'
                        : 'border-white/20 bg-white/8 hover:border-neon/30 hover:bg-white/12'
                    }`}
                  >
                    <p className="font-medium text-taupe">{opt.title}</p>
                    <p className="mt-1 text-xs text-taupe/50">{opt.hint}</p>
                  </motion.button>
                )
              })}
            </div>

            <div className="mt-10 flex flex-wrap justify-between gap-4">
              <Button variant="ghost" type="button" onClick={back} disabled={step === 0}>
                Назад
              </Button>
              <Button type="button" variant="dark" onClick={onNext} disabled={!selected}>
                {step >= TOTAL_STEPS - 1 ? 'Завершить' : 'Далее'}
              </Button>
            </div>
          </GlassPanel>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
