import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { PlanTier, QuizAnswers, StyleMatrix } from '@/lib/types'

const url = import.meta.env.VITE_SUPABASE_URL ?? ''
const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

export const isSupabaseConfigured = Boolean(url && key)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null

export type DbProfile = {
  id: string
  plan: PlanTier
  full_name: string | null
  updated_at?: string
}

export type DbAnalysis = {
  id: string
  user_id: string
  result: StyleMatrix
  quiz_snapshot: QuizAnswers
  created_at: string
}

export async function fetchProfile(userId: string): Promise<DbProfile | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('id, plan, full_name')
    .eq('id', userId)
    .maybeSingle()
  if (error) {
    console.error('fetchProfile', error)
    return null
  }
  return data as DbProfile | null
}

export async function upsertProfile(
  userId: string,
  email: string,
  fullName?: string | null,
): Promise<void> {
  if (!supabase) return
  await supabase.from('profiles').upsert(
    {
      id: userId,
      email,
      full_name: fullName ?? null,
      plan: 'starter',
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  )
}

export async function saveAnalysis(
  userId: string,
  result: StyleMatrix,
  quiz: QuizAnswers,
): Promise<string | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('style_analyses')
    .insert({
      user_id: userId,
      result,
      quiz_snapshot: quiz,
    })
    .select('id')
    .single()
  if (error) {
    console.error('saveAnalysis', error)
    return null
  }
  return data?.id ?? null
}

export async function listAnalyses(userId: string): Promise<DbAnalysis[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('style_analyses')
    .select('id, user_id, result, quiz_snapshot, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50)
  if (error) {
    console.error('listAnalyses', error)
    return []
  }
  return (data ?? []) as DbAnalysis[]
}

export async function updateProfilePlan(userId: string, plan: PlanTier): Promise<boolean> {
  if (!supabase) return false
  const { error } = await supabase
    .from('profiles')
    .update({ plan, updated_at: new Date().toISOString() })
    .eq('id', userId)
  if (error) {
    console.error('updateProfilePlan', error)
    return false
  }
  return true
}
