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
    ? 'min-h-[min(36vh,300px)] max-w-[240px] py-5'
    : 'min-h-[min(52vh,440px)] max-w-[min(92vw,360px)] py-8'

  return (
    <div
      className={`relative mx-auto flex w-full items-center justify-center ${box}`}
      aria-hidden
    >
      <motion.div
        className="absolute inset-[4%] rounded-full opacity-[0.7] blur-[52px] md:blur-[64px]"
        style={{
          background:
            'conic-gradient(from 140deg, rgba(179,103,136,0.34), rgba(233,203,219,0.26), rgba(203,132,162,0.24), rgba(179,103,136,0.34))',
        }}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 56, repeat: Infinity, ease: 'linear' }}
      />

      <div className="relative flex aspect-square w-[72%] max-w-[280px] items-center justify-center">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full text-raspberry/22">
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
          className="relative z-10 size-[54%] max-w-[150px] rounded-[44%] bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.42),rgba(227,191,209,0.26)_42%,rgba(186,123,151,0.16)_72%,rgba(186,123,151,0.04)_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),inset_0_0_36px_rgba(186,112,145,0.14),0_0_42px_rgba(217,173,197,0.22)] backdrop-blur-xl"
          animate={{
            y: [0, -6, 0, 4, 0],
            scale: [1, 1.03, 0.99, 1.02, 1],
            borderRadius: ['42% 58% 49% 51% / 51% 45% 55% 49%', '54% 46% 57% 43% / 46% 60% 40% 54%', '42% 58% 49% 51% / 51% 45% 55% 49%'],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
        />

        <motion.div
          className="pointer-events-none absolute left-1/2 top-[8%] h-[42%] w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/25 to-transparent"
          animate={{ opacity: [0.2, 0.65, 0.2], scaleY: [0.85, 1, 0.85] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>
  )
}
