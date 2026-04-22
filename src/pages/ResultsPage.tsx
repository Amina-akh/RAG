import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaywallModal } from '@/components/paywall/PaywallModal'
import { Button } from '@/components/ui/Button'
import { DataFlow } from '@/components/ui/DataFlow'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { buildStyleMatrix, isQuizComplete } from '@/lib/algorithm'
import { ARCHETYPE_LABELS } from '@/lib/archetypeData'
import { summarizeQuizAnswers } from '@/lib/quizLabels'
import { isSupabaseConfigured, listAnalyses, saveAnalysis } from '@/lib/supabase'
import { KIBBE_TYPIQUE_DETAIL } from '@/lib/styleData'
import type { PlanTier, StyleMatrix } from '@/lib/types'
import { buildWildberriesLinks, linkLimitForPlan, WB_CATEGORY_ORDER } from '@/lib/wildberries'
import { useAppStateStore } from '@/store/appStateStore'
import { useAuthStore } from '@/store/authStore'
import { useQuizStore } from '@/store/quizStore'
import { useEffectivePlan, useSubscriptionStore } from '@/store/subscriptionStore'

function buildCloudSaveSignature(userId: string, matrix: StyleMatrix) {
  return `${userId}:${matrix.colorType}:${matrix.styleType}:${matrix.archetypePrimary ?? ''}:${matrix.archetypeSecondary ?? ''}`
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms)
    promise
      .then((value) => {
        clearTimeout(timer)
        resolve(value)
      })
      .catch((err) => {
        clearTimeout(timer)
        reject(err)
      })
  })
}

function isExpandedTypagePlan(plan: PlanTier): boolean {
  return (
    plan === 'monthly' ||
    plan === 'pro' ||
    plan === 'season_pack' ||
    plan === 'full_breakdown' ||
    plan === 'premium' ||
    plan === 'vip_60' ||
    plan === 'vip_150' ||
    plan === 'vip_stylist_month'
  )
}

