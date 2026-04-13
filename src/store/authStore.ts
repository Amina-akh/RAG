import type { Session, User } from '@supabase/supabase-js'
import { create } from 'zustand'
import {
  fetchProfile,
  isSupabaseConfigured,
  supabase,
  upsertProfile,
  type DbProfile,
} from '@/lib/supabase'
import type { PlanTier } from '@/lib/types'

let authSubscription: { unsubscribe: () => void } | undefined

interface AuthState {
  user: User | null
  session: Session | null
  profile: DbProfile | null
  loading: boolean
  initialized: boolean
  init: () => Promise<void>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (
    email: string,
    password: string,
    fullName?: string,
    newsletter?: boolean,
  ) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  setPlanLocal: (plan: PlanTier) => void
  teardownAuthListener: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  loading: true,
  initialized: false,

  init: async () => {
    if (!isSupabaseConfigured || !supabase) {
      set({ loading: false, initialized: true })
      return
    }

    const { data: sessionPayload } = await supabase.auth.getSession()
    const session = sessionPayload.session
    let profile: DbProfile | null = null
    if (session?.user) {
      profile = await fetchProfile(session.user.id)
      if (!profile) {
        await upsertProfile(
          session.user.id,
          session.user.email ?? '',
          (session.user.user_metadata as { full_name?: string } | undefined)?.full_name,
        )
        profile = await fetchProfile(session.user.id)
      }
    }

    set({
      session,
      user: session?.user ?? null,
      profile,
      loading: false,
      initialized: true,
    })

    authSubscription?.unsubscribe()
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void (async () => {
        let nextProfile: DbProfile | null = null
        if (nextSession?.user) {
          nextProfile = await fetchProfile(nextSession.user.id)
          if (!nextProfile) {
            await upsertProfile(
              nextSession.user.id,
              nextSession.user.email ?? '',
              (nextSession.user.user_metadata as { full_name?: string } | undefined)?.full_name,
            )
            nextProfile = await fetchProfile(nextSession.user.id)
          }
        }
        set({
          session: nextSession,
          user: nextSession?.user ?? null,
          profile: nextProfile,
        })
      })()
    })
    authSubscription = authListener.subscription
  },

  teardownAuthListener: () => {
    authSubscription?.unsubscribe()
    authSubscription = undefined
  },

  signIn: async (email, password) => {
    if (!supabase) return { error: 'Supabase не настроен' }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    await get().refreshProfile()
    return { error: null }
  },

  signUp: async (email, password, fullName, newsletter) => {
    if (!supabase) return { error: 'Supabase не настроен' }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName ?? '',
          newsletter: Boolean(newsletter),
        },
      },
    })
    if (error) return { error: error.message }
    if (data.user) await upsertProfile(data.user.id, email, fullName ?? null)
    await get().refreshProfile()
    return { error: null }
  },

  signOut: async () => {
    if (supabase) await supabase.auth.signOut()
    set({ user: null, session: null, profile: null })
  },

  refreshProfile: async () => {
    const uid = get().user?.id
    if (!uid || !supabase) return
    const profile = await fetchProfile(uid)
    set({ profile })
  },

  setPlanLocal: (plan) =>
    set((s) => (s.profile ? { profile: { ...s.profile, plan } } : {})),
}))
