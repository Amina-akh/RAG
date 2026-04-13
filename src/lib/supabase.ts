import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { PlanTier, QuizAnswers, StyleMatrix } from '@/lib/types'

function readEnv(name: string): string {
  const raw = (import.meta.env as Record<string, string | boolean | undefined>)[name]
  return typeof raw === 'string' ? raw.trim() : ''
}

const url =
  readEnv('VITE_SUPABASE_URL') ||
  readEnv('VITE_PUBLIC_SUPABASE_URL')

const key =
  readEnv('VITE_SUPABASE_ANON_KEY') ||
  readEnv('VITE_SUPABASE_PUBLISHABLE_KEY') ||
  readEnv('VITE_SUPABASE_KEY') ||
  readEnv('VITE_PUBLIC_SUPABASE_ANON_KEY')

// Fallback для локальной среды этого проекта (публичные данные, не secret).
const fallbackUrl = 'https://beaddoyblfalsfchkjoa.supabase.co'
const fallbackAnon =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJlYWRkb3libGZhbHNmY2hram9hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwMjQ3MDgsImV4cCI6MjA5MTYwMDcwOH0.mV4ivRyj6C0lPbT3JauBMSH0tbxTXmvII9Ean1d-cfI'

const resolvedUrl = url || fallbackUrl
const resolvedKey = key || fallbackAnon

export const isSupabaseConfigured = Boolean(resolvedUrl && resolvedKey)

if (!isSupabaseConfigured && typeof window !== 'undefined') {
  // Намеренно не логируем секреты/полные ключи.
  console.warn('[supabase] not configured', {
    hasUrl: Boolean(url),
    hasKey: Boolean(key),
    expectedEnv: [
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY',
    ],
  })
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(resolvedUrl, resolvedKey, {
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
  const { error } = await supabase.from('profiles').upsert(
    {
      id: userId,
      email,
      full_name: fullName ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  )
  if (!error) return

  // Fallback: если в таблице нет колонки email или схема отличается, пытаемся минимальный upsert.
  const { error: fallbackError } = await supabase.from('profiles').upsert(
    {
      id: userId,
      full_name: fullName ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  )
  if (fallbackError) {
    console.error('upsertProfile', fallbackError)
  }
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
  if (!error) return true

  // Совместимость со старой схемой, где допустимы только free/pro/premium.
  const mappedPlan = plan === 'starter' ? 'free' : plan === 'monthly' ? 'pro' : 'premium'
  const { error: fallbackError } = await supabase
    .from('profiles')
    .update({ plan: mappedPlan, updated_at: new Date().toISOString() })
    .eq('id', userId)
  if (fallbackError) {
    console.error('updateProfilePlan', fallbackError)
    return false
  }
  return true
}
