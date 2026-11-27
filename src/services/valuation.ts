export type DcfInput = {
  freeCashFlow: number
  growth: number
  years: number
  discount: number
  terminalGrowth: number
  cash: number
  debt: number
  shares: number
}

export type DcfResult =
  | {
      ok: true
      cashFlows: number[]
      presentCashFlows: number[]
      terminalValue: number
      presentTerminal: number
      enterpriseValue: number
      equityValue: number
      perShare: number
    }
  | { ok: false; reason: 'rate' | 'years' | 'shares' | 'money' }

/** Gordon growth terminal value. Discount rate must exceed terminal growth. */
export function discountedCashFlow(input: DcfInput): DcfResult {
  if (!Number.isInteger(input.years) || input.years < 1 || input.years > 30) return { ok: false, reason: 'years' }
  if (!(input.shares > 0)) return { ok: false, reason: 'shares' }
  if (![input.freeCashFlow, input.growth, input.discount, input.terminalGrowth, input.cash, input.debt].every(Number.isFinite)) {
    return { ok: false, reason: 'money' }
  }
  if (!(input.discount > input.terminalGrowth)) return { ok: false, reason: 'rate' }
  if (input.discount <= -1) return { ok: false, reason: 'rate' }
  const cashFlows: number[] = []
  const presentCashFlows: number[] = []
  let fcf = input.freeCashFlow
  let presentSum = 0
  for (let year = 1; year <= input.years; year += 1) {
    fcf *= 1 + input.growth
    const present = fcf / (1 + input.discount) ** year
    cashFlows.push(fcf)
    presentCashFlows.push(present)
    presentSum += present
  }
  const terminalValue = (fcf * (1 + input.terminalGrowth)) / (input.discount - input.terminalGrowth)
  const presentTerminal = terminalValue / (1 + input.discount) ** input.years
  const enterpriseValue = presentSum + presentTerminal
  const equityValue = enterpriseValue + input.cash - input.debt
  return {
    ok: true,
    cashFlows,
    presentCashFlows,
    terminalValue,
    presentTerminal,
    enterpriseValue,
    equityValue,
    perShare: equityValue / input.shares,
  }
}

export function valueFromMultiple(input: {
  basis: 'pe' | 'ev-ebitda' | 'ev-revenue' | 'ps'
  multiple: number
  earnings: number | null
  ebitda: number | null
  revenue: number | null
  cash: number
  debt: number
  shares: number
}): { ok: true; equityValue: number; perShare: number } | { ok: false; reason: 'multiple' | 'basis' | 'shares' } {
  if (!(input.multiple > 0) || !Number.isFinite(input.multiple)) return { ok: false, reason: 'multiple' }
  if (!(input.shares > 0)) return { ok: false, reason: 'shares' }
  let equity: number | null = null
  if (input.basis === 'pe') {
    if (input.earnings == null || input.earnings <= 0) return { ok: false, reason: 'basis' }
    equity = input.earnings * input.multiple
  } else if (input.basis === 'ps') {
    if (input.revenue == null || input.revenue <= 0) return { ok: false, reason: 'basis' }
    equity = input.revenue * input.multiple
  } else if (input.basis === 'ev-ebitda') {
    if (input.ebitda == null || input.ebitda <= 0) return { ok: false, reason: 'basis' }
    equity = input.ebitda * input.multiple + input.cash - input.debt
  } else if (input.revenue == null || input.revenue <= 0) {
    return { ok: false, reason: 'basis' }
  } else {
    equity = input.revenue * input.multiple + input.cash - input.debt
  }
  return { ok: true, equityValue: equity, perShare: equity / input.shares }
}
