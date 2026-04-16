export type Undertone = 'warm' | 'cool' | 'neutral'

export type EyeTone = 'cool' | 'warm' | 'neutral'

export type HairColor =
  | 'black_dark_brown'
  | 'medium_brown'
  | 'light_blonde'
  | 'red_auburn'
  | 'grey_silver'

export type ContrastLevel = 'high' | 'medium' | 'low'

export type FaceShape = 'oval' | 'round' | 'square' | 'heart' | 'long'

export type FeatureSharpness = 'sharp' | 'soft' | 'balanced'

export type BodyType = 'petite' | 'average' | 'tall_slender' | 'tall_broad' | 'soft_rounded'

/** Архетипическая анкета (самоподача × мотивация × стресс × метафора × темп) */
export type PresentationPresence = 'signal' | 'mystery' | 'warmth' | 'edge'
export type CoreMotivation = 'recognition' | 'understanding' | 'freedom' | 'belonging'
export type StressMode = 'structure' | 'reach' | 'retreat' | 'improvise'
export type MaterialMetaphor = 'armor' | 'skin' | 'costume' | 'uniform'
export type RhythmStyle = 'ritual' | 'pulse' | 'drift' | 'experiment'

export type StyleArchetypeId = string

export type Season = 'Winter' | 'Summer' | 'Autumn' | 'Spring'

export type KibbeDominant = 'Dramatic' | 'Romantic' | 'Classic' | 'Natural'

/** Доступные планы подписки и консультаций */
export type PlanTier =
  | 'starter'
  | 'monthly'
  | 'season_pack'
  | 'full_breakdown'
  | 'vip_60'
  | 'vip_150'
  | 'vip_stylist_month'
  | 'free'
  | 'pro'
  | 'premium'

export interface QuizAnswers {
  presence: PresentationPresence | null
  motivation: CoreMotivation | null
  stress: StressMode | null
  material: MaterialMetaphor | null
  rhythm: RhythmStyle | null
  undertone: Undertone | null
  eyeTone: EyeTone | null
  hair: HairColor | null
  contrast: ContrastLevel | null
  faceShape: FaceShape | null
  features: FeatureSharpness | null
  body: BodyType | null
}

export interface KibbeScores {
  dramatic: number
  romantic: number
  classic: number
  natural: number
}

export interface StyleMatrix {
  colorType: Season
  styleType: KibbeDominant
  palette: string[]
  recommendedStyles: string[]
  forbiddenStyles: string[]
  kibbeScores: KibbeScores
  summary: string
  archetypePrimary?: StyleArchetypeId
  archetypeSecondary?: StyleArchetypeId | null
  archetypeScores?: Record<StyleArchetypeId, number>
  archetypeNarrative?: string
  /** Ядро / метрики (сохраняются вместе с матрицей и в облаке) */
  coreEnergy?: number
  coreBalance?: number
  blogPopularityPct?: number
  blogWeeklyGrowthPct?: number
  lastSyncedAt?: string
}

export interface WildberriesLink {
  id: string
  label: string
  url: string
  tag: string
}

export interface SavedAnalysis {
  id: string
  user_id: string
  result: StyleMatrix
  quiz_snapshot: QuizAnswers
  created_at: string
}

export interface UserProfile {
  id: string
  plan: PlanTier
  full_name: string | null
}
