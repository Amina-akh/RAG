import { buildArchetypeNarrative, dominantArchetypes, scoreArchetypes } from '@/lib/archetypeEngine'
import { ARCHETYPE_LABELS } from '@/lib/archetypeData'
import { KIBBE_STYLE_HINTS, SEASON_PALETTES, SEASON_STYLE_HINTS } from '@/lib/styleData'
import type {
  EyeTone,
  FeatureSharpness,
  HairColor,
  KibbeDominant,
  KibbeScores,
  QuizAnswers,
  Season,
  StyleMatrix,
} from '@/lib/types'

function resolveEffectiveUndertone(answers: QuizAnswers): 'warm' | 'cool' {
  const { undertone, eyeTone, hair } = answers
  if (undertone === 'warm') return 'warm'
  if (undertone === 'cool') return 'cool'

  let warm = 0
  let cool = 0
  if (eyeTone === 'warm') warm += 2
  if (eyeTone === 'cool') cool += 2
  if (eyeTone === 'neutral') {
    warm += 1
    cool += 1
  }

  if (hair === 'red_auburn' || hair === 'medium_brown') warm += 1
  if (hair === 'black_dark_brown' || hair === 'grey_silver') cool += 1
  if (hair === 'light_blonde') {
    warm += 1
    cool += 1
  }

  return warm >= cool ? 'warm' : 'cool'
}

function hairDepth(hair: HairColor | null): 'deep' | 'light' | 'mid' {
  if (!hair) return 'mid'
  if (hair === 'black_dark_brown' || hair === 'medium_brown' || hair === 'red_auburn')
    return 'deep'
  if (hair === 'light_blonde') return 'light'
  return 'mid'
}

export function determineSeason(answers: QuizAnswers): Season {
  const u = resolveEffectiveUndertone(answers)
  const depth = hairDepth(answers.hair)
  const { contrast } = answers

  if (u === 'cool') {
    if (contrast === 'high') return 'Winter'
    if (contrast === 'low') return 'Summer'
    return hairDepth(answers.hair) === 'light' ? 'Summer' : 'Winter'
  }

  if (depth === 'deep' || depth === 'mid') return 'Autumn'
  return 'Spring'
}

function scoreFace(
  shape: QuizAnswers['faceShape'],
  scores: KibbeScores,
): void {
  switch (shape) {
    case 'oval':
      scores.classic += 2
      break
    case 'round':
      scores.romantic += 2
      break
    case 'square':
      scores.dramatic += 2
      break
    case 'heart':
      scores.romantic += 1
      scores.dramatic += 1
      break
    case 'long':
      scores.dramatic += 2
      scores.natural += 1
      break
    default:
      scores.classic += 1
  }
}

function scoreFeatures(f: FeatureSharpness | null, scores: KibbeScores): void {
  switch (f) {
    case 'sharp':
      scores.dramatic += 4
      break
    case 'soft':
      scores.romantic += 4
      break
    case 'balanced':
      scores.classic += 4
      break
    default:
      scores.classic += 2
  }
}

function scoreBody(body: QuizAnswers['body'], scores: KibbeScores): void {
  switch (body) {
    case 'petite':
      scores.classic += 1
      scores.romantic += 1
      break
    case 'average':
      scores.classic += 2
      break
    case 'tall_slender':
      scores.dramatic += 2
      scores.natural += 1
      break
    case 'tall_broad':
      scores.natural += 4
      scores.dramatic += 1
      break
    case 'soft_rounded':
      scores.romantic += 2
      scores.natural += 2
      break
    default:
      scores.classic += 1
  }
}

function dominantKibbe(scores: KibbeScores): KibbeDominant {
  const entries = Object.entries(scores) as [KibbeDominant, number][]
  entries.sort((a, b) => b[1] - a[1])
  const max = entries[0][1]
  const tied = entries.filter(([, v]) => v === max).map(([k]) => k)
  if (tied.length === 1) return tied[0]

  const order: KibbeDominant[] = ['Classic', 'Dramatic', 'Romantic', 'Natural']
  for (const k of order) {
    if (tied.includes(k)) return k
  }
  return 'Classic'
}

function buildSummary(
  season: Season,
  kibbe: KibbeDominant,
  archLabel: string,
): string {
  return `Цветотип — ${season}; линии типажа — ${kibbe}. Архетипическая ось — «${archLabel}»: как вы набираете смысл, риск и близость в образе. Дальше — палитра, запреты и подборки под эту связку.`
}

export function computeKibbeScores(answers: QuizAnswers): KibbeScores {
  const scores: KibbeScores = {
    dramatic: 0,
    romantic: 0,
    classic: 0,
    natural: 0,
  }
  scoreFace(answers.faceShape, scores)
  scoreFeatures(answers.features, scores)
  scoreBody(answers.body, scores)

  const eye = answers.eyeTone as EyeTone | null
  if (eye === 'cool') scores.dramatic += 1
  if (eye === 'warm') scores.romantic += 1

  const ct = answers.contrast
  if (ct === 'high') scores.dramatic += 1
  if (ct === 'low') scores.romantic += 1

  return scores
}

export function buildStyleMatrix(answers: QuizAnswers): StyleMatrix {
  const colorType = determineSeason(answers)
  const kibbeScores = computeKibbeScores(answers)
  const styleType = dominantKibbe(kibbeScores)

  const archScores = scoreArchetypes(answers)
  const [archetypePrimary, archetypeSecondary] = dominantArchetypes(archScores)
  const archetypeNarrative = buildArchetypeNarrative(archetypePrimary, archetypeSecondary)
  const s1 = SEASON_STYLE_HINTS[colorType]
  const s2 = KIBBE_STYLE_HINTS[styleType]

  const recommendedStyles = [...new Set([...s1.rec, ...s2.rec])].slice(0, 8)
  const forbiddenStyles = [...new Set([...s1.avoid, ...s2.avoid])].slice(0, 6)

  const archTitle =
    archetypeSecondary && archetypeSecondary !== archetypePrimary
      ? `${ARCHETYPE_LABELS[archetypePrimary]?.title ?? archetypePrimary} + ${ARCHETYPE_LABELS[archetypeSecondary]?.title ?? archetypeSecondary}`
      : (ARCHETYPE_LABELS[archetypePrimary]?.title ?? archetypePrimary)

  return {
    colorType,
    styleType,
    palette: SEASON_PALETTES[colorType],
    recommendedStyles,
    forbiddenStyles,
    kibbeScores,
    summary: buildSummary(colorType, styleType, archTitle),
    archetypePrimary,
    archetypeSecondary,
    archetypeScores: archScores,
    archetypeNarrative,
  }
}

export function isQuizComplete(a: QuizAnswers): boolean {
  return Boolean(
    a.presence &&
      a.motivation &&
      a.stress &&
      a.material &&
      a.rhythm &&
      a.undertone &&
      a.eyeTone &&
      a.hair &&
      a.contrast &&
      a.faceShape &&
      a.features &&
      a.body,
  )
}
