import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.7, filter: 'blur(14px)', clipPath: 'inset(2% 0% 1% 0% round 24px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)', clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
      exit={{ opacity: 0.65, filter: 'blur(12px)', clipPath: 'inset(1% 0% 2% 0% round 20px)' }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className="w-full"
    >
      {children}
    </motion.div>
  )
}
