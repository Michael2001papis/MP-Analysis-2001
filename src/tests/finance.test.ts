import { describe, expect, it } from 'vitest'
import { ASSET_MAP } from '../mocks/demoData'
import { rsiWilder, sma } from '../services/indicators'
import { markPosition } from '../services/portfolio'
import { positionSize } from '../services/risk'
import { researchScore } from '../services/score'
import { discountedCashFlow } from '../services/valuation'

describe('indicators', () => {
  it('computes a 2-period SMA', () => {
    expect(sma([1, 2, 3, 4], 2)).toEqual([null, 1.5, 2.5, 3.5])
  })

  it('computes Wilder RSI from a hand-checked series', () => {
    const closes = [10, 11, 10, 12]
    const result = rsiWilder(closes, 2)
    expect(result[2]).toBeCloseTo(50, 6)
    expect(result[3]).toBeCloseTo(83.333333, 4)
  })

  it('does not invent a 200-period average from a short series', () => {
    expect(sma(Array.from({ length: 30 }, () => 10), 200).every((value) => value == null)).toBe(true)
  })
})

describe('portfolio mark', () => {
  it('matches the 10 shares at 100 versus a 120 reference price', () => {
    const marked = markPosition(10, 1000, 120)
    expect(marked.marketValue).toBe(1200)
    expect(marked.unrealized).toBe(200)
    expect(marked.returnPct).toBeCloseTo(20)
  })
})

describe('position size', () => {
  it('sizes the documented 1% risk example', () => {
    const result = positionSize({ balance: 10000, riskPct: 1, entry: 100, stop: 95, fee: 0 })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.budget).toBe(100)
      expect(result.perShare).toBe(5)
      expect(result.shares).toBe(20)
      expect(result.value).toBe(2000)
    }
  })

  it('rejects a stop that sits on the entry', () => {
    expect(positionSize({ balance: 10000, riskPct: 1, entry: 100, stop: 100, fee: 0 }).ok).toBe(false)
  })
})

describe('valuation and score', () => {
  it('rejects a terminal growth rate that is not below the discount rate', () => {
    const result = discountedCashFlow({
      freeCashFlow: 100,
      growth: 0.05,
      years: 5,
      discount: 0.08,
      terminalGrowth: 0.08,
      cash: 10,
      debt: 20,
      shares: 10,
    })
    expect(result.ok).toBe(false)
  })

  it('withholds the overall score when a category is missing', () => {
    const scored = researchScore({
      grossMargin: 0.5,
      operatingMargin: 0.2,
      roe: 0.15,
      pe: null,
      earningsGrowth: 0.1,
      rsi: 55,
      aboveSma50: true,
      currentRatio: 1.5,
      debtToEquity: 0.4,
      volatility: 0.2,
    })
    expect(scored.overall).toBeNull()
  })
})

describe('demonstration candles', () => {
  it('keeps NVDA candles internally consistent and ordered', () => {
    const candles = ASSET_MAP.NVDA.candles
    expect(candles.length).toBeGreaterThan(200)
    for (let i = 0; i < candles.length; i += 1) {
      const candle = candles[i]
      expect(candle.high).toBeGreaterThanOrEqual(Math.max(candle.open, candle.close))
      expect(candle.low).toBeLessThanOrEqual(Math.min(candle.open, candle.close))
      expect(candle.high).toBeGreaterThanOrEqual(candle.low)
      expect(candle.volume).toBeGreaterThanOrEqual(0)
      if (i > 0) expect(candle.time > candles[i - 1].time).toBe(true)
    }
  })
})
