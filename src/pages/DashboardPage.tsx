import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PaywallModal } from '@/components/paywall/PaywallModal'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { StyleShellSkeleton } from '@/components/ui/StyleShellSkeleton'
import { ARCHETYPE_LABELS } from '@/lib/archetypeData'
import { summarizeQuizAnswers } from '@/lib/quizLabels'
import type { DbAnalysis } from '@/lib/supabase'
import { isSupabaseConfigured, listAnalyses } from '@/lib/supabase'
import { useAppStateStore } from '@/store/appStateStore'
import { useAuthStore } from '@/store/authStore'
import { useQuizStore } from '@/store/quizStore'
import { useEffectivePlan } from '@/store/subscriptionStore'

export function DashboardPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const signOut = useAuthStore((s) => s.signOut)
  const loading = useAuthStore((s) => s.loading)
  const result = useQuizStore((s) => s.result)
  const answers = useQuizStore((s) => s.answers)
  const hasHydrated = useQuizStore((s) => s.hasHydrated)
  const mergeSession = useQuizStore((s) => s.mergeSession)
  const resetQuiz = useQuizStore((s) => s.resetQuiz)
  const setResult = useQuizStore((s) => s.setResult)

  const [history, setHistory] = useState<DbAnalysis[]>([])
  const [histLoading, setHistLoading] = useState(false)
  const [paywall, setPaywall] = useState(false)

  const plan = useEffectivePlan(profile?.plan)
  const newsletter = Boolean(
    (user?.user_metadata as { newsletter?: boolean } | undefined)?.newsletter,
  )
  const quizRows = summarizeQuizAnswers(answers)
  const currentResult = result ?? history[0]?.result ?? null
  const currentColorType =
    currentResult && typeof currentResult.colorType === 'string' ? currentResult.colorType : '—'
  const currentStyleType =
    currentResult && typeof currentResult.styleType === 'string' ? currentResult.styleType : '—'
  const currentPalette =
    currentResult && Array.isArray(currentResult.palette)
      ? currentResult.palette.filter((x): x is string => typeof x === 'string')
      : []
  const currentPrimaryArchetype = currentResult?.archetypePrimary
    ? ARCHETYPE_LABELS[currentResult.archetypePrimary]
    : null
  const currentSecondaryArchetype = currentResult?.archetypeSecondary
    ? ARCHETYPE_LABELS[currentResult.archetypeSecondary]
    : null

  useEffect(() => {
    const load = async () => {
      if (!user || !isSupabaseConfigured) return
      setHistLoading(true)
      const rows = await listAnalyses(user.id)
      setHistory(rows)
      setHistLoading(false)
    }
    void load()
  }, [user])

  useEffect(() => {
    if (!user || !hasHydrated || result || history.length === 0) return
    const row = history[0]
    mergeSession({ result: row.result, answers: row.quiz_snapshot })
    useAppStateStore.getState().hydrateFromStyleMatrix(row.result)
  }, [user, hasHydrated, result, history, mergeSession])

  const retake = () => {
    resetQuiz()
    navigate('/quiz')
  }

  const openAnalysis = (row: DbAnalysis) => {
    setResult(row.result)
    navigate('/results')
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl">
        <StyleShellSkeleton label="Подготавливаем кабинет и локальные данные…" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <GlassPanel variant="functional">
          <p className="text-xs uppercase tracking-[0.3em] text-[#7a5b68]">Кабинет стиля</p>
          <h1 className="mt-3 font-display text-3xl text-[#2f2530]">Откройте личный кабинет</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4d404a]">
            Создайте аккаунт, чтобы сохранить матрицу, историю образов и подборки.
            Вы получите персональный dashboard и доступ к блогу-сообществу.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link to="/auth" className="flex-1">
              <Button variant="dark" className="w-full">
                Зарегистрироваться
              </Button>
            </Link>
            <Link to="/auth?tab=login" className="flex-1">
              <Button variant="outline" className="w-full">
                Войти
              </Button>
            </Link>
          </div>
        </GlassPanel>
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-raspberry">Кабинет</p>
          <h1 className="mt-2 font-display text-4xl text-taupe">
            {profile?.full_name?.trim() ? `Здравствуйте, ${profile.full_name.trim()}` : 'Здравствуйте'}
          </h1>
          <p className="mt-1 text-sm text-taupe-muted">{user.email}</p>
          <p className="mt-2 text-xs text-taupe/60">
            Рассылка: {newsletter ? 'вы подписаны' : 'без подписки'} · сменить можно через поддержку
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" type="button" onClick={() => void signOut()}>
            Выйти
          </Button>
          <Button type="button" variant="dark" onClick={retake}>
            Пройти заново
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassPanel variant="functional" className="lg:col-span-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#7b5d6b]">Текущая матрица</p>
          {currentResult ? (
            <>
              <p className="mt-2 font-display text-3xl text-[#2f2530]">
                {currentColorType} · {currentStyleType}
              </p>
              {currentResult.archetypePrimary ? (
                <div className="mt-4 rounded-2xl border border-white/60 bg-white/62 px-4 py-3">
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#7a5f6d]">Архетип</p>
                  <p className="mt-1 font-display text-xl text-[#2f2530]">
                    {currentPrimaryArchetype?.title ?? 'Индивидуальный профиль'}
                    {currentResult.archetypeSecondary && currentSecondaryArchetype
                      ? ` · ${currentSecondaryArchetype.title}`
                      : ''}
                  </p>
                  <p className="mt-2 text-sm text-[#4f424c]">{currentResult.archetypeNarrative}</p>
                </div>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {currentPalette.map((hex) => (
                  <span
                    key={hex}
                    className="size-8 rounded-xl border border-white/45"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <Link to="/results" className="mt-6 inline-block">
                <Button variant="outline">Открыть полностью</Button>
              </Link>
            </>
          ) : (
            <p className="mt-4 text-[#4f424c]">Пока нет сохранённого результата — пройдите анкету.</p>
          )}
        </GlassPanel>

        <GlassPanel variant="functional">
          <p className="text-xs uppercase tracking-[0.2em] text-[#7b5d6b]">Тариф</p>
          <p className="mt-2 font-display text-2xl text-[#2f2530]">{plan}</p>
          <p className="mt-2 text-sm text-[#4f424c]">
            План из вашего профиля. Выбор тарифа можно изменить в любой момент.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="outline" type="button" onClick={() => setPaywall(true)}>
              Сменить тариф
            </Button>
            <Link to="/results">
              <Button variant="ghost" className="px-0">
                К матрице
              </Button>
            </Link>
          </div>
        </GlassPanel>
      </div>

      <GlassPanel variant="functional">
        <p className="text-xs uppercase tracking-[0.25em] text-[#7b5d6b]">Анкета</p>
        <h2 className="mt-2 font-display text-2xl text-[#2f2530]">Ваши ответы сейчас</h2>
        {quizRows.length === 0 ? (
          <p className="mt-4 text-sm text-[#4f424c]">Пройдите анкету — здесь появятся выбранные архетипы и визуальные шаги.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {quizRows.map((row) => (
              <li
                key={row.label}
                className="rounded-xl border border-white/60 bg-white/66 px-3 py-2 text-sm"
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#7b5d6b]">{row.label}</span>
                <p className="mt-1 font-medium text-[#2f2530]">{row.value}</p>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>

      <GlassPanel variant="functional">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl text-[#2f2530]">История образов</h2>
          <Link
            to="/blog"
            className="rounded-full border border-white/60 bg-gradient-to-b from-white/55 via-[#f8e7ef]/42 to-[#f3cede]/40 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-[#6a4d60] shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_8px_22px_rgba(214,146,174,0.2)] transition hover:-translate-y-0.5 hover:border-[#dfaac3]/65 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_26px_rgba(214,126,166,0.24)]"
          >
            Блог →
          </Link>
          {!isSupabaseConfigured ? (
            <span className="text-xs font-medium text-[#5c4552]">Облачное хранение недоступно — история только на этом устройстве</span>
          ) : null}
        </div>
        {histLoading ? (
          <p className="mt-6 text-sm text-taupe-muted">Загрузка…</p>
        ) : history.length === 0 ? (
          <p className="mt-6 text-sm text-taupe-muted">История появится после завершения анкеты.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            {history.map((h, i) => (
              <motion.li
                key={h.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <button
                  type="button"
                  onClick={() => openAnalysis(h)}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/60 bg-gradient-to-b from-white/55 via-[#f8e7ef]/36 to-[#f3cede]/34 px-4 py-3 text-left text-[#63495a] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(214,146,174,0.16)] transition hover:-translate-y-0.5 hover:translate-x-1 hover:border-[#dfaac3]/65 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_30px_rgba(214,126,166,0.24)]"
                >
                  <span>
                    {typeof h.result?.colorType === 'string' ? h.result.colorType : '—'} ·{' '}
                    {typeof h.result?.styleType === 'string' ? h.result.styleType : '—'}
                    {h.result.archetypePrimary
                      ? ` · ${ARCHETYPE_LABELS[h.result.archetypePrimary]?.title ?? 'Индивидуальный профиль'}`
                      : ''}
                  </span>
                  <span className="text-xs text-[#84667a]">
                    {new Date(h.created_at).toLocaleString()}
                  </span>
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </GlassPanel>

      <PaywallModal open={paywall} onClose={() => setPaywall(false)} />
    </div>
  )
}
