export type ScorePart = { key: string; weight: number; score: number | null }

export type ScoreInput = {
  grossMargin: number | null
  operatingMargin: number | null
  roe: number | null
  pe: number | null
  earningsGrowth: number | null
  rsi: number | null
  aboveSma50: boolean | null
  currentRatio: number | null
  debtToEquity: number | null
  volatility: number | null
}

const clamp = (value: number) => Math.max(0, Math.min(100, value))

/**
 * Transparent demo score. Missing inputs leave the category null.
 * The overall score is withheld unless every category is available.
 * This is not a credit rating.
 */
export function researchScore(input: ScoreInput): { overall: number | null; parts: ScorePart[] } {
  let fundamental: number | null = null
  if (input.grossMargin != null && input.operatingMargin != null && input.roe != null) {
    fundamental = clamp(
      (clamp((input.grossMargin / 0.75) * 100) + clamp((input.operatingMargin / 0.4) * 100) + clamp((input.roe / 0.35) * 100)) / 3,
    )
  }
  let valuation: number | null = null
  if (input.pe != null && input.pe > 0) valuation = clamp(100 - (input.pe - 12) * 2)
  let growth: number | null = null
  if (input.earningsGrowth != null) growth = clamp((input.earningsGrowth / 0.35) * 100)
  let technical: number | null = null
  if (input.rsi != null && input.aboveSma50 != null) {
    technical = clamp(100 - Math.abs(input.rsi - 55) * 2.2 + (input.aboveSma50 ? 8 : -8))
  }
  let health: number | null = null
  if (input.currentRatio != null && input.debtToEquity != null && input.debtToEquity >= 0) {
    health = clamp((clamp((input.currentRatio / 2) * 100) + clamp(100 - input.debtToEquity * 40)) / 2)
  }
  let risk: number | null = null
  if (input.volatility != null && input.volatility >= 0) risk = clamp(100 - (input.volatility / 0.6) * 100)

  const parts: ScorePart[] = [
    { key: 'fundamental', weight: 0.25, score: fundamental },
    { key: 'valuation', weight: 0.2, score: valuation },
    { key: 'growth', weight: 0.2, score: growth },
    { key: 'technical', weight: 0.15, score: technical },
    { key: 'health', weight: 0.1, score: health },
    { key: 'risk', weight: 0.1, score: risk },
  ]
  const overall = parts.some((part) => part.score == null)
    ? null
    : parts.reduce((sum, part) => sum + (part.score as number) * part.weight, 0)
  return { overall, parts }
}
