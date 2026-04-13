import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlanTier } from '@/lib/types'

interface SubState {
  guestPlan: PlanTier
  setGuestPlan: (p: PlanTier) => void
}

export const useSubscriptionStore = create<SubState>()(
  persist(
    (set) => ({
      guestPlan: 'starter',
      setGuestPlan: (p) => set({ guestPlan: p }),
    }),
    { name: 'silhouette-plan' },
  ),
)

export function useEffectivePlan(profilePlan: PlanTier | undefined): PlanTier {
  const guest = useSubscriptionStore((s) => s.guestPlan)
  return profilePlan ?? guest
}
