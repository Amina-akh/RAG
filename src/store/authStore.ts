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

function buildLocalProfile(user: User): DbProfile {
  const fullName = (user.user_metadata as { full_name?: string } | undefined)?.full_name ?? null
  return {
    id: user.id,
    plan: 'starter',
    full_name: fullName,
    updated_at: new Date().toISOString(),
  }
}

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
  ) => Promise<{ error: string | null; needsEmailOtp: boolean }>
  verifySignupOtp: (
    email: string,
    token: string,
    fullName?: string,
    newsletter?: boolean,
  ) => Promise<{ error: string | null }>
  resendSignupOtp: (email: string) => Promise<{ error: string | null }>
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>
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
        if (!profile) {
          profile = buildLocalProfile(session.user)
        }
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
            if (!nextProfile) {
              nextProfile = buildLocalProfile(nextSession.user)
            }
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
    if (!supabase) return { error: 'Supabase не настроен', needsEmailOtp: false }
    const emailRedirectTo = `${window.location.origin}/auth?tab=verify`
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: {
          full_name: fullName ?? '',
          newsletter: Boolean(newsletter),
        },
      },
    })
    if (data.user) {
      await upsertProfile(
        data.user.id,
        data.user.email ?? '',
        fullName ?? null
      )
    }
    if (error) return { error: error.message, needsEmailOtp: false }
    const needsEmailOtp = Boolean(data.user && !data.session)
    if (data.session && data.user) {
      await upsertProfile(data.user.id, email, fullName ?? null)
      await get().refreshProfile()
    }
    return { error: null, needsEmailOtp }
  },

  verifySignupOtp: async (email, token, fullName, newsletter) => {
    if (!supabase) return { error: 'Supabase не настроен' }
    const clean = token.replace(/\s/g, '')
    let { data, error } = await supabase.auth.verifyOtp({
      email,
      token: clean,
      type: 'signup',
    })
    if (error) {
      const alt = await supabase.auth.verifyOtp({ email, token: clean, type: 'email' })
      error = alt.error
      data = alt.data
    }
    if (error) return { error: error.message }
    if (data.user) {
      await supabase.auth.updateUser({
        data: { full_name: fullName ?? '', newsletter: Boolean(newsletter) },
      })
      await upsertProfile(data.user.id, email, fullName ?? null)
    }
    await get().refreshProfile()
    return { error: null }
  },

  resendSignupOtp: async (email) => {
    if (!supabase) return { error: 'Supabase не настроен' }
    const emailRedirectTo = `${window.location.origin}/auth?tab=verify`
    const { error } = await supabase.auth.resend({ type: 'signup', email, options: { emailRedirectTo } })
    if (error) return { error: error.message }
    return { error: null }
  },

  requestPasswordReset: async (email) => {
    if (!supabase) return { error: 'Supabase не настроен' }
    const redirectTo = `${window.location.origin}/auth?tab=recovery`
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
    if (error) return { error: error.message }
    return { error: null }
  },

  updatePassword: async (newPassword) => {
    if (!supabase) return { error: 'Supabase не настроен' }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { error: error.message }
    return { error: null }
  },

  signOut: async () => {
    if (supabase) await supabase.auth.signOut()
    set({ user: null, session: null, profile: null })
  },

  refreshProfile: async () => {
    const user = get().user
    if (!user || !supabase) return
    let profile = await fetchProfile(user.id)
    if (!profile) {
      await upsertProfile(
        user.id,
        user.email ?? '',
        (user.user_metadata as { full_name?: string } | undefined)?.full_name,
      )
      profile = await fetchProfile(user.id)
    }
    set({ profile: profile ?? buildLocalProfile(user) })
  },

  setPlanLocal: (plan) =>
    set((s) => (s.profile ? { profile: { ...s.profile, plan } } : {})),
}))
