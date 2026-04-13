import { ARCHETYPE_LABELS } from '@/lib/archetypeData'
import type { QuizAnswers, StyleArchetypeId } from '@/lib/types'

const IDS: StyleArchetypeId[] = [
  'SOVEREIGN',
  'ORACLE',
  'MUSE',
  'PATHFINDER',
  'GUARDIAN',
  'ICON',
  'ALCHEMIST',
  'ANCHOR',
]

function emptyScores(): Record<StyleArchetypeId, number> {
  return Object.fromEntries(IDS.map((id) => [id, 0])) as Record<StyleArchetypeId, number>
}

export function scoreArchetypes(a: QuizAnswers): Record<StyleArchetypeId, number> {
  const s = emptyScores()
  const add = (id: StyleArchetypeId, w: number) => {
    s[id] += w
  }

  switch (a.presence) {
    case 'signal':
      add('ICON', 3)
      add('SOVEREIGN', 2)
      break
    case 'mystery':
      add('ORACLE', 3)
      add('ALCHEMIST', 2)
      break
    case 'warmth':
      add('GUARDIAN', 3)
      add('MUSE', 2)
      break
    case 'edge':
      add('PATHFINDER', 2)
      add('ALCHEMIST', 2)
      add('ICON', 1)
      break
  }

  switch (a.motivation) {
    case 'recognition':
      add('ICON', 3)
      add('SOVEREIGN', 1)
      break
    case 'understanding':
      add('ORACLE', 3)
      add('ANCHOR', 1)
      break
    case 'freedom':
      add('PATHFINDER', 3)
      add('ALCHEMIST', 1)
      break
    case 'belonging':
      add('GUARDIAN', 3)
      add('ANCHOR', 2)
      break
  }

  switch (a.stress) {
    case 'structure':
      add('SOVEREIGN', 2)
      add('ANCHOR', 2)
      break
    case 'reach':
      add('GUARDIAN', 2)
      add('ICON', 1)
      break
    case 'retreat':
      add('ORACLE', 2)
      add('MUSE', 1)
      break
    case 'improvise':
      add('ALCHEMIST', 2)
      add('PATHFINDER', 2)
      break
  }

  switch (a.material) {
    case 'armor':
      add('SOVEREIGN', 2)
      add('ICON', 2)
      break
    case 'skin':
      add('MUSE', 3)
      add('GUARDIAN', 1)
      break
    case 'costume':
      add('ALCHEMIST', 3)
      add('MUSE', 1)
      break
    case 'uniform':
      add('ANCHOR', 3)
      add('ORACLE', 1)
      break
  }

  switch (a.rhythm) {
    case 'ritual':
      add('ORACLE', 2)
      add('SOVEREIGN', 1)
      break
    case 'pulse':
      add('ICON', 2)
      add('PATHFINDER', 2)
      break
    case 'drift':
      add('MUSE', 2)
      add('GUARDIAN', 2)
      break
    case 'experiment':
      add('ALCHEMIST', 3)
      add('PATHFINDER', 1)
      break
  }

  return s
}

export function dominantArchetypes(
  scores: Record<StyleArchetypeId, number>,
): [StyleArchetypeId, StyleArchetypeId | null] {
  const sorted = [...IDS].sort((x, y) => scores[y] - scores[x])
  const top = sorted[0]
  const second = sorted[1]
  if (!second || scores[second] <= 0) return [top, null]
  if (scores[second] < scores[top] * 0.38) return [top, null]
  return [top, second]
}

export function buildArchetypeNarrative(primary: StyleArchetypeId, secondary: StyleArchetypeId | null): string {
  const p = ARCHETYPE_LABELS[primary]
  const s = secondary ? ARCHETYPE_LABELS[secondary] : null
  const blend = s
    ? `Ведущий архетип — «${p.title}»: ${p.tagline} Второй оттенок — «${s.title}»: ${s.tagline}`
    : `Ведущий архетип — «${p.title}»: ${p.tagline}`
  return `${blend} Это не «лейбл навсегда», а рабочая оптика: как вы собираете себя в пространстве и вещах.`
}
