import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'

type Panel = 'login' | 'register' | 'forgot' | 'verify' | 'recovery'

export function AuthPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const nextPath = searchParams.get('next') ?? '/dashboard'
  const tab = searchParams.get('tab')

  const signIn = useAuthStore((s) => s.signIn)
  const signUp = useAuthStore((s) => s.signUp)
  const verifySignupOtp = useAuthStore((s) => s.verifySignupOtp)
  const resendSignupOtp = useAuthStore((s) => s.resendSignupOtp)
  const requestPasswordReset = useAuthStore((s) => s.requestPasswordReset)
  const updatePassword = useAuthStore((s) => s.updatePassword)
  const [panel, setPanel] = useState<Panel>(() => {
    if (tab === 'forgot') return 'forgot'
    if (tab === 'recovery') return 'recovery'
    if (tab === 'register') return 'register'
    return 'login'
  })
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [newsletter, setNewsletter] = useState(true)

  useEffect(() => {
    if (tab === 'forgot') setPanel('forgot')
    else if (tab === 'recovery') setPanel('recovery')
    else if (tab === 'register') setPanel('register')
    else setPanel('login')
  }, [tab])

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setPanel('recovery')
        setSearchParams({ tab: 'recovery' }, { replace: true })
      }
    })
    return () => data.subscription.unsubscribe()
  }, [setSearchParams])

  const goTab = (p: Panel) => {
    setPanel(p)
    setError(null)
    setInfo(null)
    const t =
      p === 'login'
        ? 'login'
        : p === 'register'
          ? 'register'
          : p === 'forgot'
            ? 'forgot'
            : p === 'recovery'
              ? 'recovery'
              : 'register'
    setSearchParams({ tab: t }, { replace: true })
  }

  const onSubmitLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setLoading(true)
    const { error: err } = await signIn(email, password)
    setLoading(false)
    if (err) {
      setError(err)
      return
    }
    navigate(nextPath, { replace: true })
  }

  const onSubmitRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    if (!fullName.trim()) {
      setError('Укажите имя')
      return
    }
    setLoading(true)
    const { error: err, needsEmailOtp } = await signUp(email, password, fullName.trim(), newsletter)
    setLoading(false)
    if (err) {
      setError(err)
      return
    }
    if (needsEmailOtp) {
      setPanel('verify')
      setInfo('На email отправлен код подтверждения. Введите код из письма.')
      return
    }
    navigate(nextPath, { replace: true })
  }

  const onSubmitVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    if (!otp.trim()) {
      setError('Введите код из письма')
      return
    }
    setLoading(true)
    const { error: err } = await verifySignupOtp(email, otp, fullName.trim(), newsletter)
    setLoading(false)
    if (err) {
      setError(err)
      return
    }
    navigate(nextPath, { replace: true })
  }

  const onResend = async () => {
    setError(null)
    setInfo(null)
    if (!email.trim()) {
      setError('Укажите email')
      return
    }
    setLoading(true)
    const { error: err } = await resendSignupOtp(email.trim())
    setLoading(false)
    if (err) setError(err)
    else setInfo('Код отправлен повторно.')
  }

  const onSubmitForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setLoading(true)
    const { error: err } = await requestPasswordReset(email.trim())
    setLoading(false)
    if (err) {
      setError(err)
      return
    }
    setInfo('Проверьте почту: мы отправили ссылку для восстановления пароля.')
  }

  const onSubmitRecovery = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    if (password.length < 6) {
      setError('Пароль должен быть не короче 6 символов')
      return
    }
    if (password !== password2) {
      setError('Пароли не совпадают')
      return
    }
    setLoading(true)
    const { error: err } = await updatePassword(password)
    setLoading(false)
    if (err) {
      setError(err)
      return
    }
    setInfo('Пароль обновлён. Переходим в кабинет…')
    setTimeout(() => navigate(nextPath, { replace: true }), 700)
  }

  const title =
    panel === 'login'
      ? 'Вход'
      : panel === 'register'
        ? 'Регистрация'
        : panel === 'forgot'
          ? 'Восстановление пароля'
          : panel === 'verify'
            ? 'Подтверждение email'
            : 'Новый пароль'

  return (
    <div className="mx-auto max-w-md">
      <GlassPanel variant="raspberry" glow className="border-white/30">
        <p className="text-xs uppercase tracking-[0.3em] text-raspberry-deep">Доступ</p>
        <h1 className="mt-2 font-display text-3xl text-taupe">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-taupe-muted">
          {!isSupabaseConfigured
            ? 'Сейчас вход и регистрация недоступны — обратитесь в поддержку или попробуйте позже.'
            : 'Укажите email и пароль: матрица и ответы анкеты сохранятся в вашем аккаунте.'}
        </p>

        {panel === 'verify' || panel === 'forgot' || panel === 'recovery' ? null : (
          <div className="mt-6 flex rounded-full border border-white/30 bg-white/10 p-1 backdrop-blur-md">
            <button
              type="button"
              className={`flex-1 rounded-full py-2 text-sm transition hover:-translate-y-0.5 hover:translate-x-1 ${
                panel === 'login'
                  ? 'bg-gradient-to-b from-white/90 via-[#f8e7ef]/70 to-[#f3cede]/65 text-[#604255] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_22px_rgba(214,126,166,0.22)]'
                  : 'text-taupe-muted'
              }`}
              onClick={() => goTab('login')}
            >
              Вход
            </button>
            <button
              type="button"
              className={`flex-1 rounded-full py-2 text-sm transition hover:-translate-y-0.5 hover:translate-x-1 ${
                panel === 'register'
                  ? 'bg-gradient-to-b from-white/90 via-[#f8e7ef]/70 to-[#f3cede]/65 text-[#604255] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_22px_rgba(214,126,166,0.22)]'
                  : 'text-taupe-muted'
              }`}
              onClick={() => goTab('register')}
            >
              Регистрация
            </button>
          </div>
        )}

        {panel === 'login' ? (
          <form onSubmit={onSubmitLogin} className="mt-8 space-y-4">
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
                autoComplete="current-password"
              />
            </label>
            <button
              type="button"
              className="text-xs text-accent-rose transition hover:translate-x-1 hover:underline"
              onClick={() => goTab('forgot')}
            >
              Не получается войти? Восстановить пароль
            </button>
            {error ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-800/80">
                {error}
              </motion.p>
            ) : null}
            <Button type="submit" variant="dark" className="w-full" loading={loading}>
              Войти
            </Button>
          </form>
        ) : null}

        {panel === 'register' ? (
          <form onSubmit={onSubmitRegister} className="mt-8 space-y-4">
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
                autoComplete="new-password"
              />
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-left text-sm text-taupe-muted">
              <input
                type="checkbox"
                checked={newsletter}
                onChange={(e) => setNewsletter(e.target.checked)}
                className="mt-1 size-4 rounded border-white/40 text-neon focus:ring-neon/40"
              />
              <span>Хочу получать рассылку: новые статьи в блоге, обновления анкеты и вдохновение по стилю.</span>
            </label>
            <p className="text-xs text-taupe-muted/90">
              После регистрации отправим код на email для подтверждения аккаунта.
            </p>
            {error ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-800/80">
                {error}
              </motion.p>
            ) : null}
            {info ? <p className="text-sm text-emerald-700/90">{info}</p> : null}
            <Button type="submit" variant="dark" className="w-full" loading={loading}>
              Создать аккаунт
            </Button>
          </form>
        ) : null}

        {panel === 'verify' ? (
          <form onSubmit={onSubmitVerify} className="mt-8 space-y-4">
            <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
              />
            </label>
            <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
              Код из письма
              <input
                type="text"
                inputMode="text"
                autoComplete="one-time-code"
                placeholder="код из письма"
                value={otp}
                onChange={(e) => setOtp(e.target.value.trim())}
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 font-mono text-lg text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
              />
            </label>
            {error ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-800/80">
                {error}
              </motion.p>
            ) : null}
            {info ? <p className="text-sm text-emerald-700/90">{info}</p> : null}
            <Button type="submit" variant="dark" className="w-full" loading={loading}>
              Подтвердить и войти
            </Button>
            <button
              type="button"
              className="w-full text-center text-xs text-accent-rose transition hover:translate-x-1 hover:underline"
              onClick={() => void onResend()}
            >
              Отправить код ещё раз
            </button>
            <button
              type="button"
              className="w-full text-center text-xs text-taupe-muted transition hover:translate-x-1 hover:text-taupe"
              onClick={() => goTab('login')}
            >
              Я подтвердила по ссылке в письме
            </button>
          </form>
        ) : null}

        {panel === 'forgot' ? (
          <form onSubmit={onSubmitForgot} className="mt-8 space-y-4">
            <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
              Email аккаунта
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
              />
            </label>
            {error ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-800/80">
                {error}
              </motion.p>
            ) : null}
            {info ? <p className="text-sm text-emerald-700/90">{info}</p> : null}
            <Button type="submit" variant="dark" className="w-full" loading={loading}>
              Отправить ссылку восстановления
            </Button>
            <button
              type="button"
              className="w-full text-center text-xs text-taupe-muted transition hover:translate-x-1 hover:text-taupe"
              onClick={() => goTab('login')}
            >
              Назад ко входу
            </button>
          </form>
        ) : null}

        {panel === 'recovery' ? (
          <form onSubmit={onSubmitRecovery} className="mt-8 space-y-4">
            <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
              Новый пароль
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
              />
            </label>
            <label className="block text-left text-xs uppercase tracking-[0.15em] text-taupe-muted">
              Повторите пароль
              <input
                type="password"
                required
                minLength={6}
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/40 bg-white/85 px-4 py-3 text-ink shadow-inner outline-none backdrop-blur-sm focus:border-neon/50"
              />
            </label>
            {error ? (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-red-800/80">
                {error}
              </motion.p>
            ) : null}
            {info ? <p className="text-sm text-emerald-700/90">{info}</p> : null}
            <Button type="submit" variant="dark" className="w-full" loading={loading}>
              Сохранить пароль
            </Button>
          </form>
        ) : null}

        <p className="mt-6 text-center text-sm text-taupe-muted">
          <Link to="/" className="text-accent-rose underline-offset-4 hover:underline">
            На главную
          </Link>
        </p>
      </GlassPanel>
    </div>
  )
}
