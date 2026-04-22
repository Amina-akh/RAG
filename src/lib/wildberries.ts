import type { KibbeDominant, PlanTier, Season, WildberriesLink } from '@/lib/types'

const WB_SEARCH = 'https://www.wildberries.ru/catalog/0/search.aspx?search='

function q(term: string): string {
  return WB_SEARCH + encodeURIComponent(term)
}

/** Порядок секций на странице результатов */
export const WB_CATEGORY_ORDER = [
  'Брюки',
  'Топы / майки',
  'Блузки / рубашки',
  'Платья',
  'Пиджаки',
  'Юбки',
  'Спорт / костюмы',
] as const

type RawCatalogItem = { style: string; url: string }

function makeCatalogItems(items: RawCatalogItem[]): { label: string; url: string }[] {
  return items.map((item, idx) => ({
    label: `${item.style} · Образ ${idx + 1}`,
    url: item.url.trim().replace(/\s+/g, ''),
  }))
}

/** Кураторская база образов WB по категориям и типажам */
const WB_CATALOG: { tag: string; items: { label: string; url: string }[] }[] = [
  {
    tag: 'Брюки',
    items: makeCatalogItems([
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/844331652/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/371361050/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/890248326/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/809552434/detail.aspx' },
    ]),
  },
  {
    tag: 'Топы / майки',
    items: makeCatalogItems([
      { style: 'Гамин', url: 'https://www.wildberries.ru/catalog/786355701/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/886418728/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/776049107/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/853262073/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/94502082/detail.aspx' },
    ]),
  },
  {
    tag: 'Блузки / рубашки',
    items: makeCatalogItems([
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/817531344/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/477773325/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/815742130/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/345817285/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/507198047/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/453765273/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/316690100/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/689549770/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/542140520/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/346629933/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/526709613/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/156019887/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/243797605/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/214991079/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/848946018/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/731642143/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/295710426/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/421486241/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/435474874/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/694695756/detail.aspx' },
    ]),
  },
  {
    tag: 'Платья',
    items: makeCatalogItems([
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/244809760/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/282170047/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/853262073/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/564520665/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/560158052/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/423841176/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/754847641/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/320566972/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/330327739/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/764159773/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/764159771/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/789013160/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/935676062/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/233667984/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/541666663/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/324911064/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/813851460/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/754829480/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/754829500/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/879750891/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/323192690/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/432989543/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/811645757/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/815683815/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/785991808/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/418144570/detail.aspx' },
      { style: 'Гамин', url: 'https://www.wildberries.ru/catalog/370351534/detail.aspx' },
      { style: 'Гамин', url: 'https://www.wildberries.ru/catalog/243417435/detail.aspx' },
    ]),
  },
  {
    tag: 'Пиджаки',
    items: makeCatalogItems([
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/212619100/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/909642058/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/604111653/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/533387578/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/400574645/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/876952692/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/417805840/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/804464953/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/807638331/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/321583003/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/835797435/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/786730191/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/952772355/detail.aspx' },
    ]),
  },
  {
    tag: 'Юбки',
    items: makeCatalogItems([
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/195991601/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/470352873/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/271218365/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/549145122/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/148327476/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/518544738/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/431835663/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/789013160/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/935676062/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/233667984/detail.aspx' },
      { style: 'Романтик', url: 'https://www.wildberries.ru/catalog/214018113/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/933681175/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/157124065/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/225022029/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/311929702/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/555346012/detail.aspx' },
      { style: 'Драматик', url: 'https://www.wildberries.ru/catalog/720796746/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/926407065/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/876424081/detail.aspx' },
    ]),
  },
  {
    tag: 'Спорт / костюмы',
    items: makeCatalogItems([
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/895202158/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/832034623/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/907657620/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/685399425/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/673434956/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/392419500/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/234015469/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/372682567/detail.aspx' },
      { style: 'Натурал', url: 'https://www.wildberries.ru/catalog/207471077/detail.aspx' },
      { style: 'Гамин', url: 'https://www.wildberries.ru/catalog/318026833/detail.aspx' },
      { style: 'Гамин', url: 'https://www.wildberries.ru/catalog/445549628/detail.aspx' },
      { style: 'Гамин', url: 'https://www.wildberries.ru/catalog/907815351/detail.aspx' },
      { style: 'Гамин', url: 'https://www.wildberries.ru/catalog/334882799/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/411163098/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/558333985/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/488726641/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/723054699/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/473846809/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/254633763/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/320249762/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/480630496/detail.aspx' },
      { style: 'Классик', url: 'https://www.wildberries.ru/catalog/304929449/detail.aspx' },
    ]),
  },
]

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

/** По одному товару из каждой категории по кругу — сбалансированная подборка */
function pickCatalogRoundRobin(maxLinks: number): WildberriesLink[] {
  const counts = WB_CATALOG.map(() => 0)
  const out: WildberriesLink[] = []
  let guard = 0
  while (out.length < maxLinks && guard < 500) {
    guard += 1
    let added = false
    for (let c = 0; c < WB_CATALOG.length; c++) {
      const cat = WB_CATALOG[c]
      const i = counts[c]
      if (i < cat.items.length) {
        const item = cat.items[i]
        counts[c] += 1
        const slug = `${cat.tag}-${i}-${item.label.slice(0, 12)}`.replace(/\s+/g, '-')
        out.push({
          id: `wb-cat-${slug}`,
          label: item.label,
          url: item.url,
          tag: cat.tag,
        })
        added = true
        if (out.length >= maxLinks) break
      }
    }
    if (!added) break
  }
  return out
}

function pickSearchExtras(season: Season, kibbe: KibbeDominant, startIndex: number, count: number): WildberriesLink[] {
  const seasonList = SEASON_QUERIES[season]
  const kibbeList = KIBBE_QUERIES[kibbe]
  const merged: string[] = []
  for (let i = 0; i < Math.max(seasonList.length, kibbeList.length); i++) {
    if (seasonList[i]) merged.push(seasonList[i])
    if (kibbeList[i]) merged.push(kibbeList[i])
  }
  const out: WildberriesLink[] = []
  for (let j = 0; j < count; j++) {
    const label = merged[(startIndex + j) % merged.length] ?? merged[0]
    out.push({
      id: `wb-search-${startIndex + j}-${label.slice(0, 8)}`,
      label,
      url: q(label),
      tag: j % 2 === 0 ? season : kibbe,
    })
  }
  return out
}

export function buildWildberriesLinks(season: Season, kibbe: KibbeDominant, maxLinks: number): WildberriesLink[] {
  const catalog = pickCatalogRoundRobin(maxLinks)
  if (catalog.length >= maxLinks) return catalog

  const need = maxLinks - catalog.length
  const extras = pickSearchExtras(season, kibbe, catalog.length, need)
  return [...catalog, ...extras]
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
