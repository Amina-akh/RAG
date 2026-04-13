import { ARCHETYPE_LABELS } from '@/lib/archetypeData'
import type { QuizAnswers, StyleArchetypeId } from '@/lib/types'

const presence: Record<NonNullable<QuizAnswers['presence']>, string> = {
  signal: 'Сигнал',
  mystery: 'Тайна',
  warmth: 'Тепло',
  edge: 'Кромка',
}

const motivation: Record<NonNullable<QuizAnswers['motivation']>, string> = {
  recognition: 'Узнаваемость',
  understanding: 'Понимание',
  freedom: 'Свобода',
  belonging: 'Связь',
}

const stress: Record<NonNullable<QuizAnswers['stress']>, string> = {
  structure: 'Структура',
  reach: 'Контакт',
  retreat: 'Тишина',
  improvise: 'Импровизация',
}

const material: Record<NonNullable<QuizAnswers['material']>, string> = {
  armor: 'Доспех',
  skin: 'Кожа',
  costume: 'Костюм',
  uniform: 'Униформа',
}

const rhythm: Record<NonNullable<QuizAnswers['rhythm']>, string> = {
  ritual: 'Ритуал',
  pulse: 'Пульс',
  drift: 'Дрейф',
  experiment: 'Лаборатория',
}

const undertone: Record<NonNullable<QuizAnswers['undertone']>, string> = {
  cool: 'Холодный',
  warm: 'Тёплый',
  neutral: 'Нейтральный',
}

const eyeTone: Record<NonNullable<QuizAnswers['eyeTone']>, string> = {
  cool: 'Холодные глаза',
  warm: 'Тёплые глаза',
  neutral: 'Нейтральные глаза',
}

const hair: Record<NonNullable<QuizAnswers['hair']>, string> = {
  black_dark_brown: 'Тёмные волосы',
  medium_brown: 'Средний каштан',
  light_blonde: 'Светлый / блонд',
  red_auburn: 'Рыжий / медь',
  grey_silver: 'Седой / серебро',
}

const contrast: Record<NonNullable<QuizAnswers['contrast']>, string> = {
  high: 'Высокий контраст',
  medium: 'Средний контраст',
  low: 'Низкий контраст',
}

const face: Record<NonNullable<QuizAnswers['faceShape']>, string> = {
  oval: 'Овал',
  round: 'Круг',
  square: 'Квадрат',
  heart: 'Сердце',
  long: 'Прямоугольник',
}

const features: Record<NonNullable<QuizAnswers['features']>, string> = {
  sharp: 'Острые черты',
  soft: 'Мягкие черты',
  balanced: 'Сбалансированные черты',
}

const body: Record<NonNullable<QuizAnswers['body']>, string> = {
  petite: 'Петит',
  average: 'Средний тип',
  tall_slender: 'Высокий, узкий',
  tall_broad: 'Высокий, широкий',
  soft_rounded: 'Мягкие формы',
}

export function summarizeQuizAnswers(a: QuizAnswers): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = []
  if (a.presence) rows.push({ label: 'Присутствие', value: presence[a.presence] })
  if (a.motivation) rows.push({ label: 'Движущая сила', value: motivation[a.motivation] })
  if (a.stress) rows.push({ label: 'Под нагрузкой', value: stress[a.stress] })
  if (a.material) rows.push({ label: 'Метафора вещи', value: material[a.material] })
  if (a.rhythm) rows.push({ label: 'Темп', value: rhythm[a.rhythm] })
  if (a.undertone) rows.push({ label: 'Подтон', value: undertone[a.undertone] })
  if (a.eyeTone) rows.push({ label: 'Глаза', value: eyeTone[a.eyeTone] })
  if (a.hair) rows.push({ label: 'Волосы', value: hair[a.hair] })
  if (a.contrast) rows.push({ label: 'Контраст', value: contrast[a.contrast] })
  if (a.faceShape) rows.push({ label: 'Лицо', value: face[a.faceShape] })
  if (a.features) rows.push({ label: 'Черты', value: features[a.features] })
  if (a.body) rows.push({ label: 'Фигура', value: body[a.body] })
  return rows
}

export function archetypeTitles(primary?: StyleArchetypeId | null, secondary?: StyleArchetypeId | null): string {
  if (!primary) return '—'
  const p = ARCHETYPE_LABELS[primary]?.title ?? primary
  if (!secondary) return p
  const s = ARCHETYPE_LABELS[secondary]?.title ?? secondary
  return `${p} + ${s}`
}
