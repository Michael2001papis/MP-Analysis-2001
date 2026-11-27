/** Technical indicators calculated only from supplied observations. */

export function sma(values: number[], period: number): Array<number | null> {
  const out: Array<number | null> = Array(values.length).fill(null)
  if (period <= 0) return out
  let sum = 0
  for (let i = 0; i < values.length; i += 1) {
    sum += values[i]
    if (i >= period) sum -= values[i - period]
    if (i >= period - 1) out[i] = sum / period
  }
  return out
}

export function ema(values: number[], period: number): Array<number | null> {
  const out: Array<number | null> = Array(values.length).fill(null)
  if (period <= 0 || values.length < period) return out
  const k = 2 / (period + 1)
  let prev = 0
  for (let i = 0; i < period; i += 1) prev += values[i]
  prev /= period
  out[period - 1] = prev
  for (let i = period; i < values.length; i += 1) {
    prev = values[i] * k + prev * (1 - k)
    out[i] = prev
  }
  return out
}

/** Wilder RSI. The first value sits at index `period` (after `period` changes). */
export function rsiWilder(closes: number[], period = 14): Array<number | null> {
  const out: Array<number | null> = Array(closes.length).fill(null)
  if (period <= 0 || closes.length <= period) return out
  let gain = 0
  let loss = 0
  for (let i = 1; i <= period; i += 1) {
    const diff = closes[i] - closes[i - 1]
    if (diff >= 0) gain += diff
    else loss -= diff
  }
  let avgGain = gain / period
  let avgLoss = loss / period
  const at = (ag: number, al: number) => {
    if (al === 0) return ag === 0 ? 50 : 100
    return 100 - 100 / (1 + ag / al)
  }
  out[period] = at(avgGain, avgLoss)
  for (let i = period + 1; i < closes.length; i += 1) {
    const diff = closes[i] - closes[i - 1]
    const g = diff > 0 ? diff : 0
    const l = diff < 0 ? -diff : 0
    avgGain = (avgGain * (period - 1) + g) / period
    avgLoss = (avgLoss * (period - 1) + l) / period
    out[i] = at(avgGain, avgLoss)
  }
  return out
}

export function macd(closes: number[], fast = 12, slow = 26, signal = 9) {
  const fastLine = ema(closes, fast)
  const slowLine = ema(closes, slow)
  const line: Array<number | null> = closes.map((_, i) =>
    fastLine[i] != null && slowLine[i] != null ? (fastLine[i] as number) - (slowLine[i] as number) : null,
  )
  const compact: number[] = []
  const indexes: number[] = []
  line.forEach((value, index) => {
    if (value != null) {
      compact.push(value)
      indexes.push(index)
    }
  })
  const signalCompact = ema(compact, signal)
  const signalLine: Array<number | null> = Array(closes.length).fill(null)
  const histogram: Array<number | null> = Array(closes.length).fill(null)
  signalCompact.forEach((value, index) => {
    if (value == null) return
    const at = indexes[index]
    signalLine[at] = value
    histogram[at] = (line[at] as number) - value
  })
  return { macd: line, signal: signalLine, histogram }
}

/** Population standard deviation over each window. */
export function bollinger(closes: number[], period = 20, mult = 2) {
  const mid = sma(closes, period)
  const upper: Array<number | null> = Array(closes.length).fill(null)
  const lower: Array<number | null> = Array(closes.length).fill(null)
  for (let i = period - 1; i < closes.length; i += 1) {
    const center = mid[i]
    if (center == null) continue
    let sum = 0
    for (let j = 0; j < period; j += 1) {
      const delta = closes[i - j] - center
      sum += delta * delta
    }
    const sd = Math.sqrt(sum / period)
    upper[i] = center + mult * sd
    lower[i] = center - mult * sd
  }
  return { mid, upper, lower }
}

