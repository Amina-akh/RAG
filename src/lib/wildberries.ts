import type { KibbeDominant, PlanTier, Season, WildberriesLink } from '@/lib/types'

const WB_SEARCH = 'https://www.wildberries.ru/catalog/0/search.aspx?search='

function q(term: string): string {
  return WB_SEARCH + encodeURIComponent(term)
}

/** Порядок секций на странице результатов */
export const WB_CATEGORY_ORDER = ['Пиджаки', 'Юбки', 'Топы', 'Брюки', 'Платья'] as const

/** Кураторские карточки товаров WB по категориям (прямые ссылки на каталог) */
const WB_CATALOG: { tag: string; items: { label: string; url: string }[] }[] = [
  {
    tag: 'Пиджаки',
    items: [
      {
        label: 'Пиджак удлиненный оверсайз с ремешками',
        url: 'https://www.wildberries.ru/catalog/328521802/detail.aspx',
      },
      {
        label: 'UULBUBU Пиджак приталенный женский',
        url: 'https://www.wildberries.ru/catalog/317314555/detail.aspx',
      },
      {
        label: 'ALL WEAR Приталенный классический пиджак с баской',
        url: 'https://www.wildberries.ru/catalog/491790775/detail.aspx',
      },
      {
        label: 'GOLUBKOVA est. 2020 Пиджак весенний оверсайз',
        url: 'https://www.wildberries.ru/catalog/456579187/detail.aspx',
      },
      {
        label: 'Si Alle Вечерний пиджак приталенный с баской',
        url: 'https://www.wildberries.ru/catalog/556885915/detail.aspx',
      },
      {
        label: 'Vi&Ka Пиджак приталенный вечерний с баской и воротником стойкой',
        url: 'https://www.wildberries.ru/catalog/676615711/detail.aspx',
      },
      {
        label: 'MUARRE Пиджак в горошек',
        url: 'https://www.wildberries.ru/catalog/583902698/detail.aspx',
      },
      {
        label: 'ADAMODE Вечерний белый пиджак приталенный нарядный',
        url: 'https://www.wildberries.ru/catalog/520049204/detail.aspx',
      },
      {
        label: 'АЙШОНИ Жакет с баской в азиатском стиле ципао',
        url: 'https://www.wildberries.ru/catalog/827170317/detail.aspx',
      },
    ],
  },
  {
    tag: 'Юбки',
    items: [
      {
        label: 'AMUR LE MUR Юбка летняя миди вечерняя в горошек нарядная большие размеры',
        url: 'https://www.wildberries.ru/catalog/458894783/detail.aspx',
      },
      {
        label: 'Fashion Fit Юбка трикотажная макси офисная длинная',
        url: 'https://www.wildberries.ru/catalog/431835663/detail.aspx',
      },
      {
        label: 'DARI RI Атласная юбка миди',
        url: 'https://www.wildberries.ru/catalog/340705365/detail.aspx',
      },
      {
        label: 'My Wish Collection Офисная юбка макси с вырезом',
        url: 'https://www.wildberries.ru/catalog/471226629/detail.aspx',
      },
      {
        label: 'GVEN LINE Длинная юбка прямая',
        url: 'https://www.wildberries.ru/catalog/163335422/detail.aspx',
      },
      {
        label: 'ByMolliMo Юбка летняя длинная макси',
        url: 'https://www.wildberries.ru/catalog/766471657/detail.aspx',
      },
      {
        label: 'gLow fashion Юбка атласная шелковая',
        url: 'https://www.wildberries.ru/catalog/366872755/detail.aspx',
      },
      {
        label: 'Monpele Юбка миди летняя',
        url: 'https://www.wildberries.ru/catalog/432989543/detail.aspx',
      },
    ],
  },
  {
    tag: 'Топы',
    items: [
      { label: 'AnnaSergo Топ вечерний', url: 'https://www.wildberries.ru/catalog/770374647/detail.aspx' },
      { label: 'VOLKA Топ с баской', url: 'https://www.wildberries.ru/catalog/752312875/detail.aspx' },
      {
        label: 'LUV WEAR Топ жилетка с баской вязаная',
        url: 'https://www.wildberries.ru/catalog/874620246/detail.aspx',
      },
      {
        label: 'HIGH TEMP Вечерний топ-блузка с баской',
        url: 'https://www.wildberries.ru/catalog/624618820/detail.aspx',
      },
      {
        label: 'Lo2Me Топ без рукавов с бантиками летний вечерний нарядный',
        url: 'https://www.wildberries.ru/catalog/432792038/detail.aspx',
      },
      {
        label: 'Young&Fancy Топ асимметричный с драпировкой большого размера нарядный',
        url: 'https://www.wildberries.ru/catalog/507833341/detail.aspx',
      },
      {
        label: 'RUMIA Топ футболка укороченная облегающая',
        url: 'https://www.wildberries.ru/catalog/858817830/detail.aspx',
      },
      {
        label: 'Red Flag Топ под пиджак футболка скимс',
        url: 'https://www.wildberries.ru/catalog/723054599/detail.aspx',
      },
      {
        label: 'LIACOLLECTION Топ двойной под пиджак',
        url: 'https://www.wildberries.ru/catalog/252204450/detail.aspx',
      },
    ],
  },
  {
    tag: 'Брюки',
    items: [
      {
        label: 'LC Waikiki Брюки Морковного Кроя Для Женщин',
        url: 'https://www.wildberries.ru/catalog/618209573/detail.aspx',
      },
      {
        label: 'F.E. Shop Брюки палаццо классические широкие',
        url: 'https://www.wildberries.ru/catalog/809713777/detail.aspx',
      },
      {
        label: 'Raima Классические брюки клеш на резинке',
        url: 'https://www.wildberries.ru/catalog/669415518/detail.aspx',
      },
      {
        label: 'Брюки классические палаццо',
        url: 'https://www.wildberries.ru/catalog/471883616/detail.aspx',
      },
      {
        label: 'Home Style Брюки широкие летние палаццо больших размеров',
        url: 'https://www.wildberries.ru/catalog/954850543/detail.aspx',
      },
      {
        label: 'BASIC LINE Брюки алладины шаровары',
        url: 'https://www.wildberries.ru/catalog/518353032/detail.aspx',
      },
      {
        label: 'GLDELUXE Брюки классические прямые',
        url: 'https://www.wildberries.ru/catalog/340673600/detail.aspx',
      },
    ],
  },
  {
    tag: 'Платья',
    items: [
      {
        label: 'NOVOCH Платье с длинным рукавом летнее',
        url: 'https://www.wildberries.ru/catalog/371789371/detail.aspx',
      },
      {
        label: 'NOVOCH Платье бюстье с коротким рукавом летнее',
        url: 'https://www.wildberries.ru/catalog/372859666/detail.aspx',
      },
      {
        label: 'BLAGE Платье нарядное вельветовое повседневное',
        url: 'https://www.wildberries.ru/catalog/294073176/detail.aspx',
      },
      {
        label: 'INICIO Платье поло лапша облегающее повседневное',
        url: 'https://www.wildberries.ru/catalog/434526388/detail.aspx',
      },
      {
        label: 'ilookhome Праздничное платье лапша майка летнее',
        url: 'https://www.wildberries.ru/catalog/246890149/detail.aspx',
      },
      {
        label: '9 MARCH Сарафан женский летний с кружевом в цветочек',
        url: 'https://www.wildberries.ru/catalog/387465579/detail.aspx?size=562057549',
      },
      {
        label: 'LAMIRA MODE Платье вечернее на запах с бахромой',
        url: 'https://www.wildberries.ru/catalog/168403733/detail.aspx',
      },
      {
        label: 'evais Платье вечернее с драпировкой трикотажное открытая спина',
        url: 'https://www.wildberries.ru/catalog/498733175/detail.aspx',
      },
    ],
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
