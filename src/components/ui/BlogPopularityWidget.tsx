import { motion, useMotionValueEvent, useSpring } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import {
  aggregateMyBlogStats,
  blogPopularityMood,
  computeBlogPopularityBreakdown,
} from '@/lib/blogPopularity'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { useAppStateStore } from '@/store/appStateStore'
import { useBlogFeedStore } from '@/store/blogFeedStore'
import { useQuizStore } from '@/store/quizStore'

type Props = {
  className?: string
  showHeader?: boolean
}

function clampPct(n: number) {
  if (Number.isNaN(n)) return 0
  return Math.min(100, Math.max(0, n))
}

export { blogPopularityMood }

export function BlogPopularityWidget({ className, showHeader = true }: Props) {
  const posts = useBlogFeedStore((s) => s.posts)
  const hasMatrix = useQuizStore((s) => Boolean(s.result))
  const growth = useAppStateStore((s) => s.blogWeeklyGrowth)
  const refreshTick = useAppStateStore((s) => s.refreshTick)
  const recalculateBlogMetrics = useAppStateStore((s) => s.recalculateBlogMetrics)

  useEffect(() => {
    recalculateBlogMetrics()
  }, [posts, hasMatrix, recalculateBlogMetrics])

  const breakdown = useMemo(() => {
    const { myPostCount, myPostsTotalLikes } = aggregateMyBlogStats(posts)
    return computeBlogPopularityBreakdown({ hasMatrix, myPostCount, myPostsTotalLikes })
  }, [posts, hasMatrix])

  const popularity = breakdown.total
  const mood = useMemo(() => blogPopularityMood(popularity), [popularity])
  const growthLabel =
    growth >= 0 ? `+${growth}% за неделю` : `${growth}% за неделю`

  const spring = useSpring(popularity, { stiffness: 48, damping: 24, mass: 0.9 })
  useEffect(() => {
    spring.set(popularity)
  }, [popularity, spring])

  const [displayPct, setDisplayPct] = useState(Math.round(popularity))
  useMotionValueEvent(spring, 'change', (v) => {
    setDisplayPct(Math.round(clampPct(v)))
  })

  const ringPct = clampPct(popularity)

  return (
    <GlassPanel
      variant="functional"
      className={`relative overflow-hidden border-white/55 ${className ?? ''}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle_at_1px_1px,#2a1a22_1px,transparent_0)] [background-size:12px_12px]"
        aria-hidden
      />
      <div className="pointer-events-none absolute -right-10 top-0 size-48 rounded-full bg-[radial-gradient(circle_at_40%_40%,rgba(214,140,170,0.42),transparent_65%)] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-12 left-0 size-44 rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(130,150,230,0.34),transparent_68%)] blur-3xl" />

      {showHeader ? (
        <p className="text-[10px] uppercase tracking-[0.32em] text-[#5c4152]">Популярность в блоге</p>
      ) : null}
      <h3 className="mt-1 font-display text-xl leading-tight text-[#1a1016]">Популярность блога</h3>
      <p className="mt-2 text-xs leading-relaxed text-[#3f2e38]">
        Считаем от анкеты и ваших публикаций: чем больше живого контента и отклика, тем заметнее вы в ленте.
      </p>

      <div className="relative mt-6 grid grid-cols-1 gap-5 sm:grid-cols-[1fr_minmax(0,210px)] sm:items-center">
        <div className="space-y-3">
          <MetricFlow
            label="Анкета и матрица"
            hint={hasMatrix ? 'стартовая доля охвата заложена' : 'пройдите анкету — появится стартовая доля охвата'}
            fill={breakdown.fillBase}
            tone="rose"
          />
          <MetricFlow
            label="Публикации"
            hint="каждый пост добавляет охват с насыщением"
            fill={breakdown.fillPosts}
            tone="violet"
          />
          <MetricFlow
            label="Отклик"
            hint="лайки по вашим постам"
            fill={breakdown.fillLikes}
            tone="sky"
          />
        </div>

        <motion.div
          key={refreshTick}
          className="relative mx-auto flex aspect-square w-full max-w-[210px] flex-col items-center justify-center"
          initial={{ scale: 0.94, opacity: 0.75, filter: 'blur(6px)' }}
          animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="relative grid size-[200px] place-items-center"
            style={{
              clipPath: 'polygon(50% 4%, 92% 28%, 92% 72%, 50% 96%, 8% 72%, 8% 28%)',
            }}
          >
            <div
              className="absolute inset-0 bg-gradient-to-br from-[#fce8f2]/95 via-[#e8dcf8]/80 to-[#d4ecfc]/75 opacity-95 shadow-[inset_0_0_40px_rgba(255,255,255,0.55)]"
              aria-hidden
            />
            <motion.div
              className="absolute inset-[10px] bg-[#1a1016]/[0.03]"
              style={{
                clipPath: 'polygon(50% 4%, 92% 28%, 92% 72%, 50% 96%, 8% 72%, 8% 28%)',
              }}
              animate={{ opacity: [0.4, 0.65, 0.4] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Спектральные волны — «сигнал» охвата */}
            <svg
              className="absolute inset-0 h-full w-full text-taupe/18"
              viewBox="0 0 200 200"
              preserveAspectRatio="none"
              aria-hidden
            >
              {[0, 1, 2].map((i) => (
                <motion.path
                  key={i}
                  d={`M0 ${80 + i * 18} Q 50 ${60 + i * 14} 100 ${78 + i * 16} T 200 ${72 + i * 20}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  initial={{ pathLength: 0, opacity: 0.2 }}
                  animate={{
                    pathLength: ringPct / 100,
                    opacity: 0.15 + (i + 1) * 0.12,
                  }}
                  transition={{ duration: 1.1 + i * 0.08, ease: 'easeOut' }}
                />
              ))}
            </svg>
            <div className="relative z-[1] flex flex-col items-center px-4 text-center">
              <span className="font-display text-[2.75rem] leading-none tabular-nums tracking-tight text-[#1a1016] drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                {displayPct}%
              </span>
              <span className="mt-2 max-w-[9rem] text-[9px] uppercase leading-snug tracking-[0.2em] text-[#5a3e4d]">
                {mood}
              </span>
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] leading-snug text-[#5c4552]">Волны показывают динамику охвата</p>
        </motion.div>
      </div>

      <p className="mt-5 text-center text-sm font-medium text-[#2f1f28]">{growthLabel}</p>
    </GlassPanel>
  )
}

function MetricFlow({
  label,
  hint,
  fill,
  tone,
}: {
  label: string
  hint: string
  fill: number
  tone: 'rose' | 'violet' | 'sky'
}) {
  const grad =
    tone === 'rose'
      ? 'from-[#f2b8d4]/95 via-[#e8a0c8]/75 to-transparent'
      : tone === 'violet'
        ? 'from-[#d0c0f5]/95 via-[#a898e8]/72 to-transparent'
        : 'from-[#b8e0fc]/95 via-[#88c8f0]/70 to-transparent'
  return (
    <div className="rounded-2xl border border-white/50 bg-white/28 px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2a1c24]">{label}</p>
        <span className="text-[10px] tabular-nums text-[#4a3540]">{Math.round(fill)}%</span>
      </div>
      <p className="mt-0.5 text-[10px] leading-snug text-[#4f3b46]">{hint}</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#1a1016]/12 ring-1 ring-[#fff]/40">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${grad}`}
          initial={false}
          animate={{ width: `${clampPct(fill)}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
      </div>
    </div>
  )
}