export function atr(bars: { high: number; low: number; close: number }[], period = 14): Array<number | null> {
  const out: Array<number | null> = Array(bars.length).fill(null)
  if (period <= 0 || bars.length < period) return out
  const tr = bars.map((bar, index) => {
    if (index === 0) return bar.high - bar.low
    return Math.max(
      bar.high - bar.low,
      Math.abs(bar.high - bars[index - 1].close),
      Math.abs(bar.low - bars[index - 1].close),
    )
  })
  let prev = 0
  for (let i = 0; i < period; i += 1) prev += tr[i]
  prev /= period
  out[period - 1] = prev
  for (let i = period; i < bars.length; i += 1) {
    prev = (prev * (period - 1) + tr[i]) / period
    out[i] = prev
  }
  return out
}

/** Sample standard deviation of log returns, annualized with 252 sessions. */
export function historicalVolatility(closes: number[], window = 20): number | null {
  if (window < 2 || closes.length < window + 1) return null
  const rets: number[] = []
  for (let i = closes.length - window; i < closes.length; i += 1) {
    if (closes[i - 1] <= 0 || closes[i] <= 0) return null
    rets.push(Math.log(closes[i] / closes[i - 1]))
  }
  const mean = rets.reduce((sum, value) => sum + value, 0) / rets.length
  const variance = rets.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (rets.length - 1)
  return Math.sqrt(variance) * Math.sqrt(252)
}

export function maxDrawdown(closes: number[]): number | null {
  if (closes.length < 2) return null
  let peak = closes[0]
  let worst = 0
  for (const close of closes) {
    if (close > peak) peak = close
    if (peak > 0) worst = Math.min(worst, (close - peak) / peak)
  }
  return worst
}

/**
 * Most recent 2-bar fractal on the last `lookback` bars.
 * A swing high is strictly higher than the two bars on each side.
 */
export function swingLevels(bars: { high: number; low: number }[], lookback = 80) {
  const slice = bars.slice(-lookback)
  const highs: number[] = []
  const lows: number[] = []
  for (let i = 2; i < slice.length - 2; i += 1) {
    const high = slice[i].high
    if (
      high > slice[i - 1].high &&
      high > slice[i - 2].high &&
      high > slice[i + 1].high &&
      high > slice[i + 2].high
    ) {
      highs.push(high)
    }
    const low = slice[i].low
    if (
      low < slice[i - 1].low &&
      low < slice[i - 2].low &&
      low < slice[i + 1].low &&
      low < slice[i + 2].low
    ) {
      lows.push(low)
    }
  }
  return {
    resistance: highs.length ? highs[highs.length - 1] : null,
    support: lows.length ? lows[lows.length - 1] : null,
  }
}

/** Beta of asset log returns against a benchmark. Covariance ratio, so n vs n-1 cancels. */
export function beta(assetCloses: number[], benchCloses: number[]): number | null {
  const n = Math.min(assetCloses.length, benchCloses.length)
  if (n < 60) return null
  const asset = assetCloses.slice(-n)
  const bench = benchCloses.slice(-n)
  const assetRets: number[] = []
  const benchRets: number[] = []
  for (let i = 1; i < asset.length; i += 1) {
    if (asset[i - 1] <= 0 || bench[i - 1] <= 0 || asset[i] <= 0 || bench[i] <= 0) return null
    assetRets.push(Math.log(asset[i] / asset[i - 1]))
    benchRets.push(Math.log(bench[i] / bench[i - 1]))
  }
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
  const assetMean = mean(assetRets)
  const benchMean = mean(benchRets)
  let covariance = 0
  let variance = 0
  for (let i = 0; i < assetRets.length; i += 1) {
    covariance += (assetRets[i] - assetMean) * (benchRets[i] - benchMean)
    variance += (benchRets[i] - benchMean) ** 2
  }
  if (variance === 0) return null
  return covariance / variance
}

export function lastNumber(values: Array<number | null>): number | null {
  for (let i = values.length - 1; i >= 0; i -= 1) {
    if (values[i] != null) return values[i]
  }
  return null
}
