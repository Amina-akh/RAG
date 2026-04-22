import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { INITIAL_SOCIAL_POSTS } from '@/lib/socialFeed'
import type { SocialPost } from '@/lib/socialFeed'

type BlogFeedState = {
  posts: SocialPost[]
  myNickname: string
  setPosts: (updater: (prev: SocialPost[]) => SocialPost[]) => void
  setMyNickname: (nickname: string) => void
}

export const useBlogFeedStore = create<BlogFeedState>()(
  persist(
    (set) => ({
      posts: INITIAL_SOCIAL_POSTS,
      myNickname: 'Вы',
      setPosts: (updater) => set((s) => ({ posts: updater(s.posts) })),
      setMyNickname: (nickname) => set({ myNickname: nickname }),
    }),
    { name: 'ideal-silhouette-blog-feed-v1' },
  ),
)
