import { clsx } from 'clsx'
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import type { MouseEvent, ReactNode } from 'react'
import { useRef } from 'react'

type Props = {
  children: ReactNode
  className?: string
  glow?: boolean
  variant?: 'light' | 'vip' | 'cosmic' | 'raspberry' | 'functional'
}

export function GlassPanel({ children, className, glow, variant = 'cosmic' }: Props) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const rotateX = useMotionValue(0)
  const rotateY = useMotionValue(0)
  const springX = useSpring(rotateX, { stiffness: 220, damping: 18, mass: 0.45 })
  const springY = useSpring(rotateY, { stiffness: 220, damping: 18, mass: 0.45 })
  const lightX = useMotionValue(50)
  const lightY = useMotionValue(50)
  const dynamicLight = useMotionTemplate`radial-gradient(140px circle at ${lightX}% ${lightY}%, rgba(255,255,255,0.28), rgba(255,255,255,0.04) 45%, transparent 72%)`

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = panelRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const maxTilt = 6
    rotateY.set((px - 0.5) * maxTilt * 2)
    rotateX.set((0.5 - py) * maxTilt * 2)
    lightX.set(px * 100)
    lightY.set(py * 100)
  }

  const resetTilt = () => {
    rotateX.set(0)
    rotateY.set(0)
    lightX.set(50)
    lightY.set(50)
  }

  const base =
    variant === 'vip'
      ? 'rounded-[2rem] border border-white/12 bg-vip-surface p-6 text-cream shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl'
      : variant === 'functional'
        ? 'rounded-[2rem] border border-[#ffffff4f] bg-[linear-gradient(170deg,rgba(255,255,255,0.62),rgba(245,235,241,0.56),rgba(223,197,211,0.48))] p-6 text-[#2f2530] shadow-[inset_0_1px_0_rgba(255,255,255,0.75),inset_0_0_30px_rgba(171,105,133,0.08),0_16px_36px_rgba(110,77,96,0.14)] backdrop-blur-[20px]'
      : variant === 'light'
        ? 'rounded-[2rem] border border-white/36 bg-[linear-gradient(155deg,rgba(255,255,255,0.26),rgba(244,228,236,0.18),rgba(164,87,120,0.13))] p-6 text-[#3b2e37] shadow-[inset_0_1px_0_rgba(255,255,255,0.62),inset_0_0_42px_rgba(174,96,131,0.08),0_20px_44px_rgba(121,67,90,0.15)] backdrop-blur-[26px]'
        : variant === 'raspberry'
          ? 'rounded-[2rem] border border-white/34 bg-[linear-gradient(160deg,rgba(255,255,255,0.38),rgba(245,230,237,0.28),rgba(166,89,121,0.22))] p-6 text-taupe shadow-[inset_0_1px_0_rgba(255,255,255,0.62),inset_0_0_54px_rgba(168,91,124,0.16),0_22px_52px_rgba(122,67,93,0.2)] backdrop-blur-[30px]'
          : 'rounded-[2rem] border border-white/33 bg-[linear-gradient(160deg,rgba(255,255,255,0.36),rgba(245,232,238,0.24),rgba(158,86,117,0.18))] p-6 text-taupe shadow-[inset_0_1px_0_rgba(255,255,255,0.58),inset_0_0_48px_rgba(171,92,126,0.12),0_24px_60px_rgba(122,67,92,0.18)] backdrop-blur-[28px]'

  return (
    <motion.div
      ref={panelRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      transition={{ type: 'spring', stiffness: 220, damping: 24, mass: 0.5 }}
      style={{ transformStyle: 'preserve-3d', rotateX: springX, rotateY: springY }}
      className={clsx(
        base,
        'relative overflow-hidden will-change-transform before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-br before:from-white/20 before:via-transparent before:to-white/6 before:opacity-60',
        variant === 'raspberry' &&
          'before:from-white/28 before:to-raspberry/12 shadow-[0_0_0_1px_rgba(168,91,124,0.1),0_14px_40px_rgba(128,71,97,0.2)]',
        variant === 'functional' &&
          'before:from-white/36 before:to-[#b8809a]/10',
        glow &&
          variant !== 'vip' &&
          variant !== 'raspberry' &&
          'border-white/40 shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_0_22px_rgba(234,200,218,0.22)]',
        glow && variant === 'raspberry' && 'border-white/45 shadow-[0_0_24px_rgba(233,199,218,0.24)]',
        glow && variant === 'functional' && 'shadow-[0_0_20px_rgba(198,162,181,0.16)]',
        glow && variant === 'vip' && 'ring-1 ring-white/15',
        className,
      )}
    >
      <motion.div className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: dynamicLight }} />
      <div className="relative z-[1]">{children}</div>
    </motion.div>
  )
}
