import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { DataFlow } from '@/components/ui/DataFlow'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { QUIZ_STEPS } from '@/features/quiz/quizConfig'
import type { QuizAnswers } from '@/lib/types'
import { useAppStateStore } from '@/store/appStateStore'
import { useAuthStore } from '@/store/authStore'
import { useEffectivePlan } from '@/store/subscriptionStore'
import {
  getIncompleteQuizStepKeys,
  isFreeIntakeComplete,
  TOTAL_STEPS,
  useQuizStore,
} from '@/store/quizStore'

export function QuizPage() {
  const navigate = useNavigate()
  const profile = useAuthStore((s) => s.profile)
  const step = useQuizStore((s) => s.step)
  const answers = useQuizStore((s) => s.answers)
  const freeIntake = useQuizStore((s) => s.freeIntake)
  const paidPhotoNames = useQuizStore((s) => s.paidPhotoNames)
  const setAnswer = useQuizStore((s) => s.setAnswer)
  const setFreeIntakeField = useQuizStore((s) => s.setFreeIntakeField)
  const setPaidPhotoNames = useQuizStore((s) => s.setPaidPhotoNames)
  const next = useQuizStore((s) => s.next)
  const back = useQuizStore((s) => s.back)
  const finish = useQuizStore((s) => s.finish)
  const savedMatrix = useQuizStore((s) => s.result)
  const [finishing, setFinishing] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)

  const current = QUIZ_STEPS[step]
  const plan = useEffectivePlan(profile?.plan)
  const isPaidPlan = plan !== 'starter' && plan !== 'free'

  const selected = answers[current.key as keyof QuizAnswers]
  const hasCurrentStepAnswer = selected != null
  const incompleteStepKeys = getIncompleteQuizStepKeys(answers)
  const completedSteps = TOTAL_STEPS - incompleteStepKeys.length
  const progress = Math.round((completedSteps / TOTAL_STEPS) * 100)
  const freeIntakeReady = isFreeIntakeComplete(freeIntake)
  const isLastStep = step >= TOTAL_STEPS - 1
  const canCompleteQuiz = incompleteStepKeys.length === 0 && freeIntakeReady
  const canProceed = isLastStep ? true : hasCurrentStepAnswer
  const stepTitleByKey = new Map(QUIZ_STEPS.map((s) => [s.key, s.title]))
  const missingStepTitles = incompleteStepKeys.map((key) => stepTitleByKey.get(key) ?? key)
  const readinessPct = Math.round(((completedSteps + (freeIntakeReady ? 1 : 0)) / (TOTAL_STEPS + 1)) * 100)

  useEffect(() => {
    if (!isGenerating) return
    setGenerationProgress(8)
    const timer = window.setInterval(() => {
      setGenerationProgress((prev) => {
        if (prev >= 95) return prev
        const next = prev + Math.max(3, Math.round((100 - prev) * 0.12))
        return Math.min(next, 95)
      })
    }, 180)
    return () => window.clearInterval(timer)
  }, [isGenerating])

  const onPick = (value: string) => {
    setAnswer(current.key as keyof QuizAnswers, value as never)
  }

  const onNext = () => {
    setSubmitError(null)
    console.log('[QuizPage] onNext', {
      step,
      isLastStep,
      selected,
      incompleteStepKeys,
      freeIntakeReady,
      canCompleteQuiz,
      paidPhotoCount: paidPhotoNames.length,
      isPaidPlan,
    })

    if (isLastStep) {
      if (!canCompleteQuiz) {
        const missingSteps = incompleteStepKeys.map((key) => stepTitleByKey.get(key) ?? key).join(', ')
        if (!freeIntakeReady) {
          setSubmitError(
            'Заполните обязательный блок анкеты (возраст, рост, вес, род деятельности и параметры внешности).',
          )
          console.log('[QuizPage] blocked by validation', {
            reason: 'freeIntake',
            incompleteStepKeys,
          })
          return
        }
        setSubmitError(`Заполните все обязательные поля: ${missingSteps}`)
        console.log('[QuizPage] blocked by validation', {
          reason: 'quizSteps',
          incompleteStepKeys,
        })
        return
      }
      if (isPaidPlan && paidPhotoNames.length < 6) {
        setSubmitError('Для платного тарифа загрузите минимум 6 фото: лицо, полный рост, профиль, со спины и 2-3 обычных образа.')
        return
      }
      setFinishing(true)
      try {
        const matrix = finish()
        console.log('[QuizPage] finish returned', { hasMatrix: Boolean(matrix), matrix })
        if (!matrix) {
          setSubmitError('Не удалось завершить анкету. Попробуйте ещё раз.')
          return
        }
        useAppStateStore.getState().recalculateBlogMetrics()
        setIsGenerating(true)
        window.setTimeout(() => {
          setGenerationProgress(100)
          navigate('/results', { replace: true })
        }, 2400)
      } finally {
        setFinishing(false)
      }
      return
    }
    console.log('[QuizPage] go next step')
    next()
  }

  if (isGenerating) {
    return (
      <div className="mx-auto max-w-2xl">
        <GlassPanel variant="functional" className="relative overflow-hidden py-10">
          <DataFlow className="opacity-40" />
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="relative"
          >
            <p className="text-xs uppercase tracking-[0.26em] text-[#7a5a69]">Генерация матрицы</p>
            <h1 className="mt-3 font-display text-3xl text-[#2f2530]">Анализируем ваши ответы...</h1>
            <p className="mt-2 text-sm text-[#4b3d47]">Собираем персональную матрицу стиля</p>
            <div className="mt-8 h-2 overflow-hidden rounded-full bg-white/45">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#c496ae] via-[#ad6f8b] to-[#8f5a73]"
                initial={false}
                animate={{ width: `${generationProgress}%` }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              />
            </div>
            <p className="mt-3 text-xs text-[#6a5661]">{generationProgress}%</p>
          </motion.div>
        </GlassPanel>
      </div>
    )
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

            {step === 0 ? (
              <div className="mt-6 rounded-2xl border border-white/50 bg-white/40 p-4 backdrop-blur-md">
              <p className="text-xs uppercase tracking-[0.2em] text-[#7a5a69]">Для бесплатного разового разбора</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="text-xs text-[#5f4d59]">
                  Ваш возраст
                  <input
                    value={freeIntake.age}
                    onChange={(e) => setFreeIntakeField('age', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  />
                </label>
                <label className="text-xs text-[#5f4d59]">
                  Ваш рост
                  <input
                    value={freeIntake.height}
                    onChange={(e) => setFreeIntakeField('height', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  />
                </label>
                <label className="text-xs text-[#5f4d59]">
                  Ваш вес
                  <input
                    value={freeIntake.weight}
                    onChange={(e) => setFreeIntakeField('weight', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  />
                </label>
                <label className="text-xs text-[#5f4d59]">
                  Род деятельности
                  <input
                    value={freeIntake.occupation}
                    onChange={(e) => setFreeIntakeField('occupation', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  />
                </label>
                <label className="text-xs text-[#5f4d59] sm:col-span-2">
                  Как проходит ваш обычный день?
                  <textarea
                    value={freeIntake.dayRoutine}
                    onChange={(e) => setFreeIntakeField('dayRoutine', e.target.value)}
                    rows={3}
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  />
                </label>
                <label className="text-xs text-[#5f4d59] sm:col-span-2">
                  В каких ситуациях вы бываете чаще всего?
                  <select
                    multiple
                    value={freeIntake.frequentSituations}
                    onChange={(e) =>
                      setFreeIntakeField(
                        'frequentSituations',
                        Array.from(e.target.selectedOptions).map((o) => o.value),
                      )
                    }
                    className="mt-1 h-28 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  >
                    <option value="Работа">Работа</option>
                    <option value="Встречи">Встречи</option>
                    <option value="Прогулки">Прогулки</option>
                    <option value="Мероприятия">Мероприятия</option>
                    <option value="Дом">Дом</option>
                    <option value="Путешествия">Путешествия</option>
                  </select>
                </label>
                <label className="text-xs text-[#5f4d59] sm:col-span-2">
                  Какой натуральный цвет волос (без окрашивания)?
                  <input
                    value={freeIntake.naturalHairColor}
                    onChange={(e) => setFreeIntakeField('naturalHairColor', e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  />
                </label>
                <label className="text-xs text-[#5f4d59]">
                  Волосы на солнце
                  <select
                    value={freeIntake.hairInSun ?? ''}
                    onChange={(e) =>
                      setFreeIntakeField('hairInSun', (e.target.value || null) as typeof freeIntake.hairInSun)
                    }
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  >
                    <option value="">Выберите</option>
                    <option value="golden_warm">Появляется золотистый / тёплый оттенок</option>
                    <option value="ashy_cool">Появляется пепельный / холодный оттенок</option>
                    <option value="no_change">Почти не меняется</option>
                  </select>
                </label>
                <label className="text-xs text-[#5f4d59]">
                  Цвет вен на запястье
                  <select
                    value={freeIntake.wristVeinsColor ?? ''}
                    onChange={(e) =>
                      setFreeIntakeField(
                        'wristVeinsColor',
                        (e.target.value || null) as typeof freeIntake.wristVeinsColor,
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  >
                    <option value="">Выберите</option>
                    <option value="blue">Синие</option>
                    <option value="purple">Фиолетовые</option>
                    <option value="green">Зелёные</option>
                  </select>
                </label>
                <label className="text-xs text-[#5f4d59] sm:col-span-2">
                  Как кожа реагирует на солнце
                  <select
                    value={freeIntake.skinSunReaction ?? ''}
                    onChange={(e) =>
                      setFreeIntakeField(
                        'skinSunReaction',
                        (e.target.value || null) as typeof freeIntake.skinSunReaction,
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] outline-none focus:border-[#c496ae]"
                  >
                    <option value="">Выберите</option>
                    <option value="tan_warm">Быстро загораю, кожа становится тёплой</option>
                    <option value="redden_then_tan">Сначала краснею, потом загораю</option>
                    <option value="almost_no_tan">Почти не загораю</option>
                  </select>
                </label>
              </div>
              </div>
            ) : null}
            {step === 0 && isPaidPlan ? (
              <div className="mt-4 rounded-2xl border border-[#d2b5c4]/70 bg-white/50 p-4 backdrop-blur-md">
                <p className="text-xs uppercase tracking-[0.2em] text-[#7a5a69]">Дополнительно для платного тарифа</p>
                <p className="mt-2 text-xs leading-relaxed text-[#5f4d59]">
                  Загрузите фото: лицо без макияжа (дневной свет), полный рост, профиль, со спины и 2-3 фото в обычных образах.
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => {
                    const names = Array.from(e.target.files ?? []).map((f) => f.name)
                    setPaidPhotoNames(names)
                  }}
                  className="mt-3 w-full rounded-xl border border-white/60 bg-white/75 px-3 py-2 text-sm text-[#2f2530] file:mr-3 file:rounded-lg file:border-0 file:bg-[#c496ae]/25 file:px-3 file:py-1 file:text-sm file:text-[#5d3f4f]"
                />
                {paidPhotoNames.length > 0 ? (
                  <p className="mt-2 text-xs text-[#5f4d59]">Загружено файлов: {paidPhotoNames.length}</p>
                ) : null}
              </div>
            ) : null}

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
              <Button type="button" variant="dark" onClick={onNext} loading={finishing} disabled={!canProceed}>
                {step >= TOTAL_STEPS - 1 ? 'Получить мою матрицу' : 'Далее'}
              </Button>
            </div>
            {!canCompleteQuiz ? (
              <div className="mt-2 text-xs text-[#6f5a66]">
                Осталось заполнить: {missingStepTitles.length}
                {missingStepTitles.length > 0 ? ` (${missingStepTitles.join(', ')})` : ''}
                {!freeIntakeReady ? ' + обязательный блок анкеты' : ''}
              </div>
            ) : null}
            {isLastStep ? (
              <p className="mt-2 text-xs text-[#6f5a66]">Ваш тип уже определён на {readinessPct}%</p>
            ) : null}
            {savedMatrix ? (
              <div className="mt-4">
                <Button type="button" variant="outline" onClick={() => navigate('/results')}>
                  Открыть мою матрицу
                </Button>
              </div>
            ) : null}
            {submitError ? <div className="mt-2 text-sm text-red-600">{submitError}</div> : null}
          </GlassPanel>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
