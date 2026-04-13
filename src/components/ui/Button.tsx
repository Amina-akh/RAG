import { clsx } from 'clsx'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

type Variant = 'primary' | 'ghost' | 'outline' | 'dark'

type Props = {
  children: ReactNode
  variant?: Variant
  loading?: boolean
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit'
  onClick?: () => void
}

export function Button({
  children,
  className,
  variant = 'primary',
  loading,
  disabled,
  type = 'button',
  onClick,
}: Props) {
  const base =
    'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-8 py-3.5 text-sm font-medium tracking-[0.12em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-rose/45 disabled:opacity-40 disabled:transform-none'
  const styles: Record<Variant, string> = {
    primary:
      'border border-white/60 bg-gradient-to-b from-white/70 via-[#f8e6ee]/65 to-[#f3d4e1]/60 text-[#674a5c] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_30px_rgba(222,150,182,0.22)]',
    ghost:
      'border border-transparent bg-transparent text-taupe-muted hover:border-white/30 hover:bg-white/25',
    outline:
      'border border-white/60 bg-white/30 text-[#6a4d60] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_24px_rgba(214,152,180,0.18)]',
    dark:
      'border border-[#dca6be]/65 bg-gradient-to-b from-[#fbeaf1]/85 via-[#f6d7e5]/80 to-[#efbed3]/78 text-[#5f4054] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_34px_rgba(214,126,166,0.28)]',
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{
        scale: disabled || loading ? 1 : 1.015,
        y: disabled || loading ? 0 : -2,
        x: disabled || loading ? 0 : 3,
        rotateX: disabled || loading ? 0 : -3,
        rotateY: disabled || loading ? 0 : 2,
        boxShadow: disabled || loading ? undefined : '0 16px 36px rgba(214,126,166,0.28), inset 0 1px 0 rgba(255,255,255,0.92)',
      }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      style={{ transformStyle: 'preserve-3d' }}
      className={clsx(base, styles[variant], className)}
      disabled={disabled || loading}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-[-30%] w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent"
        initial={{ x: '-140%', opacity: 0.15 }}
        whileHover={disabled || loading ? undefined : { x: '340%', opacity: 0.55 }}
        transition={{ duration: 0.85, ease: 'easeOut' }}
      />
      {loading ? (
        <span className="inline-block size-4 animate-spin rounded-full border-2 border-taupe/25 border-t-accent" />
      ) : (
        <span className="relative z-[1]">{children}</span>
      )}
    </motion.button>
  )
}
