import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { InnovationAura } from '@/components/hero/InnovationAura'
import { PaywallModal } from '@/components/paywall/PaywallModal'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { ARCHETYPE_LABELS } from '@/lib/archetypeData'
import { summarizeQuizAnswers } from '@/lib/quizLabels'
import { saveAnalysis } from '@/lib/supabase'
import { KIBBE_TYPIQUE_DETAIL } from '@/lib/styleData'
import type { PlanTier } from '@/lib/types'
import { buildWildberriesLinks, linkLimitForPlan } from '@/lib/wildberries'
import { useAuthStore } from '@/store/authStore'
import { useQuizStore } from '@/store/quizStore'
import { useEffectivePlan, useSubscriptionStore } from '@/store/subscriptionStore'
import { buildStyleMatrix } from '@/lib/algorithm'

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
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const authLoading = useAuthStore((s) => s.loading)
  const initialized = useAuthStore((s) => s.initialized)
  const guestPlan = useSubscriptionStore((s) => s.guestPlan)
  const [paywall, setPaywall] = useState(false)
  const [saved, setSaved] = useState(false)
  const setResult = useQuizStore((s) => s.setResult)

  const normalizedResult = result ?? buildStyleMatrix(answers)

  const plan = useEffectivePlan(profile?.plan)
  const limit = linkLimitForPlan(plan)

  const links = useMemo(() => {
    if (!normalizedResult) return []
    return buildWildberriesLinks(normalizedResult.colorType, normalizedResult.styleType, limit)
  }, [normalizedResult, limit])

  const typage = normalizedResult ? KIBBE_TYPIQUE_DETAIL[normalizedResult.styleType] : null
  const expandedTypage = isExpandedTypagePlan(plan)

  useEffect(() => {
    if (!result) {
      setResult(normalizedResult)
    }
  }, [result, normalizedResult, setResult])

  useEffect(() => {
    const run = async () => {
      if (!user || !normalizedResult || saved) return
      const id = await saveAnalysis(user.id, normalizedResult, answers)
      if (id) setSaved(true)
    }
    void run()
  }, [user, normalizedResult, answers, saved])

  if (!normalizedResult) return null

  const authReady = initialized && !authLoading
  if (!authReady) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-taupe-muted">
        <span className="size-8 animate-spin rounded-full border-2 border-white/30 border-t-neon" />
        <span className="text-sm tracking-wide">Загрузка профиля…</span>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <GlassPanel glow className="border-white/25">
          <p className="text-xs uppercase tracking-[0.3em] text-neon">Шаг перед матрицей</p>
          <h1 className="mt-3 font-display text-3xl text-taupe">Регистрация обязательна</h1>
          <p className="mt-3 text-sm leading-relaxed text-taupe-muted">
            Чтобы увидеть матрицу и подборки, создайте аккаунт: укажите имя, email и пароль.
            На почту придёт письмо от Supabase для подтверждения адреса.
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

  const scores = normalizedResult.kibbeScores

  return (
    <div className="space-y-10">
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

        <GlassPanel className="border-white/25 bg-white/10 p-5 lg:sticky lg:top-28">
          <InnovationAura compact />
          <p className="mt-5 text-center text-[10px] uppercase tracking-[0.28em] text-white/50">Срез матрицы</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <span className="rounded-full border border-white/25 bg-white/[0.06] px-3 py-1.5 text-xs text-taupe">
              {normalizedResult.colorType}
            </span>
            <span className="rounded-full border border-white/25 bg-white/[0.06] px-3 py-1.5 text-xs text-taupe">
              {normalizedResult.styleType}
            </span>
          </div>
          {normalizedResult.archetypeNarrative ? (
            <p className="mt-4 text-center text-xs leading-relaxed text-taupe-muted">{normalizedResult.archetypeNarrative}</p>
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
          <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-white/45">Гардеробная нить</p>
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
                <span className="text-[10px] uppercase tracking-[0.18em] text-white/40">{row.label}</span>
                <p className="mt-1 font-medium text-taupe">{row.value}</p>
              </div>
            ))}
          </div>
        </GlassPanel>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel glow className="border-white/25">
          <p className="text-xs uppercase tracking-[0.2em] text-white/45">Цветотип</p>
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
          <p className="text-xs uppercase tracking-[0.2em] text-white/45">Типаж</p>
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
                <span className="text-white/45">{label}</span>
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
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">Осторожно</p>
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
                <span className="text-white/35">—</span>
                {x}
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>

      <GlassPanel glow className="border-white/50">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl text-taupe">Wildberries</h2>
            <p className="mt-1 text-sm text-taupe-muted">
              Динамические поисковые ссылки. Сейчас: {links.length} для тарифа {plan}
              {profile?.plan ? '' : ` · гость ${guestPlan}`}.
            </p>
          </div>
          <Button variant="outline" type="button" onClick={() => setPaywall(true)}>
            Улучшить тариф
          </Button>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {links.map((l, i) => (
            <motion.a
              key={l.id}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="group rounded-2xl border border-white/20 bg-white/10 px-4 py-3 shadow-sm backdrop-blur-md transition hover:border-neon/45 hover:bg-white/15 hover:shadow-[0_8px_28px_rgba(255,61,122,0.15)]"
            >
              <p className="text-xs uppercase tracking-[0.15em] text-white/45">{l.tag}</p>
              <p className="mt-1 text-sm text-taupe group-hover:text-neon">{l.label}</p>
              <p className="mt-2 text-[10px] text-taupe/35">wildberries.ru →</p>
            </motion.a>
          ))}
        </div>
      </GlassPanel>

      <PaywallModal open={paywall} onClose={() => setPaywall(false)} />
    </div>
  )
}
