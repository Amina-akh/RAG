import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { updateProfilePlan } from '@/lib/supabase'
import type { PlanTier } from '@/lib/types'
import { useAuthStore } from '@/store/authStore'
import { useSubscriptionStore } from '@/store/subscriptionStore'

type Props = {
  open: boolean
  onClose: () => void
  onSelect?: (plan: PlanTier) => void
}

type Tier = {
  id: PlanTier
  name: string
  price: string
  perks: string[]
  highlight?: boolean
  section: 'digital' | 'vip'
}

const tiers: Tier[] = [
  {
    id: 'starter',
    section: 'digital',
    name: 'Старт',
    price: '0 ₽',
    perks: [
      'Прохождение теста',
      'Один ключевой образ + подборка ссылок Wildberries под него',
    ],
  },
  {
    id: 'monthly',
    section: 'digital',
    name: 'Подписка',
    price: '690 ₽ / мес',
    perks: ['Больше образов и ссылок на месяц', 'Расширенные рекомендации по матрице'],
    highlight: true,
  },
  {
    id: 'season_pack',
    section: 'digital',
    name: 'Сезон',
    price: '4 900 ₽',
    perks: ['Капсула на сезон', 'Дополнительные сценарии и больше ссылок'],
  },
  {
    id: 'full_breakdown',
    section: 'digital',
    name: 'Полный разбор',
    price: '9 900 ₽',
    perks: ['Глубокая матрица', 'Максимум динамических ссылок в приложении'],
  },
  {
    id: 'vip_60',
    section: 'vip',
    name: 'VIP · 1 час',
    price: '12 000 ₽',
    perks: ['Онлайн-разбор с персональным стилистом', 'Фокус на гардеробе и силуэте'],
  },
  {
    id: 'vip_150',
    section: 'vip',
    name: 'VIP · 2,5 часа',
    price: '24 000 ₽',
    perks: ['Расширенный разбор', 'План обновления гардероба', 'Приоритетные рекомендации'],
  },
  {
    id: 'vip_stylist_month',
    section: 'vip',
    name: 'VIP · месяц',
    price: '69 000 ₽',
    perks: ['Сопровождение стилиста месяц', 'Полная «разбавка» гардероба и образов'],
  },
]

export function PaywallModal({ open, onClose, onSelect }: Props) {
  const user = useAuthStore((s) => s.user)
  const refreshProfile = useAuthStore((s) => s.refreshProfile)
  const setGuestPlan = useSubscriptionStore((s) => s.setGuestPlan)
  const [picking, setPicking] = useState<PlanTier | null>(null)

  const pick = async (plan: PlanTier) => {
    setPicking(plan)
    try {
      if (user?.id) {
        const ok = await updateProfilePlan(user.id, plan)
        if (ok) await refreshProfile()
        else console.warn('Не удалось обновить тариф в Supabase (проверьте RLS и сеть)')
      } else {
        setGuestPlan(plan)
      }
      onSelect?.(plan)
      onClose()
    } finally {
      setPicking(null)
    }
  }

  const digital = tiers.filter((t) => t.section === 'digital')
  const vip = tiers.filter((t) => t.section === 'vip')

  const TierCard = ({ t }: { t: Tier }) => (
    <motion.div
      key={t.id}
      whileHover={{ y: -3 }}
      className={
        t.highlight
          ? 'rounded-[1.75rem] border border-white/50 bg-gradient-to-b from-white/95 via-white/85 to-blush/40 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.2)] backdrop-blur-2xl md:p-6'
          : 'rounded-[1.75rem] border border-white/20 bg-white/10 p-5 shadow-[0_16px_44px_rgba(0,0,0,0.2)] backdrop-blur-xl md:p-6'
      }
    >
      <p
        className={`text-xs uppercase tracking-[0.2em] ${t.highlight ? 'text-ink/55' : 'text-taupe-muted'}`}
      >
        {t.name}
      </p>
      <p className={`mt-2 font-display text-2xl ${t.highlight ? 'text-ink' : 'text-taupe'}`}>{t.price}</p>
      <ul
        className={`mt-3 space-y-2 text-left text-sm ${t.highlight ? 'text-ink/80' : 'text-taupe-muted'}`}
      >
        {t.perks.map((p) => (
          <li key={p} className="flex gap-2">
            <span
              className={`mt-1 size-1.5 shrink-0 rounded-full ${t.highlight ? 'bg-neon' : 'bg-neon/60'}`}
            />
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <Button
          className="w-full"
          variant={t.highlight ? 'dark' : 'outline'}
          disabled={picking !== null}
          loading={picking === t.id}
          onClick={() => void pick(t.id)}
        >
          Выбрать
        </Button>
      </div>
    </motion.div>
  )

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-taupe/30 px-3 py-6 backdrop-blur-md md:px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, filter: 'blur(8px)' }}
            animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
            exit={{ scale: 0.98, opacity: 0, filter: 'blur(6px)' }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="max-h-[92vh] w-full max-w-5xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <GlassPanel glow className="p-6 md:p-10">
              <div className="mb-8 flex flex-col gap-2 text-center">
                <p className="text-xs uppercase tracking-[0.3em] text-accent-rose">Тарифы</p>
                <h2 className="font-display text-3xl text-taupe md:text-4xl">Цифровой стиль и VIP</h2>
                <p className="text-sm text-taupe-muted">
                  Демо-активация без оплаты: план сохраняется в профиле Supabase или локально для гостя.
                  VIP — живые консультации со стилистом (запись отдельно).
                </p>
              </div>

              <p className="mb-3 text-xs uppercase tracking-[0.25em] text-taupe/45">Приложение</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{digital.map((t) => <TierCard key={t.id} t={t} />)}</div>

              <p className="mb-3 mt-10 text-xs uppercase tracking-[0.25em] text-taupe/45">
                Консультации стилиста
              </p>
              <div className="grid gap-4 md:grid-cols-3">{vip.map((t) => <TierCard key={t.id} t={t} />)}</div>

              <div className="mt-8 flex justify-center">
                <Button variant="ghost" onClick={onClose} disabled={picking !== null}>
                  Закрыть
                </Button>
              </div>
            </GlassPanel>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
