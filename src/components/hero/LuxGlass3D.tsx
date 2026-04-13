import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
}

export function LuxGlass3D({ children, className = '' }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 32, damping: 18, mass: 0.55 })
  const sy = useSpring(my, { stiffness: 32, damping: 18, mass: 0.55 })
  const rotateY = useTransform(sx, [-0.5, 0.5], [8, -8])
  const rotateX = useTransform(sy, [-0.5, 0.5], [-5, 5])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    }
    const leave = () => {
      mx.set(0)
      my.set(0)
    }
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
    return () => {
      el.removeEventListener('mousemove', move)
      el.removeEventListener('mouseleave', leave)
    }
  }, [mx, my])

  return (
    <div ref={root} className={`relative min-h-[min(52vh,520px)] touch-none [perspective:1200px] ${className}`}>
      <motion.div
        className="relative isolate h-full min-h-[inherit] will-change-transform"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          className="pointer-events-none absolute inset-[3%] rounded-[2rem] border border-white/20 bg-gradient-to-br from-white/12 via-white/5 to-neon/10 opacity-80 shadow-[0_32px_80px_rgba(0,0,0,0.2)] backdrop-blur-md"
          style={{ transform: 'translateZ(-48px) scale(1.06)' }}
        />
        <div
          className="pointer-events-none absolute inset-[5%] rounded-[1.95rem] border border-white/25 bg-white/10 backdrop-blur-sm"
          style={{ transform: 'translateZ(-26px) scale(1.03)' }}
        />
        <motion.div
          className="lux-hero-liquid relative flex min-h-[min(52vh,520px)] items-center justify-center overflow-hidden rounded-[1.9rem] border border-white/25 bg-gradient-to-b from-white/14 via-white/8 to-white/5 p-6 shadow-[0_36px_100px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-[32px] md:p-8"
          style={{ transform: 'translateZ(0px)' }}
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: [0.45, 0, 0.55, 1] }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-10%,rgba(255,255,255,0.2),transparent_55%)]" />
          <div className="relative z-[1] w-full">{children}</div>
        </motion.div>
      </motion.div>
    </div>
  )
}
