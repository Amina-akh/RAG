import { clsx } from 'clsx'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import type { MouseEvent, ReactNode } from 'react'
import { useRef } from 'react'

type Props = {
  children: ReactNode
  className?: string
  glow?: boolean
  variant?: 'light' | 'vip' | 'cosmic'
}

export function GlassPanel({ children, className, glow, variant = 'cosmic' }: Props) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const springX = useSpring(rotateX, { stiffness: 220, damping: 18, mass: 0.45 })
  const springY = useSpring(rotateY, { stiffness: 220, damping: 18, mass: 0.45 })

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = panelRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const maxTilt = 6
    rotateY.set((px - 0.5) * maxTilt * 2)
    rotateX.set((0.5 - py) * maxTilt * 2)
  }

  const resetTilt = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  const base =
    variant === 'vip'
      ? 'rounded-[2rem] border border-white/12 bg-vip-surface p-6 text-cream shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl'
      : variant === 'light'
        ? 'rounded-[2rem] border border-white/50 bg-white/35 p-6 text-taupe shadow-[0_24px_56px_rgba(0,0,0,0.12)] backdrop-blur-2xl'
        : 'rounded-[2rem] border border-white/18 bg-white/8 p-6 text-taupe shadow-[0_28px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl'

  return (
    <motion.div
      ref={panelRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      whileHover={{ scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      style={{ transformStyle: 'preserve-3d', rotateX: springX, rotateY: springY }}
      className={clsx(
        base,
        'relative overflow-hidden will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-br before:from-white/14 before:via-transparent before:to-neon/5 before:opacity-50',
        glow &&
          variant !== 'vip' &&
          'border-white/25 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_0_40px_rgba(255,61,122,0.12)]',
        glow && variant === 'vip' && 'ring-1 ring-white/15',
        className,
      )}
    >
      <div className="relative z-[1]">{children}</div>
    </motion.div>
  )
}
