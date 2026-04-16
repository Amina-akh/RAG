import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { DataFlow } from '@/components/ui/DataFlow'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { QUIZ_STEPS } from '@/features/quiz/quizConfig'
import type { QuizAnswers } from '@/lib/types'
import { useAppStateStore } from '@/store/appStateStore'
import { TOTAL_STEPS, useQuizStore } from '@/store/quizStore'

export function QuizPage() {
  const navigate = useNavigate()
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
    const isLastStep = step >= TOTAL_STEPS - 1

    if (isLastStep) {
      const matrix = finish()
      if (!matrix) return
      useAppStateStore.getState().recalculateBlogMetrics()
      navigate('/results', { replace: true })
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
          initial={{ opacity: 0.72, filter: 'blur(10px)', clipPath: 'inset(2% 0% 0% 0% round 20px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)', clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
          exit={{ opacity: 0.7, filter: 'blur(10px)', clipPath: 'inset(0% 0% 2% 0% round 20px)' }}
          transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
        >
          <GlassPanel variant="functional" className="relative">
            <DataFlow className="opacity-55" />
            <p className="text-xs uppercase tracking-[0.3em] text-[#7a5a69]">Анкета</p>
            <h1 className="mt-3 font-display text-3xl text-[#2f2530]">{current.title}</h1>
            <p className="mt-2 text-sm text-[#4b3d47]">{current.subtitle}</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {current.options.map((opt) => {
                const active = selected === opt.value
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    onClick={() => onPick(opt.value)}
                    whileHover={{ filter: 'brightness(1.03)' }}
                    whileTap={{ filter: 'brightness(0.97)', borderRadius: '1.25rem' }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className={`rounded-2xl border px-4 py-4 text-left backdrop-blur-md transition ${
                      active
                        ? 'border-[#c496ae] bg-[linear-gradient(155deg,rgba(193,132,159,0.32),rgba(171,112,140,0.3))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.46),0_10px_22px_rgba(145,85,110,0.16)]'
                        : 'border-white/45 bg-white/36 text-[#2f2530] shadow-[inset_0_1px_0_rgba(255,255,255,0.36),0_6px_16px_rgba(145,85,110,0.1)] hover:border-[#d0a8bc] hover:bg-white/46'
                    }`}
                  >
                    <p className="font-medium">{opt.title}</p>
                    <p className={`mt-1 text-xs ${active ? 'text-white/82' : 'text-[#5f4d59]'}`}>{opt.hint}</p>
                  </motion.button>
                )
              })}
            </div>

            <div className="mt-10 flex flex-wrap justify-between gap-4">
              <Button variant="ghost" type="button" onClick={back} disabled={step === 0}>
                Назад
              </Button>
              <Button type="button" variant="dark" onClick={onNext}>
                {step >= TOTAL_STEPS - 1 ? 'Завершить' : 'Далее'}
              </Button>
            </div>
          </GlassPanel>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
