import type { KibbeDominant, PlanTier, Season, WildberriesLink } from '@/lib/types'

const WB_SEARCH = 'https://www.wildberries.ru/catalog/0/search.aspx?search='

function q(term: string): string {
  return WB_SEARCH + encodeURIComponent(term)
}

const SEASON_QUERIES: Record<Season, string[]> = {
  Winter: [
    'черное пальто минимализм',
    'белая рубашка хлопок',
    'синий костюм женский',
    'серебряные украшения',
    'черное платье миди',
    'графитовый кардиган',
    'холодный красный свитер',
    'черные ботильоны кожа',
  ],
  Summer: [
    'пыльно розовый свитер',
    'джинсовая куртка оверсайз',
    'серое пальто женское',
    'пастельный шарф шелк',
    'голубая блузка',
    'серебряная цепочка',
    'мятное платье',
    'бежевые брюки женские',
  ],
  Autumn: [
    'терракотовый свитер',
    'оливковое пальто',
    'золотые серьги',
    'коричневые лоферы кожа',
    'юбка замшевая',
    'рубашка в клетку',
    'шарф кашемир теплый',
    'платье цвета охры',
  ],
  Spring: [
    'коралловый топ',
    'светлый джинс',
    'желтая сумка кожа',
    'белое платье льняное',
    'мятный кардиган',
    'золотистые серьги',
    'солнечная юбка',
    'бежевый тренч',
  ],
}

const KIBBE_QUERIES: Record<KibbeDominant, string[]> = {
  Dramatic: [
    'пиджак оверсайз строгий',
    'брюки прямой крой',
    'монохромный костюм женский',
    'острые лодочки',
    'структурная сумка',
  ],
  Romantic: [
    'платье с воланами',
    'кружевной топ',
    'юбка миди со складками',
    'пудровый кардиган',
    'туфли на каблуке изящные',
  ],
  Classic: [
    'тренч бежевый классика',
    'белая рубашка женская',
    'юбка карандаш',
    'лоферы кожаные',
    'сумка тоут кожа',
  ],
  Natural: [
    'льняная рубашка оверсайз',
    'джинсы широкие',
    'кардиган из шерсти',
    'ботинки челси',
    'сумка шоппер текстиль',
  ],
}

export function buildWildberriesLinks(
  season: Season,
  kibbe: KibbeDominant,
  maxLinks: number,
): WildberriesLink[] {
  const seasonList = SEASON_QUERIES[season]
  const kibbeList = KIBBE_QUERIES[kibbe]
  const merged: { label: string; tag: string }[] = []

  for (let i = 0; i < Math.max(seasonList.length, kibbeList.length); i++) {
    if (seasonList[i]) merged.push({ label: seasonList[i], tag: season })
    if (kibbeList[i]) merged.push({ label: kibbeList[i], tag: kibbe })
    if (merged.length >= maxLinks) break
  }

  let guard = 0
  while (merged.length < maxLinks && guard < 40) {
    guard += 1
    const extra =
      seasonList[merged.length % seasonList.length] +
      ' ' +
      kibbeList[merged.length % kibbeList.length]
    merged.push({ label: extra.trim(), tag: 'Mix' })
  }

  return merged.slice(0, maxLinks).map((item, index) => ({
    id: `wb-${index}-${item.label.slice(0, 8)}`,
    label: item.label,
    url: q(item.label),
    tag: item.tag,
  }))
}

/** Количество ссылок Wildberries под тариф (один «образ» ≈ starter) */
export function linkLimitForPlan(plan: PlanTier): number {
  switch (plan) {
    case 'starter':
    case 'free':
      return 6
    case 'monthly':
    case 'pro':
      return 14
    case 'season_pack':
      return 18
    case 'full_breakdown':
    case 'premium':
      return 22
    case 'vip_60':
    case 'vip_150':
    case 'vip_stylist_month':
      return 26
    default:
      return 6
  }
}