export function ResultsPage() {
  const result = useQuizStore((s) => s.result)
  const answers = useQuizStore((s) => s.answers)
  const cloudSaveSignature = useQuizStore((s) => s.cloudSaveSignature)
  const mergeSession = useQuizStore((s) => s.mergeSession)
  const noteCloudSaved = useQuizStore((s) => s.noteCloudSaved)
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const guestPlan = useSubscriptionStore((s) => s.guestPlan)
  const lastUpdatedAt = useAppStateStore((s) => s.lastUpdatedAt)
  const refreshAll = useAppStateStore((s) => s.refreshAll)
  const [paywall, setPaywall] = useState(false)
  const [restoreLoading, setRestoreLoading] = useState(false)
  const setResult = useQuizStore((s) => s.setResult)
  const patchResult = useQuizStore((s) => s.patchResult)
  const [restoreDone, setRestoreDone] = useState(false)
  const bootRef = useRef(false)
  const TELEGRAM_UPSELL_LINK = 'https://t.me/raika_akh'

  const normalizedResult = useMemo(() => {
    if (result) return result
    if (isQuizComplete(answers)) return buildStyleMatrix(answers)
    return null
  }, [result, answers])

  const plan = useEffectivePlan(profile?.plan)
  const limit = linkLimitForPlan(plan)

  const links = useMemo(() => {
    if (!normalizedResult) return []
    return buildWildberriesLinks(normalizedResult.colorType, normalizedResult.styleType, limit)
  }, [normalizedResult, limit])

  const isFreePreviewPlan = plan === 'starter' || plan === 'free'
  const visibleLinks = useMemo(() => (isFreePreviewPlan ? links.slice(0, 1) : links), [isFreePreviewPlan, links])
  const lockedLinksCount = isFreePreviewPlan ? Math.max(links.length - visibleLinks.length, 0) : 0

  const wbByCategory = useMemo(() => {
    const map = new Map<string, typeof visibleLinks>()
    for (const l of visibleLinks) {
      map.set(l.tag, [...(map.get(l.tag) ?? []), l])
    }
    const order = WB_CATEGORY_ORDER as readonly string[]
    const head = order.filter((tag) => map.has(tag)).map((tag) => ({ tag, items: map.get(tag)! }))
    const restKeys = [...map.keys()].filter((k) => !order.includes(k))
    const tail = restKeys.map((tag) => ({ tag, items: map.get(tag)! }))
    return [...head, ...tail]
  }, [visibleLinks])

  const typage = normalizedResult ? KIBBE_TYPIQUE_DETAIL[normalizedResult.styleType] : null
  const expandedTypage = isExpandedTypagePlan(plan)
  const waitingCloud = Boolean(user && isSupabaseConfigured && !result && !restoreDone)
  const firstName = profile?.full_name?.trim()?.split(/\s+/)[0]

  const syncSource = lastUpdatedAt ?? normalizedResult?.lastSyncedAt
  const syncLabel = syncSource
    ? new Date(syncSource).toLocaleString('ru-RU', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'ещё не синхронизировали'

  const loadMatrixIfExists = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return false
    setRestoreLoading(true)
    try {
      const rows = await withTimeout(listAnalyses(user.id), 2500)
      const latest = rows[0]
      console.log('[ResultsPage] loadMatrixIfExists', {
        userId: user.id,
        rows: rows.length,
        hasLatest: Boolean(latest),
      })
      if (!latest) return false
      mergeSession({ result: latest.result, answers: latest.quiz_snapshot })
      useAppStateStore.getState().hydrateFromStyleMatrix(latest.result)
      console.log('[ResultsPage] matrix restored from cloud', { latestId: latest.id, result: latest.result })
      return true
    } catch {
      console.log('[ResultsPage] loadMatrixIfExists failed')
      return false
    } finally {
      setRestoreLoading(false)
    }
  }, [user, mergeSession])

  useEffect(() => {
    void loadMatrixIfExists()
  }, [loadMatrixIfExists])

  useEffect(() => {
    let alive = true
    void (async () => {
      if (result || !user || !isSupabaseConfigured) {
        if (alive) setRestoreDone(true)
        return
      }
      if (alive) setRestoreDone(false)
      try {
        await loadMatrixIfExists()
        if (!alive) return
      } catch {
        // fail-open: if cloud is slow/unavailable, continue with local matrix
      } finally {
        if (alive) setRestoreDone(true)
      }
    })()
    return () => {
      alive = false
    }
  }, [user, result, loadMatrixIfExists])

  useEffect(() => {
    console.log('[ResultsPage] matrix in state', {
      hasResult: Boolean(result),
      hasNormalizedResult: Boolean(normalizedResult),
      answersComplete: isQuizComplete(answers),
      waitingCloud,
      restoreDone,
    })
  }, [result, normalizedResult, answers, waitingCloud, restoreDone])

  useEffect(() => {
    if (!restoreDone || bootRef.current) return
    if (result) {
      bootRef.current = true
      return
    }
    if (!isQuizComplete(answers)) return
    setResult(buildStyleMatrix(answers))
    bootRef.current = true
  }, [restoreDone, result, answers, setResult])

  useEffect(() => {
    if (!result) return
    const app = useAppStateStore.getState()
    const need =
      result.coreEnergy == null ||
      result.coreBalance == null ||
      result.blogPopularityPct == null ||
      result.lastSyncedAt == null
    if (!need) return
    patchResult({
      coreEnergy: result.coreEnergy ?? app.coreEnergy,
      coreBalance: result.coreBalance ?? app.coreBalance,
      blogPopularityPct: result.blogPopularityPct ?? app.blogPopularity,
      blogWeeklyGrowthPct: result.blogWeeklyGrowthPct ?? app.blogWeeklyGrowth,
      lastSyncedAt: result.lastSyncedAt ?? app.lastUpdatedAt ?? new Date().toISOString(),
    })
  }, [result, patchResult])

  useEffect(() => {
    const run = async () => {
      if (!user || !normalizedResult) return
      const sig = buildCloudSaveSignature(user.id, normalizedResult)
      if (cloudSaveSignature === sig) return
      const id = await saveAnalysis(user.id, normalizedResult, answers)
      if (id) noteCloudSaved(sig)
    }
    void run()
  }, [user, normalizedResult, answers, cloudSaveSignature, noteCloudSaved])

  if (!user && !normalizedResult) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <GlassPanel variant="functional">
          <p className="text-xs uppercase tracking-[0.3em] text-[#7a5c6a]">Шаг перед матрицей</p>
          <h1 className="mt-3 font-display text-3xl text-[#2f2530]">Создайте аккаунт</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4d404a]">
            Создайте аккаунт, чтобы открыть свою матрицу и личный стиль.
            <br />
            Чтобы увидеть матрицу и подборки, создайте аккаунт: укажите имя, email и пароль.
            На почту придёт письмо со ссылкой для подтверждения адреса.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/auth?next=/results" className="flex-1">
              <Button variant="dark" className="w-full">
                Зарегистрироваться
              </Button>
            </Link>
            <Link to="/auth?next=/results&tab=login" className="flex-1">
              <Button variant="outline" className="w-full">
                Уже есть аккаунт
              </Button>
            </Link>
          </div>
        </GlassPanel>
      </div>
    )
  }

  if (!normalizedResult) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <GlassPanel variant="functional">
          <p className="text-xs uppercase tracking-[0.3em] text-[#7a5c6a]">Матрица пока пуста</p>
          <h1 className="mt-3 font-display text-3xl text-[#2f2530]">Пройдите анкету</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4d404a]">
            {waitingCloud
              ? 'Проверяем сохранённые данные. Если ничего не появится, нажмите «Перейти к анкете» и завершите её ещё раз.'
              : 'После анкеты здесь появится персональная матрица, подборки и рекомендации.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {user ? (
              <Button variant="outline" type="button" onClick={() => void loadMatrixIfExists()} loading={restoreLoading}>
                Открыть мою матрицу
              </Button>
            ) : null}
            <Link to="/quiz">
              <Button variant="dark">Перейти к анкете</Button>
            </Link>
          </div>
        </GlassPanel>
        <PaywallModal open={paywall} onClose={() => setPaywall(false)} />
      </div>
    )
  }

  const scores = normalizedResult.kibbeScores

  return (
    <div className="space-y-10">
      <section className="mb-10 space-y-6 rounded-3xl border border-white/35 bg-white/20 p-5 md:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#7d606d]">Раздел 1</p>
          <h2 className="mt-1 font-display text-3xl text-[#2f2530]">Матрица стиля</h2>
          <p className="mt-2 text-sm text-[#5f4d58]">
            {firstName
              ? `${firstName}, это ваш персональный стиль-профиль.`
              : 'Это ваш персональный стиль-профиль.'}
          </p>
          <p className="mt-1 text-sm text-[#5f4d58]">Матрица собрана на основе ваших параметров и предпочтений.</p>
          <p className="mt-1 text-sm text-[#4d404a]">Этот раздел показывает только ваш персональный профиль и рекомендации.</p>
          <p className="mt-1 text-xs text-[#7e6976]">Вы можете вернуться и изменить анкету в любой момент.</p>
        </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_280px] lg:items-start">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-neon">Матрица стиля</p>
            <h1 className="mt-2 font-display text-4xl text-taupe">Ваш профиль</h1>
            <p className="mt-2 max-w-xl text-taupe-muted">{normalizedResult.summary}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard">
              <Button variant="outline">В кабинет</Button>
            </Link>
            <Button variant="ghost" onClick={() => setPaywall(true)}>
              Тарифы
            </Button>
          </div>
        </div>

        <GlassPanel variant="functional" className="border-white/35 bg-white/18 py-4 backdrop-blur-xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs leading-relaxed text-[#4d404a]">
              <p>
                <span className="font-medium text-[#3a2f39]">Последнее обновление:</span> {syncLabel}
              </p>
              <p className="mt-1 text-[11px] text-[#6a5662]">
                Энергия {normalizedResult.coreEnergy ?? '—'}% · баланс {normalizedResult.coreBalance ?? '—'}%
              </p>
            </div>
            <Button variant="outline" type="button" className="shrink-0 border-white/55" onClick={() => refreshAll()}>
              Обновить состояние
            </Button>
          </div>
        </GlassPanel>

        <GlassPanel variant="functional" className="relative p-5 lg:sticky lg:top-28">
          <DataFlow className="opacity-45" />
          <div className="pointer-events-none absolute inset-x-8 top-10 mx-auto h-24 rounded-full bg-[radial-gradient(ellipse_at_50%_50%,rgba(200,130,170,0.2),transparent_72%)] blur-xl" />
          <p className="mt-5 text-center text-[10px] uppercase tracking-[0.28em] text-[#7d606d]">Срез матрицы</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <span className="rounded-full border border-white/70 bg-white/75 px-3 py-1.5 text-xs text-[#3a2f39]">
              {normalizedResult.colorType}
            </span>
            <span className="rounded-full border border-white/70 bg-white/75 px-3 py-1.5 text-xs text-[#3a2f39]">
              {normalizedResult.styleType}
            </span>
          </div>
          {normalizedResult.archetypeNarrative ? (
            <p className="mt-4 text-center text-xs leading-relaxed text-[#4d404a]">{normalizedResult.archetypeNarrative}</p>
          ) : null}
        </GlassPanel>
      </div>

      {normalizedResult.archetypePrimary ? (
        <GlassPanel glow>
          <p className="text-xs uppercase tracking-[0.25em] text-neon">Архетип и самоподача</p>
          <h2 className="mt-2 font-display text-3xl text-taupe">
            {ARCHETYPE_LABELS[normalizedResult.archetypePrimary].title}
            {normalizedResult.archetypeSecondary
              ? ` + ${ARCHETYPE_LABELS[normalizedResult.archetypeSecondary].title}`
              : ''}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-taupe-muted">
            {normalizedResult.archetypeNarrative}
          </p>
          <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-taupe-muted">Гардеробная нить</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {ARCHETYPE_LABELS[normalizedResult.archetypePrimary].wardrobe.map((w) => (
              <li
                key={w}
                className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-taupe"
              >
                {w}
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {summarizeQuizAnswers(answers).map((row) => (
              <div
                key={row.label}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs"
              >
                <span className="text-[10px] uppercase tracking-[0.18em] text-taupe-muted">{row.label}</span>
                <p className="mt-1 font-medium text-taupe">{row.value}</p>
              </div>
            ))}
          </div>
        </GlassPanel>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel glow className="border-white/25">
          <p className="text-xs uppercase tracking-[0.2em] text-taupe-muted">Цветотип</p>
          <p className="mt-2 font-display text-3xl text-taupe">{normalizedResult.colorType}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {normalizedResult.palette.map((hex) => (
              <span
                key={hex}
                title={hex}
                className="size-10 rounded-2xl border border-white/50 shadow-inner ring-1 ring-white/30"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="border-white/25">
          <p className="text-xs uppercase tracking-[0.2em] text-taupe-muted">Типаж</p>
          <p className="mt-2 font-display text-3xl text-taupe">{normalizedResult.styleType}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {(
              [
                ['Dramatic', scores.dramatic],
                ['Romantic', scores.romantic],
                ['Classic', scores.classic],
                ['Natural', scores.natural],
              ] as const
            ).map(([label, val]) => (
              <div
                key={label}
                className="rounded-xl border border-white/15 bg-white/8 px-3 py-2 backdrop-blur-sm"
              >
                <span className="text-taupe-muted">{label}</span>
                <span className="ml-2 font-medium text-taupe">{val}</span>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>

      {typage ? (
        <GlassPanel className="border-white/20">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <h2 className="font-display text-2xl text-taupe">{typage.title}</h2>
            {!expandedTypage ? (
              <Button variant="outline" type="button" className="shrink-0" onClick={() => setPaywall(true)}>
                Развернуть с подпиской
              </Button>
            ) : null}
          </div>
          <ul className="mt-4 space-y-2 text-sm text-taupe-muted">
            {typage.lines.slice(0, expandedTypage ? typage.lines.length : 1).map((line) => (
              <li key={line} className="flex gap-2">
                <span className="text-neon">✓</span>
                {line}
              </li>
            ))}
          </ul>
          {expandedTypage ? (
            <ul className="mt-4 space-y-2 border-t border-white/20 pt-4 text-sm text-taupe-muted">
              <p className="text-xs uppercase tracking-[0.2em] text-taupe-muted">Осторожно</p>
              {typage.avoidLines.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="text-taupe/35">—</span>
                  {line}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-taupe-muted">
              Остальные подсказки по типажу и больше ссылок — в подписке или старших тарифах.
            </p>
          )}
        </GlassPanel>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel>
          <h2 className="font-display text-xl text-taupe">Рекомендуем</h2>
          <ul className="mt-4 space-y-2 text-sm text-taupe-muted">
            {normalizedResult.recommendedStyles.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="text-neon">✓</span>
                {x}
              </li>
            ))}
          </ul>
        </GlassPanel>
        <GlassPanel>
          <h2 className="font-display text-xl text-taupe">Осторожно</h2>
          <ul className="mt-4 space-y-2 text-sm text-taupe-muted">
            {normalizedResult.forbiddenStyles.map((x) => (
              <li key={x} className="flex gap-2">
                <span className="text-taupe-muted">—</span>
                {x}
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>

      </section>

      <section className="mt-12 space-y-4 rounded-3xl border border-white/35 bg-white/14 p-5 opacity-90 md:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-[#7d606d]">Раздел 2</p>
          <h2 className="mt-1 text-xl font-semibold text-[#2f2530]">Готовые образы под Ваш тип</h2>
          <p className="mt-1 font-display text-2xl text-[#2f2530]">Готовые образы и ссылки</p>
          <p className="mt-1 text-sm text-[#4d404a]">
            Этот блок отдельный от матрицы: он подбирает ссылки на основе вашего профиля. Бесплатно доступен 1 образ, остальные открываются после оплаты тарифа.
          </p>
        </div>
      <GlassPanel variant="functional" className="relative border-white/55">
        <DataFlow className="opacity-35" />
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl text-[#2f2530]">Wildberries</h2>
            <p className="mt-1 text-sm text-[#4d404a]">
              Прямые ссылки на карточки товаров по категориям. Показано: {visibleLinks.length} из лимита тарифа {plan}
              {profile?.plan ? '' : ` · гость ${guestPlan}`}. На бесплатном плане доступен только 1 образ.
            </p>
          </div>
          <Button variant="outline" type="button" onClick={() => setPaywall(true)}>
            Улучшить тариф
          </Button>
        </div>
        <div className="mt-8 space-y-8">
          {wbByCategory.map((group, gi) => (
            <div key={group.tag}>
              <p className="mb-3 text-xs uppercase tracking-[0.28em] text-[#7d606d]">{group.tag}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {group.items.map((l, i) => (
                  <motion.a
                    key={l.id}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: gi * 0.06 + i * 0.03 }}
                    className="group rounded-2xl border border-white/65 bg-white/72 px-4 py-3 shadow-sm backdrop-blur-md transition hover:border-[#c496ae] hover:bg-white/85 hover:shadow-[0_10px_28px_rgba(145,85,110,0.16)]"
                  >
                    <p className="text-xs uppercase tracking-[0.15em] text-[#7d606d]">{l.tag}</p>
                    <p className="mt-1 text-sm text-[#2f2530] group-hover:text-[#4d3f49]">{l.label}</p>
                    <p className="mt-2 text-[10px] text-taupe/40">wildberries.ru →</p>
                  </motion.a>
                ))}
              </div>
            </div>
          ))}
        </div>
        {lockedLinksCount > 0 ? (
          <div className="mt-8 rounded-2xl border border-[#d6b0c3]/60 bg-white/80 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-[#7d606d]">Ограничение бесплатного плана</p>
            <p className="mt-2 text-sm text-[#4d404a]">
              Вы уже видите 1 бесплатный образ. Ещё {lockedLinksCount} ссылок откроются после оплаты тарифа.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button variant="dark" type="button" onClick={() => setPaywall(true)}>
                Выбрать тариф
              </Button>
              <a href={TELEGRAM_UPSELL_LINK} target="_blank" rel="noreferrer">
                <Button variant="outline" type="button">
                  Написать в Telegram
                </Button>
              </a>
              <Link to="/blog">
                <Button variant="ghost" type="button">
                  Перейти в блог
                </Button>
              </Link>
            </div>
          </div>
        ) : null}
      </GlassPanel>
      </section>

      <PaywallModal open={paywall} onClose={() => setPaywall(false)} />
    </div>
  )
}
