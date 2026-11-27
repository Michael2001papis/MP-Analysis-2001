export type SizeResult =
  | {
      ok: true
      shares: number
      budget: number
      perShare: number
      value: number
      plannedLoss: number
      rewardRatio: number | null
    }
  | { ok: false; reason: 'balance' | 'risk' | 'price' | 'fee' | 'stop' | 'target' | 'size' }

/**
 * Whole-share size limited by the risk budget and by available cash.
 * Fees are reserved before the share count is rounded down.
 * A long idea requires the stop below the entry. A short idea requires the stop above it.
 */
export function positionSize(input: {
  balance: number
  riskPct: number
  entry: number
  stop: number
  fee: number
  target?: number | null
}): SizeResult {
  if (!(input.balance > 0) || !Number.isFinite(input.balance)) return { ok: false, reason: 'balance' }
  if (!(input.riskPct > 0) || input.riskPct > 100 || !Number.isFinite(input.riskPct)) return { ok: false, reason: 'risk' }
  if (!(input.entry > 0) || !(input.stop > 0) || !Number.isFinite(input.entry) || !Number.isFinite(input.stop)) {
    return { ok: false, reason: 'price' }
  }
  if (!(input.fee >= 0) || !Number.isFinite(input.fee)) return { ok: false, reason: 'fee' }
  const perShare = Math.abs(input.entry - input.stop)
  if (perShare === 0) return { ok: false, reason: 'stop' }
  const budget = (input.balance * input.riskPct) / 100
  const affordableRisk = budget - input.fee
  const affordableCash = input.balance - input.fee
  if (affordableRisk <= 0 || affordableCash <= 0) return { ok: false, reason: 'size' }
  const byRisk = Math.floor(affordableRisk / perShare)
  const byCapital = Math.floor(affordableCash / input.entry)
  const shares = Math.min(byRisk, byCapital)
  if (shares < 1) return { ok: false, reason: 'size' }
  let rewardRatio: number | null = null
  if (input.target != null) {
    if (!(input.target > 0) || !Number.isFinite(input.target)) return { ok: false, reason: 'target' }
    const risk = input.entry - input.stop
    const reward = input.target - input.entry
    const aligned = (risk > 0 && reward > 0) || (risk < 0 && reward < 0)
    if (!aligned) return { ok: false, reason: 'target' }
    rewardRatio = Math.abs(reward / risk)
  }
  return {
    ok: true,
    shares,
    budget,
    perShare,
    value: shares * input.entry,
    plannedLoss: shares * perShare + input.fee,
    rewardRatio,
  }
}
