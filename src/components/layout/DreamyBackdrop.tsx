import { motion } from 'framer-motion'

const bubbles = [
  { size: 220, x: '4%', y: '10%', delay: 0, duration: 18 },
  { size: 140, x: '78%', y: '8%', delay: 1, duration: 22 },
  { size: 100, x: '58%', y: '48%', delay: 2, duration: 14 },
  { size: 160, x: '2%', y: '55%', delay: 0.5, duration: 19 },
  { size: 64, x: '90%', y: '36%', delay: 1.4, duration: 12 },
  { size: 120, x: '36%', y: '4%', delay: 2.2, duration: 16 },
  { size: 52, x: '18%', y: '78%', delay: 0.7, duration: 15 },
  { size: 88, x: '48%', y: '76%', delay: 1.8, duration: 20 },
]

const chrome = [
  { s: 28, x: '12%', y: '34%', d: 11 },
  { s: 18, x: '88%', y: '62%', d: 9 },
  { s: 22, x: '72%', y: '22%', d: 13 },
]

export function DreamyBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(255,140,160,0.12),transparent_55%)]" />

      {bubbles.map((b, i) => (
        <motion.div
          key={`b-${i}`}
          className="absolute rounded-full border border-white/15 bg-gradient-to-br from-white/14 via-white/5 to-neon/10 shadow-[0_12px_48px_rgba(255,80,120,0.08)] backdrop-blur-md"
          style={{ width: b.size, height: b.size, left: b.x, top: b.y }}
          animate={{
            y: [0, -20, 0, 14, 0],
            x: [0, 10, 0, -8, 0],
            opacity: [0.25, 0.42, 0.3, 0.38, 0.26],
            scale: [1, 1.04, 0.98, 1.02, 1],
          }}
          transition={{ duration: b.duration, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}
        />
      ))}

      {chrome.map((c, i) => (
        <motion.div
          key={`c-${i}`}
          className="absolute rounded-full bg-gradient-to-br from-white/50 via-white/15 to-white/5 shadow-[0_0_24px_rgba(255,255,255,0.12)]"
          style={{ width: c.s, height: c.s, left: c.x, top: c.y }}
          animate={{ y: [0, -12, 0], rotate: [0, 180, 360] }}
          transition={{ duration: c.d, repeat: Infinity, ease: 'linear' }}
        />
      ))}

      <motion.div
        className="absolute inset-x-0 bottom-0 h-[38vh] bg-gradient-to-t from-black/35 via-transparent to-transparent"
        animate={{ opacity: [0.5, 0.65, 0.5] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}
