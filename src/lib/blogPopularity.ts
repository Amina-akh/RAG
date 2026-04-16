import { ME_USER_ID } from '@/lib/socialFeed'
import type { SocialPost } from '@/lib/socialFeed'

const MAX_BASE = 16
const MAX_POSTS_CONTRIB = 52
const MAX_LIKES_CONTRIB = 32

/** База после анкеты — ориентир 15–18 % (фиксируем 16 %). */
export function matrixBasePercent(hasMatrix: boolean): number {
  return hasMatrix ? MAX_BASE : 0
}

/** Вклад публикаций: первый пост заметно поднимает охват, дальше — с насыщением. */
export function postsContributionPercent(myPostCount: number): number {
  if (myPostCount <= 0) return 0
  let sum = 0
  for (let i = 0; i < myPostCount; i++) {
    sum += 9.2 * Math.exp(-i * 0.33)
  }
  return Math.min(MAX_POSTS_CONTRIB, Math.round(sum))
}

export function likesContributionPercent(myPostsTotalLikes: number): number {
  return Math.min(MAX_LIKES_CONTRIB, Math.floor(myPostsTotalLikes / 2.5))
}

export function computeBlogPopularityTotal(input: {
  hasMatrix: boolean
  myPostCount: number
  myPostsTotalLikes: number
}): number {
  const { hasMatrix, myPostCount, myPostsTotalLikes } = input
  const base = matrixBasePercent(hasMatrix)
  const posts = postsContributionPercent(myPostCount)
  const likes = likesContributionPercent(myPostsTotalLikes)
  return Math.min(100, base + posts + likes)
}

export function computeBlogPopularityBreakdown(input: {
  hasMatrix: boolean
  myPostCount: number
  myPostsTotalLikes: number
}) {
  const base = matrixBasePercent(input.hasMatrix)
  const posts = postsContributionPercent(input.myPostCount)
  const likes = likesContributionPercent(input.myPostsTotalLikes)
  const total = Math.min(100, base + posts + likes)
  return {
    total,
    base,
    posts,
    likes,
    fillBase: MAX_BASE > 0 ? Math.min(100, (base / MAX_BASE) * 100) : 0,
    fillPosts: MAX_POSTS_CONTRIB > 0 ? Math.min(100, (posts / MAX_POSTS_CONTRIB) * 100) : 0,
    fillLikes: MAX_LIKES_CONTRIB > 0 ? Math.min(100, (likes / MAX_LIKES_CONTRIB) * 100) : 0,
  }
}

export function aggregateMyBlogStats(posts: SocialPost[]) {
  const mine = posts.filter((p) => p.authorId === ME_USER_ID)
  const myPostCount = mine.length
  const myPostsTotalLikes = mine.reduce((s, p) => s + p.likes, 0)
  return { myPostCount, myPostsTotalLikes }
}

const MS_DAY = 24 * 60 * 60 * 1000
const MS_WEEK = 7 * MS_DAY

export function blogPopularityMood(pct: number): string {
  if (pct <= 30) return 'начало пути'
  if (pct <= 60) return 'идёт рост'
  if (pct <= 80) return 'вы привлекаете внимание'
  return 'сильное влияние'
}

export function estimateWeeklyGrowthPercent(myPosts: SocialPost[]): number {
  const now = Date.now()
  const inLastWeek = myPosts.filter((p) => {
    const t = now - new Date(p.createdAt).getTime()
    return t >= 0 && t <= MS_WEEK
  }).length
  const inPrevWeek = myPosts.filter((p) => {
    const t = now - new Date(p.createdAt).getTime()
    return t > MS_WEEK && t <= 2 * MS_WEEK
  }).length
  if (inLastWeek === 0 && inPrevWeek === 0) return 0
  if (inPrevWeek === 0) return Math.min(22, 4 + inLastWeek * 3.2)
  const velocity = ((inLastWeek - inPrevWeek) / inPrevWeek) * 100
  return Math.max(-12, Math.min(24, Number((velocity * 0.12).toFixed(1))))
}
