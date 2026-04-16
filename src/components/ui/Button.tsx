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
      'border border-white/45 bg-[linear-gradient(165deg,rgba(255,255,255,0.34),rgba(243,222,232,0.26),rgba(165,91,122,0.2))] text-[#4a3440] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_14px_34px_rgba(132,74,99,0.2)]',
    ghost:
      'border border-taupe/15 bg-white/25 text-[#3d2c36] hover:border-taupe/25 hover:bg-white/40',
    outline:
      'border border-taupe/20 bg-[linear-gradient(160deg,rgba(255,255,255,0.55),rgba(252,245,248,0.42),rgba(236,210,224,0.35))] text-[#3d2c36] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_10px_28px_rgba(130,74,98,0.14)]',
    dark:
      'border border-white/46 bg-[linear-gradient(160deg,rgba(255,255,255,0.3),rgba(229,199,214,0.25),rgba(146,82,110,0.22))] text-[#4a3440] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_16px_36px_rgba(121,68,92,0.24)]',
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{
        filter: disabled || loading ? 'brightness(1)' : 'brightness(1.04)',
        boxShadow:
          disabled || loading
            ? undefined
            : '0 12px 24px rgba(132,74,99,0.16), 0 0 12px rgba(231,196,215,0.16), inset 0 1px 0 rgba(255,255,255,0.66)',
      }}
      whileTap={{
        filter: disabled || loading ? 'brightness(1)' : 'brightness(0.98)',
        borderRadius: disabled || loading ? '9999px' : '1.45rem',
      }}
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
