import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { INITIAL_SOCIAL_POSTS } from '@/lib/socialFeed'
import type { SocialPost } from '@/lib/socialFeed'

type BlogFeedState = {
  posts: SocialPost[]
  setPosts: (updater: (prev: SocialPost[]) => SocialPost[]) => void
}

export const useBlogFeedStore = create<BlogFeedState>()(
  persist(
    (set) => ({
      posts: INITIAL_SOCIAL_POSTS,
      setPosts: (updater) => set((s) => ({ posts: updater(s.posts) })),
    }),
    { name: 'ideal-silhouette-blog-feed-v1' },
  ),
)
