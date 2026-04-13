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
    'inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium tracking-[0.12em] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-rose/50 disabled:opacity-40'
  const styles: Record<Variant, string> = {
    primary:
      'border border-white/50 bg-gradient-to-b from-white/90 via-champagne to-sand-deep/40 text-taupe shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_12px_40px_rgba(180,140,120,0.15)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_16px_48px_rgba(180,140,120,0.22)]',
    ghost:
      'border border-transparent bg-transparent text-taupe-muted hover:border-white/30 hover:bg-white/25',
    outline:
      'border border-white/45 bg-white/15 text-taupe backdrop-blur-md hover:border-accent/40 hover:bg-white/35',
    dark:
      'border border-ink/10 bg-ink text-white shadow-[0_16px_40px_rgba(0,0,0,0.25)] hover:bg-ink/90',
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{
        scale: disabled || loading ? 1 : 1.02,
        boxShadow:
          variant === 'primary' && !disabled && !loading
            ? '0 0 28px rgba(232, 200, 200, 0.45), inset 0 1px 0 rgba(255,255,255,0.9)'
            : variant === 'dark' && !disabled && !loading
              ? '0 0 32px rgba(255, 77, 141, 0.25)'
              : undefined,
      }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      className={clsx(base, styles[variant], className)}
      disabled={disabled || loading}
    >
      {loading ? (
        <span className="inline-block size-4 animate-spin rounded-full border-2 border-taupe/25 border-t-accent" />
      ) : (
        children
      )}
    </motion.button>
  )
}
