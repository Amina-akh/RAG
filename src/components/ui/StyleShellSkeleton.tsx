import { motion } from 'framer-motion'
import { GlassPanel } from '@/components/ui/GlassPanel'

export function StyleShellSkeleton({ label }: { label?: string }) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <div className="h-3 w-32 animate-pulse rounded-full bg-white/35" />
          <div className="h-10 w-56 max-w-full animate-pulse rounded-xl bg-white/40" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded-lg bg-white/30" />
          <div className="h-4 w-[80%] max-w-lg animate-pulse rounded-lg bg-white/25" />
        </div>
        <div className="flex gap-3">
          <div className="h-11 w-28 animate-pulse rounded-2xl bg-white/35" />
          <div className="h-11 w-24 animate-pulse rounded-2xl bg-white/28" />
        </div>
      </div>

      {label ? (
        <p className="text-xs text-taupe-muted/80">{label}</p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassPanel variant="functional" className="min-h-[180px] border-white/45">
            <div className="h-3 w-24 animate-pulse rounded-full bg-white/40" />
            <div className="mt-4 h-8 w-40 animate-pulse rounded-lg bg-white/35" />
            <div className="mt-6 flex flex-wrap gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="size-10 animate-pulse rounded-2xl bg-white/30" />
              ))}
            </div>
          </GlassPanel>
          <GlassPanel variant="functional" className="min-h-[180px] border-white/45">
            <div className="h-3 w-20 animate-pulse rounded-full bg-white/40" />
            <div className="mt-4 h-8 w-36 animate-pulse rounded-lg bg-white/35" />
            <div className="mt-6 grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-white/28" />
              ))}
            </div>
          </GlassPanel>
        </div>
        <GlassPanel variant="functional" className="min-h-[220px] border-white/45 lg:sticky lg:top-28">
          <div className="mx-auto mt-2 h-24 w-24 animate-pulse rounded-full bg-white/35" />
          <div className="mx-auto mt-6 h-3 w-28 animate-pulse rounded-full bg-white/30" />
          <div className="mx-auto mt-3 flex justify-center gap-2">
            <div className="h-8 w-20 animate-pulse rounded-full bg-white/32" />
            <div className="h-8 w-20 animate-pulse rounded-full bg-white/32" />
          </div>
        </GlassPanel>
      </div>

      <motion.div
        className="h-1 w-full max-w-md rounded-full bg-gradient-to-r from-transparent via-white/35 to-transparent"
        animate={{ opacity: [0.35, 0.85, 0.35] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}
