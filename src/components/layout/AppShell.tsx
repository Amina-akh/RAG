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
      <header className="safe-pad-x fixed inset-x-0 top-0 z-50 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-4 md:pt-4">
        <div className="glass-ios mx-auto flex w-full max-w-[430px] items-center justify-between rounded-[1.55rem] px-4 py-2.5 text-[#4a3742] md:max-w-6xl md:rounded-[1.7rem] md:px-6 md:py-3.5">
          <Link to="/" className="group flex flex-col gap-0.5">
            <span className="font-display text-lg font-semibold tracking-tight text-[#4f3846] md:text-xl">
              Идеальный силуэт
            </span>
            <span className="text-[9px] font-medium uppercase tracking-[0.28em] text-[#7a5a6a]">
              archetype lab
            </span>
          </Link>
          <nav className="hidden max-w-[48vw] items-center gap-0.5 overflow-x-auto md:flex md:max-w-none md:gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={clsx(
                  'shrink-0 rounded-full px-2.5 py-2 text-[11px] font-medium tracking-wide text-[#6d5260] transition hover:bg-white/28 hover:text-[#4a3442] md:px-3.5 md:text-sm',
                  location.pathname === l.to &&
                    'bg-white/36 text-[#4a3442] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]',
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 md:gap-3">
            {user ? (
              <span className="hidden max-w-[120px] truncate text-[10px] text-[#7a5a6a] sm:inline md:text-xs">
                {user.email}
              </span>
            ) : null}
            <Link
              to={user ? '/dashboard' : '/auth'}
              className="rounded-full border border-white/45 bg-[linear-gradient(165deg,rgba(255,255,255,0.34),rgba(231,201,217,0.28),rgba(169,95,127,0.2))] px-3 py-2 text-[11px] font-semibold tracking-wide text-[#4b3542] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_10px_24px_rgba(129,74,99,0.18)] transition hover:brightness-105 md:px-4 md:text-sm"
            >
              {user ? 'Кабинет' : 'Войти'}
            </Link>
          </div>
        </div>
      </header>
      <main className="safe-pad-x relative z-0 mx-auto w-full max-w-[430px] pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[6.2rem] text-taupe md:max-w-[1180px] md:px-6 md:pb-28 md:pt-24">
        <div className="md:glass-ios md:rounded-[2rem] md:px-6 md:py-7 lg:px-8 lg:py-8">{children}</div>
      </main>
      <nav className="safe-pad-x fixed inset-x-0 bottom-0 z-50 pb-[max(0.7rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="glass-ios mx-auto flex max-w-[430px] items-center justify-between rounded-[1.25rem] px-2 py-1.5">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={clsx(
                'flex-1 rounded-xl px-1 py-2 text-center text-[11px] font-medium text-[#6f5361] transition',
                location.pathname === l.to &&
                  'bg-white/38 text-[#4a3442] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]',
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}
