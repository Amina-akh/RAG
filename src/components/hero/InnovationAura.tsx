import { motion } from 'framer-motion'

type Props = {
  /** Узкая колонка на странице результата */
  compact?: boolean
}

/**
 * Лёгкий «сигнал» вместо фигуры: конусный свет, орбиты и стеклянный диск —
 * намёк на матрицу стиля без телесного силуэта.
 */
export function InnovationAura({ compact }: Props) {
  const box = compact
    ? 'min-h-[min(40vh,320px)] max-w-[240px] py-6'
    : 'min-h-[min(56vh,480px)] max-w-[min(92vw,360px)] py-10'

  return (
    <div
      className={`relative mx-auto flex w-full items-center justify-center ${box}`}
      aria-hidden
    >
      <motion.div
        className="absolute inset-[6%] rounded-full opacity-[0.55] blur-[48px] md:blur-[56px]"
        style={{
          background:
            'conic-gradient(from 120deg, rgba(255,100,140,0.35), rgba(200,170,255,0.28), rgba(255,210,190,0.22), rgba(255,100,140,0.35))',
        }}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 56, repeat: Infinity, ease: 'linear' }}
      />

      <motion.div
        className="absolute inset-[18%] rounded-[46%] bg-gradient-to-b from-white/[0.14] via-white/[0.04] to-transparent blur-xl"
        animate={{ opacity: [0.5, 0.85, 0.5], scale: [1, 1.03, 1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative flex aspect-square w-[72%] max-w-[280px] items-center justify-center">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full text-white/25">
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '100px 100px' }}
          >
            <circle cx="100" cy="100" r="78" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 10" />
          </motion.g>
          <motion.g
            animate={{ rotate: -360 }}
            transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '100px 100px' }}
          >
            <circle
              cx="100"
              cy="100"
              r="62"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.35"
              strokeOpacity="0.65"
              strokeDasharray="1 14"
            />
          </motion.g>
          <motion.ellipse
            cx="100"
            cy="100"
            rx="92"
            ry="54"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.4"
            strokeOpacity="0.35"
            transform="rotate(-18 100 100)"
            animate={{ opacity: [0.2, 0.42, 0.2] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>

        <motion.div
          className="relative z-10 flex size-[46%] max-w-[132px] items-center justify-center rounded-full border border-white/30 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_60px_rgba(255,120,160,0.12)] backdrop-blur-md"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
        >
          <motion.span
            className="font-display text-[11px] font-medium uppercase tracking-[0.42em] text-white/55"
            animate={{ opacity: [0.45, 0.9, 0.45] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            IS
          </motion.span>
        </motion.div>

        <motion.div
          className="pointer-events-none absolute left-1/2 top-[8%] h-[42%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/25 to-transparent"
          animate={{ opacity: [0.2, 0.65, 0.2], scaleY: [0.85, 1, 0.85] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  )
}
