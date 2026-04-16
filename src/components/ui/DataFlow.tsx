import { motion } from 'framer-motion'

type Props = {
  className?: string
}

/**
 * Soft animated connector lines for "data flow" feel.
 */
export function DataFlow({ className = '' }: Props) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <svg viewBox="0 0 100 100" className="h-full w-full opacity-70">
        <defs>
          <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(189,130,157,0.0)" />
            <stop offset="45%" stopColor="rgba(189,130,157,0.5)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
          </linearGradient>
        </defs>
        <motion.path
          d="M -10 20 C 22 10, 36 40, 110 26"
          stroke="url(#flowGradient)"
          strokeWidth="0.8"
          fill="none"
          strokeLinecap="round"
          animate={{ pathLength: [0.1, 1, 0.1], opacity: [0.2, 0.7, 0.2] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.path
          d="M -10 64 C 28 42, 64 78, 110 56"
          stroke="url(#flowGradient)"
          strokeWidth="0.8"
          fill="none"
          strokeLinecap="round"
          animate={{ pathLength: [0.1, 1, 0.1], opacity: [0.15, 0.62, 0.15] }}
          transition={{ duration: 8.6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        />
      </svg>
    </div>
  )
}
