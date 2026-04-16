import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  aggregateMyBlogStats,
  computeBlogPopularityBreakdown,
  estimateWeeklyGrowthPercent,
} from '@/lib/blogPopularity'
import { ME_USER_ID } from '@/lib/socialFeed'
import type { StyleMatrix } from '@/lib/types'
import { useBlogFeedStore } from '@/store/blogFeedStore'
import { useQuizStore } from '@/store/quizStore'

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

interface AppState {
  coreEnergy: number
  coreBalance: number
  blogPopularity: number
  blogWeeklyGrowth: number
  lastUpdatedAt: string | null
  refreshTick: number
  /** Пересчёт охвата блога из анкеты, числа ваших постов и лайков (без случайных чисел). */
  recalculateBlogMetrics: () => void
  /** Обновить метрики и синхронизировать с матрицей (кнопка «Обновить состояние»). */
  refreshAll: () => void
  hydrateFromStyleMatrix: (m: StyleMatrix) => void
}

export const useAppStateStore = create<AppState>()(
  persist(
    (set, get) => ({
      coreEnergy: 72,
      coreBalance: 64,
      blogPopularity: 0,
      blogWeeklyGrowth: 0,
      lastUpdatedAt: null,
      refreshTick: 0,

      recalculateBlogMetrics: () => {
        const hasMatrix = Boolean(useQuizStore.getState().result)
        const posts = useBlogFeedStore.getState().posts
        const { myPostCount, myPostsTotalLikes } = aggregateMyBlogStats(posts)
        const breakdown = computeBlogPopularityBreakdown({
          hasMatrix,
          myPostCount,
          myPostsTotalLikes,
        })
        const mine = posts.filter((p) => p.authorId === ME_USER_ID)
        const growth = estimateWeeklyGrowthPercent(mine)
        const now = new Date().toISOString()
        set({
          blogPopularity: breakdown.total,
          blogWeeklyGrowth: growth,
          lastUpdatedAt: now,
          refreshTick: get().refreshTick + 1,
        })
        const q = useQuizStore.getState()
        if (q.result) {
          q.patchResult({
            blogPopularityPct: breakdown.total,
            blogWeeklyGrowthPct: growth,
            lastSyncedAt: now,
          })
        }
      },

      refreshAll: () => {
        const s = get()
        const hasMatrix = Boolean(useQuizStore.getState().result)
        const posts = useBlogFeedStore.getState().posts
        const { myPostCount, myPostsTotalLikes } = aggregateMyBlogStats(posts)
        const breakdown = computeBlogPopularityBreakdown({
          hasMatrix,
          myPostCount,
          myPostsTotalLikes,
        })
        const mine = posts.filter((p) => p.authorId === ME_USER_ID)
        const growth = estimateWeeklyGrowthPercent(mine)
        const nextEnergy = clamp(s.coreEnergy + (Math.random() * 4 - 2), 22, 96)
        const nextBalance = clamp(s.coreBalance + (Math.random() * 4 - 2), 22, 96)
        const now = new Date().toISOString()
        set({
          blogPopularity: breakdown.total,
          blogWeeklyGrowth: growth,
          coreEnergy: Math.round(nextEnergy),
          coreBalance: Math.round(nextBalance),
          lastUpdatedAt: now,
          refreshTick: s.refreshTick + 1,
        })
        const q = useQuizStore.getState()
        if (q.result) {
          q.patchResult({
            coreEnergy: Math.round(nextEnergy),
            coreBalance: Math.round(nextBalance),
            blogPopularityPct: breakdown.total,
            blogWeeklyGrowthPct: growth,
            lastSyncedAt: now,
          })
        }
      },

      hydrateFromStyleMatrix: (m) => {
        set({
          coreEnergy: m.coreEnergy ?? get().coreEnergy,
          coreBalance: m.coreBalance ?? get().coreBalance,
          blogPopularity: m.blogPopularityPct ?? get().blogPopularity,
          blogWeeklyGrowth: m.blogWeeklyGrowthPct ?? get().blogWeeklyGrowth,
          lastUpdatedAt: m.lastSyncedAt ?? get().lastUpdatedAt,
        })
      },
    }),
    {
      name: 'ideal-silhouette-app-state-v1',
      partialize: (s) => ({
        coreEnergy: s.coreEnergy,
        coreBalance: s.coreBalance,
        blogPopularity: s.blogPopularity,
        blogWeeklyGrowth: s.blogWeeklyGrowth,
        lastUpdatedAt: s.lastUpdatedAt,
      }),
    },
  ),
)
