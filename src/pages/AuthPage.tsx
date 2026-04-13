import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { useAuthStore } from '@/store/authStore'

export function AuthPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const nextPath = searchParams.get('next') ?? '/dashboard'
  const tab = searchParams.get('tab')

  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)
  const [mode, setMode] = useState<'login' | 'register'>(tab === 'login' ? 'login' : 'register')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [newsletter, setNewsletter] = useState(true)

  useEffect(() => {
    if (tab === 'login') setMode('login')
  }, [tab])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (mode === 'register' && !fullName.trim()) {
      setError('Укажите имя')
      return
    }
    setLoading(true)
    const { error: err } =
      mode === 'login'
        ? await signIn(email, password)
        : await signUp(email, password, fullName.trim(), newsletter)
    setLoading(false)
    if (err) {
      setError(err)
      return
    }
    navigate(nextPath, { replace: true })
  }

  return (
    <div className="mx-auto max-w-md">
      <GlassPanel glow className="border-white/50">
        <p className="text-xs uppercase tracking-[0.3em] text-accent-rose">Доступ</p>
        <h1 className="mt-2 font-display text-3xl text-taupe">
          {mode === 'login' ? 'Вход' : 'Регистрация'}
        </h1>
        <p className="mt-2 text-sm text-taupe-muted">
          {nextPath.startsWith('/results')
            ? 'После регистрации откроются матрица и подборки. На почту придёт письмо Supabase для подтверждения email.'
            : 'Сохраняйте матрицу и историю анализов в облаке Supabase.'}
        </p>

        <div className="mt-6 flex rounded-full border border-white/25 bg-white/10 p-1 backdrop-blur-md">
          <button
            type="button"
            className={`flex-1 rounded-full py-2 text-sm transition ${
              mode === 'login' ? 'bg-white/90 text-ink shadow-sm' : 'text-white/50'
            }`}
            onClick={() => setMode('login')}
          >
            Вход
          </button>
          <button
            type="button"
            className={`flex-1 rounded-full py-2 text-sm transition ${
              mode === 'register' ? 'bg-white/90 text-ink shadow-sm' : 'text-white/50'
            }`}
            onClick={() => setMode('register')}
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          {mode === 'register' ? (
            <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
              Имя
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
                autoComplete="name"
                placeholder="Как к вам обращаться"
              />
            </label>
          ) : null}
          <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
              autoComplete="email"
            />
          </label>
          <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
            Пароль
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </label>
          {mode === 'register' ? (
            <label className="flex cursor-pointer items-start gap-3 text-left text-sm text-taupe-muted">
              <input
                type="checkbox"
                checked={newsletter}
                onChange={(e) => setNewsletter(e.target.checked)}
                className="mt-1 size-4 rounded border-white/40 text-neon focus:ring-neon/40"
              />
              <span>Хочу получать рассылку: новые статьи в блоге, обновления анкеты и вдохновение по стилю.</span>
            </label>
          ) : null}
          {error ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-red-800/80"
            >
              {error}
            </motion.p>
          ) : null}
          <Button type="submit" variant="dark" className="w-full" loading={loading}>
            {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-taupe-muted">
          <Link to="/" className="text-accent-rose underline-offset-4 hover:underline">
            На главную
          </Link>
        </p>
      </GlassPanel>
    </div>
  )
}
