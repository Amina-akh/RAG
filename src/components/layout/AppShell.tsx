import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DreamyBackdrop } from '@/components/layout/DreamyBackdrop'
import { useAuthStore } from '@/store/authStore'

const links = [
  { to: '/', label: 'Главная' },
  { to: '/quiz', label: 'Анкета' },
  { to: '/results', label: 'Матрица' },
  { to: '/blog', label: 'Блог' },
  { to: '/dashboard', label: 'Кабинет' },
]

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)

  return (
    <div className="relative min-h-svh overflow-x-hidden text-taupe">
      <DreamyBackdrop />
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-4 md:pt-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-[1.25rem] border border-white/70 bg-white/58 px-4 py-3 shadow-[0_12px_38px_rgba(214,161,183,0.16),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl md:rounded-[1.5rem] md:px-6 md:py-3.5">
          <Link to="/" className="group flex flex-col gap-0.5">
            <span className="font-display text-lg font-semibold tracking-tight text-taupe md:text-xl">
              Идеальный силуэт
            </span>
            <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-taupe-muted">
              archetype lab
            </span>
          </Link>
          <nav className="flex max-w-[48vw] items-center gap-0.5 overflow-x-auto md:max-w-none md:gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={clsx(
                  'shrink-0 rounded-full px-2.5 py-2 text-[11px] font-medium tracking-wide text-taupe-muted transition hover:bg-white/70 hover:text-taupe md:px-3.5 md:text-sm',
                  location.pathname === l.to &&
                    'bg-white/90 text-taupe shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]',
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 md:gap-3">
            {user ? (
              <span className="hidden max-w-[120px] truncate text-[10px] text-taupe-muted sm:inline md:text-xs">
                {user.email}
              </span>
            ) : null}
            <Link
              to={user ? '/dashboard' : '/auth'}
              className="rounded-full border border-accent-rose/40 bg-gradient-to-b from-[#f7dce5] via-[#f2c8d8] to-[#eeb6cb] px-3 py-2 text-[11px] font-semibold tracking-wide text-[#5e4050] shadow-[0_10px_28px_rgba(210,140,170,0.22)] transition hover:brightness-[1.03] md:px-4 md:text-sm"
            >
              {user ? 'Кабинет' : 'Войти'}
            </Link>
          </div>
        </div>
      </header>
      <main className="relative z-0 mx-auto max-w-6xl px-5 pb-28 pt-[5.75rem] text-taupe md:px-6 md:pt-24">
        {children}
      </main>
    </div>
  )
}
