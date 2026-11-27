import { atr, beta, bollinger, ema, historicalVolatility, lastNumber, macd, maxDrawdown, rsiWilder, sma, swingLevels } from '../services/indicators'
import { researchScore } from '../services/score'

export type Candle = { time: string; open: number; high: number; low: number; close: number; volume: number }
export type AssetKind = 'equity' | 'etf'
export type Statement = {
  label: string
  periodEnd: string
  fiscalYear: number
  quarter: number | null
  currency: 'USD'
  revenue: number
  cogs: number
  grossProfit: number
  opex: number
  depreciation: number
  operatingIncome: number
  interest: number
  pretax: number
  tax: number
  netIncome: number
  dilutedShares: number
  dilutedEps: number
  cash: number
  currentAssets: number
  nonCurrentAssets: number
  totalAssets: number
  currentLiabilities: number
  nonCurrentLiabilities: number
  totalLiabilities: number
  equity: number
  totalDebt: number
  operatingCashFlow: number
  investingCashFlow: number
  financingCashFlow: number
  capex: number
  freeCashFlow: number
  cashChange: number
}

export type DemoAsset = {
  symbol: string
  name: string
  nameHe: string
  kind: AssetKind
  exchange: string
  country: string
  sector: string
  sectorHe: string
  industry: string
  industryHe: string
  website: string | null
  expenseRatio: number | null
  description: string
  descriptionHe: string
  candles: Candle[]
  intraday: Candle[]
  annual: Statement[]
  quarterly: Statement[]
  dividendPerShare: number | null
  analysts: null | {
    strongBuy: number
    buy: number
    hold: number
    sell: number
    strongSell: number
    low: number
    median: number
    average: number
    high: number
    forwardEps: number
    horizon: string
    asOf: string
    changes: { firm: string; from: string; to: string; date: string }[]
  }
  holders: {
    name: string
    type: string
    shares: number
    previousShares: number
    periodEnd: string
    filedAt: string
    source: string
  }[]
  investments: {
    company: string
    ticker: string | null
    industry: string
    type: string
    shares: number | null
    ownershipPct: number | null
    value: number | null
    reportedAt: string
    source: string
  }[]
  news: {
    id: string
    headline: string
    headlineHe: string
    publisher: string
    publishedAt: string
    summary: string
    summaryHe: string
    category: string
    sentiment: 'bullish' | 'bearish' | 'neutral'
  }[]
}

export type Derived = {
  price: number
  previous: number
  change: number
  changePct: number
  volume: number
  averageVolume: number
  relativeVolume: number | null
  high52: number
  low52: number
  beta: number | null
  volatility: number | null
  maxDrawdown: number | null
  rsi: number | null
  atr: number | null
  macd: number | null
  macdSignal: number | null
  sma20: number | null
  sma50: number | null
  sma200: number | null
  ema9: number | null
  ema20: number | null
  bbUpper: number | null
  bbLower: number | null
  support: number | null
  resistance: number | null
  trend: 'bullish' | 'bearish' | 'neutral' | 'insufficient'
  marketCap: number
  shares: number
  revenue: number | null
  revenueGrowth: number | null
  earningsGrowth: number | null
  eps: number | null
  pe: number | null
  forwardPe: number | null
  peg: number | null
  ps: number | null
  pb: number | null
  ev: number | null
  evEbitda: number | null
  evRevenue: number | null
  fcfYield: number | null
  earningsYield: number | null
  grossMargin: number | null
  operatingMargin: number | null
  netMargin: number | null
  ebitdaMargin: number | null
  roe: number | null
  roa: number | null
  roic: number | null
  currentRatio: number | null
  quickRatio: number | null
  debtToEquity: number | null
  netDebt: number | null
  dividendYield: number | null
  score: ReturnType<typeof researchScore>
}

const AS_OF = Date.UTC(2026, 10, 26)

function mulberry32(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function tradingDays(count: number, endUtc: number) {
  const days: number[] = []
  const cursor = new Date(endUtc)
  while (days.length < count) {
    const weekday = cursor.getUTCDay()
    if (weekday !== 0 && weekday !== 6) days.push(cursor.getTime())
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  return days.reverse()
}

function normalize(open: number, high: number, low: number, close: number, volume: number) {
  return {
    open,
    close,
    high: Math.max(high, open, close),
    low: Math.min(low, open, close),
    volume: Math.max(0, Math.round(volume)),
  }
}

function makePath(dates: number[], seed: number, start: number, drift: number, vol: number, baseVolume: number, market?: number[]): Candle[] {
  const rand = mulberry32(seed)
  const candles: Candle[] = []
  let previous = start
  dates.forEach((time, index) => {
    const shock = (rand() + rand() + rand() - 1.5) * vol
    const common = market && index > 0 ? market[index - 1] * 0.85 : 0
    const close = Math.max(1, previous * (1 + drift + shock * 0.55 + common))
    const wick = Math.max(0.001, Math.abs(shock) * previous * (0.35 + rand()))
    const open = previous
    const high = Math.max(open, close) + wick * rand()
    const low = Math.min(open, close) - wick * rand()
    const bar = normalize(open, high, low, close, baseVolume * (0.7 + rand()))
    candles.push({ time: new Date(time).toISOString(), ...bar })
    previous = close
  })
  return candles
}

function intraday(last: Candle, seed: number): Candle[] {
  const rand = mulberry32(seed + 99)
  const bars = 78
  const start = new Date(last.time).getTime()
  let price = last.open
  const out: Candle[] = []
  for (let i = 0; i < bars; i += 1) {
    const progress = (i + 1) / bars
    const target = last.open + (last.close - last.open) * progress
    const close = i === bars - 1 ? last.close : Math.min(last.high, Math.max(last.low, target + (rand() - 0.5) * (last.high - last.low) * 0.12))
    const open = price
    const bar = normalize(open, Math.max(open, close), Math.min(open, close), close, last.volume / bars)
    out.push({ time: new Date(start + i * 5 * 60 * 1000).toISOString(), ...bar })
    price = close
  }
  out[12] = { ...out[12], ...normalize(out[12].open, last.high, out[12].low, out[12].close, out[12].volume) }
  out[40] = { ...out[40], ...normalize(out[40].open, out[40].high, last.low, out[40].close, out[40].volume) }
  return out
}

function statement(year: number, quarter: number | null, revenue: number, spec: EquitySpec, shares: number, priorCash: number): Statement {
  const cogs = revenue * (1 - spec.gross)
  const grossProfit = revenue - cogs
  const depreciation = revenue * 0.04
  const opex = revenue * spec.opex
  const operatingIncome = grossProfit - opex
  const interest = revenue * 0.008
  const pretax = operatingIncome - interest
  const tax = pretax > 0 ? pretax * 0.18 : 0
  const netIncome = pretax - tax
  const cash = Math.max(revenue * 0.22, 1)
  const currentAssets = cash + revenue * 0.16
  const nonCurrentAssets = revenue * 1.15
  const totalAssets = currentAssets + nonCurrentAssets
  let totalDebt = revenue * spec.debt
  const currentLiabilities = revenue * 0.18
  let nonCurrentLiabilities = totalDebt
  let totalLiabilities = currentLiabilities + nonCurrentLiabilities
  let equity = totalAssets - totalLiabilities
  if (equity <= totalAssets * 0.2) {
    totalDebt = revenue * 0.05
    nonCurrentLiabilities = totalDebt
    totalLiabilities = currentLiabilities + nonCurrentLiabilities
    equity = totalAssets - totalLiabilities
  }
  const capex = revenue * 0.06
  const operatingCashFlow = netIncome + depreciation
  const investingCashFlow = -capex
  const cashChange = cash - priorCash
  const financingCashFlow = cashChange - operatingCashFlow - investingCashFlow
  const label = quarter ? `${year} Q${quarter}` : String(year)
  const month = quarter ? quarter * 3 : 12
  return {
    label,
    periodEnd: new Date(Date.UTC(year, month, 0)).toISOString(),
    fiscalYear: year,
    quarter,
    currency: 'USD',
    revenue,
    cogs,
    grossProfit,
    opex,
    depreciation,
    operatingIncome,
    interest,
    pretax,
    tax,
    netIncome,
    dilutedShares: shares,
    dilutedEps: netIncome / shares,
    cash,
    currentAssets,
    nonCurrentAssets,
    totalAssets,
    currentLiabilities,
    nonCurrentLiabilities,
    totalLiabilities,
    equity,
    totalDebt,
    operatingCashFlow,
    investingCashFlow,
    financingCashFlow,
    capex,
    freeCashFlow: operatingCashFlow - capex,
    cashChange,
  }
}

type EquitySpec = {
  symbol: string
  name: string
  nameHe: string
  sector: string
  sectorHe: string
  industry: string
  industryHe: string
  website: string
  seed: number
  start: number
  drift: number
  vol: number
  shares: number
  revenue: number
  cagr: number
  gross: number
  opex: number
  debt: number
  dps: number | null
  volume: number
}

const EQUITIES: EquitySpec[] = [
  { symbol: 'NVDA', name: 'NVIDIA', nameHe: 'אנבידיה', sector: 'Technology', sectorHe: 'טכנולוגיה', industry: 'Semiconductors', industryHe: 'מוליכים למחצה', website: 'https://www.nvidia.com', seed: 11, start: 140, drift: 0.00055, vol: 0.026, shares: 24_000_000_000, revenue: 96_000_000_000, cagr: 0.22, gross: 0.72, opex: 0.2, debt: 0.1, dps: 0.16, volume: 42_000_000 },
  { symbol: 'AAPL', name: 'Apple', nameHe: 'אפל', sector: 'Technology', sectorHe: 'טכנולוגיה', industry: 'Consumer electronics', industryHe: 'אלקטרוניקה צרכנית', website: 'https://www.apple.com', seed: 12, start: 180, drift: 0.0003, vol: 0.016, shares: 15_000_000_000, revenue: 390_000_000_000, cagr: 0.06, gross: 0.46, opex: 0.14, debt: 0.12, dps: 1, volume: 55_000_000 },
  { symbol: 'MSFT', name: 'Microsoft', nameHe: 'מיקרוסופט', sector: 'Technology', sectorHe: 'טכנולוגיה', industry: 'Software', industryHe: 'תוכנה', website: 'https://www.microsoft.com', seed: 13, start: 320, drift: 0.00035, vol: 0.015, shares: 7_400_000_000, revenue: 260_000_000_000, cagr: 0.12, gross: 0.69, opex: 0.28, debt: 0.15, dps: 3, volume: 22_000_000 },
  { symbol: 'AMD', name: 'AMD', nameHe: 'AMD', sector: 'Technology', sectorHe: 'טכנולוגיה', industry: 'Semiconductors', industryHe: 'מוליכים למחצה', website: 'https://www.amd.com', seed: 14, start: 110, drift: 0.0004, vol: 0.03, shares: 1_620_000_000, revenue: 26_000_000_000, cagr: 0.14, gross: 0.5, opex: 0.28, debt: 0.08, dps: null, volume: 48_000_000 },
  { symbol: 'GOOGL', name: 'Alphabet', nameHe: 'אלפאבית', sector: 'Communication', sectorHe: 'תקשורת', industry: 'Internet', industryHe: 'אינטרנט', website: 'https://abc.xyz', seed: 15, start: 150, drift: 0.00032, vol: 0.018, shares: 12_300_000_000, revenue: 320_000_000_000, cagr: 0.11, gross: 0.57, opex: 0.28, debt: 0.04, dps: 0.8, volume: 24_000_000 },
  { symbol: 'AMZN', name: 'Amazon', nameHe: 'אמזון', sector: 'Consumer', sectorHe: 'צריכה', industry: 'Retail and cloud', industryHe: 'קמעונאות וענן', website: 'https://www.amazon.com', seed: 16, start: 170, drift: 0.00038, vol: 0.02, shares: 10_500_000_000, revenue: 620_000_000_000, cagr: 0.1, gross: 0.48, opex: 0.38, debt: 0.1, dps: null, volume: 36_000_000 },
  { symbol: 'META', name: 'Meta', nameHe: 'מטא', sector: 'Communication', sectorHe: 'תקשורת', industry: 'Social platforms', industryHe: 'פלטפורמות', website: 'https://investor.fb.com', seed: 17, start: 480, drift: 0.00042, vol: 0.024, shares: 2_530_000_000, revenue: 160_000_000_000, cagr: 0.16, gross: 0.81, opex: 0.42, debt: 0.08, dps: 2, volume: 16_000_000 },
  { symbol: 'TSLA', name: 'Tesla', nameHe: 'טסלה', sector: 'Consumer', sectorHe: 'צריכה', industry: 'Automotive', industryHe: 'רכב', website: 'https://ir.tesla.com', seed: 18, start: 210, drift: 0.0002, vol: 0.034, shares: 3_200_000_000, revenue: 98_000_000_000, cagr: 0.08, gross: 0.18, opex: 0.08, debt: 0.06, dps: null, volume: 90_000_000 },
]

const ETFS = [
  { symbol: 'SPY', name: 'SPDR S&P 500 ETF', nameHe: 'SPDR S&P 500', website: 'https://www.ssga.com', seed: 31, start: 520, drift: 0.00028, vol: 0.009, shares: 1_050_000_000, expense: 0.0009, volume: 70_000_000 },
  { symbol: 'QQQ', name: 'Invesco QQQ', nameHe: 'Invesco QQQ', website: 'https://www.invesco.com', seed: 32, start: 450, drift: 0.00036, vol: 0.012, shares: 620_000_000, expense: 0.002, volume: 40_000_000 },
]

function buildStatements(spec: EquitySpec) {
  const annual: Statement[] = []
  let priorCash = spec.revenue * 0.18
  for (let year = 2022; year <= 2025; year += 1) {
    const revenue = spec.revenue / (1 + spec.cagr) ** (2025 - year)
    const row = statement(year, null, revenue, spec, spec.shares, priorCash)
    annual.push(row)
    priorCash = row.cash
  }
  const latest = annual[annual.length - 1]
  const weights = [0.22, 0.24, 0.25, 0.29]
  const quarterly = weights.map((weight, index) => statement(2025, index + 1, latest.revenue * weight, spec, spec.shares, latest.cash * weight))
  return { annual, quarterly }
}

function buildHolders(shares: number, seed: number) {
  const rand = mulberry32(seed + 500)
  const names = ['Simulated Horizon Fund', 'Simulated North Capital', 'Simulated Harbor Trust', 'Simulated Atlas Advisers', 'Simulated Cedar Index']
  let pool = 0.46
  return names.map((name) => {
    const slice = pool * (0.22 + rand() * 0.15)
    pool -= slice
    const held = Math.round(shares * slice)
    const previous = Math.round(held * (0.86 + rand() * 0.22))
    return {
      name,
      type: 'institution',
      shares: held,
      previousShares: previous,
      periodEnd: '2026-09-30',
      filedAt: '2026-11-14',
      source: 'Demonstration filing — not a regulatory document',
    }
  })
}

const DATES = tradingDays(1300, AS_OF)
const SPY_CANDLES = makePath(DATES, 31, 520, 0.00028, 0.009, 70_000_000)
const MARKET_RETURNS = SPY_CANDLES.slice(1).map((candle, index) => candle.close / SPY_CANDLES[index].close - 1)

function buildEquity(spec: EquitySpec): DemoAsset {
  const candles = makePath(DATES, spec.seed, spec.start, spec.drift, spec.vol, spec.volume, MARKET_RETURNS)
  const price = candles[candles.length - 1].close
  const { annual, quarterly } = buildStatements(spec)
  const latest = annual[annual.length - 1]
  return {
    symbol: spec.symbol,
    name: spec.name,
    nameHe: spec.nameHe,
    kind: 'equity',
    exchange: 'NASDAQ',
    country: 'US',
    sector: spec.sector,
    sectorHe: spec.sectorHe,
    industry: spec.industry,
    industryHe: spec.industryHe,
    website: spec.website,
    expenseRatio: null,
    description: 'Demonstration profile. Every figure is simulated and is not a current company filing.',
    descriptionHe: 'פרופיל הדגמה. כל המספרים מדומים ואינם דיווח עדכני של החברה.',
    candles,
    intraday: intraday(candles[candles.length - 1], spec.seed),
    annual,
    quarterly,
    dividendPerShare: spec.dps,
    analysts: {
      strongBuy: 8,
      buy: 14,
      hold: 7,
      sell: 2,
      strongSell: 1,
      low: price * 0.82,
      median: price * 1.08,
      average: price * 1.11,
      high: price * 1.34,
      forwardEps: latest.dilutedEps * (1 + spec.cagr),
      horizon: '12m demonstration',
      asOf: '2026-11-20',
      changes: [
        { firm: 'Simulated Research Desk', from: 'Hold', to: 'Buy', date: '2026-11-12' },
      ],
    },
    holders: buildHolders(spec.shares, spec.seed),
    investments: spec.symbol === 'NVDA'
      ? [
          { company: 'Simulated Photonics Ltd', ticker: null, industry: 'Components', type: 'equity', shares: 4_200_000, ownershipPct: 6.5, value: 180_000_000, reportedAt: '2026-09-30', source: 'Demonstration disclosure' },
          { company: 'Simulated Edge Systems', ticker: 'SIMX', industry: 'Software', type: 'equity', shares: 1_100_000, ownershipPct: 3.2, value: 74_000_000, reportedAt: '2026-09-30', source: 'Demonstration disclosure' },
        ]
      : spec.symbol === 'MSFT'
        ? [{ company: 'Simulated Cloud Tools', ticker: null, industry: 'Software', type: 'equity', shares: 8_000_000, ownershipPct: 12, value: 420_000_000, reportedAt: '2026-06-30', source: 'Demonstration disclosure' }]
        : [],
    news: [
      { id: `${spec.symbol}-1`, headline: `${spec.symbol} demonstration earnings review`, headlineHe: `סקירת רווחים מדומה עבור ${spec.symbol}`, publisher: 'MP Demo Wire', publishedAt: '2026-11-18T14:00:00.000Z', summary: 'Sample item for the demonstration workspace. Not a published news story.', summaryHe: 'פריט לדוגמה בסביבת ההדגמה. זה אינו ידיעה שפורסמה.', category: 'earnings', sentiment: 'neutral' },
      { id: `${spec.symbol}-2`, headline: `${spec.symbol} demonstration product note`, headlineHe: `הערת מוצר מדומה עבור ${spec.symbol}`, publisher: 'MP Demo Wire', publishedAt: '2026-11-08T14:00:00.000Z', summary: 'Sample product note. No external article exists.', summaryHe: 'הערת מוצר לדוגמה. אין כתבה חיצונית.', category: 'product', sentiment: 'bullish' },
    ],
  }
}

function buildEtf(spec: (typeof ETFS)[number]): DemoAsset {
  const candles = spec.symbol === 'SPY' ? SPY_CANDLES : makePath(DATES, spec.seed, spec.start, spec.drift, spec.vol, spec.volume, MARKET_RETURNS)
  return {
    symbol: spec.symbol,
    name: spec.name,
    nameHe: spec.nameHe,
    kind: 'etf',
    exchange: 'NYSE Arca',
    country: 'US',
    sector: 'Fund',
    sectorHe: 'קרן',
    industry: 'ETF',
    industryHe: 'קרן סל',
    website: spec.website,
    expenseRatio: spec.expense,
    description: 'Demonstration ETF profile. Holdings and flows are not live fund data.',
    descriptionHe: 'פרופיל קרן להדגמה. אחזקות ותזרימים אינם נתוני קרן חיים.',
    candles,
    intraday: intraday(candles[candles.length - 1], spec.seed),
    annual: [],
    quarterly: [],
    dividendPerShare: null,
    analysts: null,
    holders: [],
    investments: [],
    news: [
      { id: `${spec.symbol}-1`, headline: `${spec.symbol} demonstration market note`, headlineHe: `הערת שוק מדומה עבור ${spec.symbol}`, publisher: 'MP Demo Wire', publishedAt: '2026-11-15T14:00:00.000Z', summary: 'Sample ETF note. Not a live article.', summaryHe: 'הערת קרן לדוגמה. לא כתבה חיה.', category: 'markets', sentiment: 'neutral' },
    ],
  }
}

export const ASSETS: DemoAsset[] = [...EQUITIES.map(buildEquity), ...ETFS.map(buildEtf)]
export const ASSET_MAP = Object.fromEntries(ASSETS.map((asset) => [asset.symbol, asset])) as Record<string, DemoAsset>

const spy = ASSET_MAP.SPY.candles.map((candle) => candle.close)

export function derive(asset: DemoAsset): Derived {
  const closes = asset.candles.map((candle) => candle.close)
  const volumes = asset.candles.map((candle) => candle.volume)
  const price = closes[closes.length - 1]
  const previous = closes[closes.length - 2]
  const sma20 = lastNumber(sma(closes, 20))
  const sma50 = lastNumber(sma(closes, 50))
  const sma200 = lastNumber(sma(closes, 200))
  const rsi = lastNumber(rsiWilder(closes, 14))
  const macdPack = macd(closes)
  const bands = bollinger(closes)
  const year = asset.candles.slice(-252)
  const latest = asset.annual[asset.annual.length - 1]
  const prior = asset.annual[asset.annual.length - 2]
  const marketCap = price * (asset.kind === 'equity' ? EQUITIES.find((item) => item.symbol === asset.symbol)!.shares : ETFS.find((item) => item.symbol === asset.symbol)!.shares)
  const shares = marketCap / price
  const revenue = latest?.revenue ?? null
  const eps = latest?.dilutedEps ?? null
  const revenueGrowth = latest && prior ? latest.revenue / prior.revenue - 1 : null
  const earningsGrowth = latest && prior && prior.dilutedEps > 0 ? latest.dilutedEps / prior.dilutedEps - 1 : null
  const pe = eps != null && eps > 0 ? price / eps : null
  const forwardEps = asset.analysts?.forwardEps ?? null
  const forwardPe = forwardEps != null && forwardEps > 0 ? price / forwardEps : null
  const peg = pe != null && earningsGrowth != null && earningsGrowth > 0 ? pe / (earningsGrowth * 100) : null
  const equity = latest?.equity ?? null
  const debt = latest?.totalDebt ?? null
  const cash = latest?.cash ?? null
  const ev = equity != null && debt != null && cash != null ? marketCap + debt - cash : null
  const ebitda = latest ? latest.operatingIncome + latest.depreciation : null
  const fcf = latest?.freeCashFlow ?? null
  const avgVol = volumes.slice(-20).reduce((sum, value) => sum + value, 0) / 20
  let trend: Derived['trend'] = 'insufficient'
  if (sma50 != null && sma200 != null) {
    if (price > sma50 && price > sma200) trend = 'bullish'
    else if (price < sma50 && price < sma200) trend = 'bearish'
    else trend = 'neutral'
  }
  const volatility = historicalVolatility(closes, 20)
  const score = researchScore({
    grossMargin: latest ? latest.grossProfit / latest.revenue : null,
    operatingMargin: latest ? latest.operatingIncome / latest.revenue : null,
    roe: latest && latest.equity > 0 ? latest.netIncome / latest.equity : null,
    pe,
    earningsGrowth,
    rsi,
    aboveSma50: sma50 == null ? null : price > sma50,
    currentRatio: latest && latest.currentLiabilities > 0 ? latest.currentAssets / latest.currentLiabilities : null,
    debtToEquity: latest && latest.equity > 0 ? latest.totalDebt / latest.equity : null,
    volatility,
  })
  return {
    price,
    previous,
    change: price - previous,
    changePct: (price / previous - 1) * 100,
    volume: volumes[volumes.length - 1],
    averageVolume: avgVol,
    relativeVolume: avgVol > 0 ? volumes[volumes.length - 1] / avgVol : null,
    high52: Math.max(...year.map((candle) => candle.high)),
    low52: Math.min(...year.map((candle) => candle.low)),
    beta: beta(closes, spy),
    volatility,
    maxDrawdown: maxDrawdown(closes),
    rsi,
    atr: lastNumber(atr(asset.candles, 14)),
    macd: lastNumber(macdPack.macd),
    macdSignal: lastNumber(macdPack.signal),
    sma20,
    sma50,
    sma200,
    ema9: lastNumber(ema(closes, 9)),
    ema20: lastNumber(ema(closes, 20)),
    bbUpper: lastNumber(bands.upper),
    bbLower: lastNumber(bands.lower),
    support: swingLevels(asset.candles).support,
    resistance: swingLevels(asset.candles).resistance,
    trend,
    marketCap,
    shares,
    revenue,
    revenueGrowth,
    earningsGrowth,
    eps,
    pe,
    forwardPe,
    peg,
    ps: revenue ? marketCap / revenue : null,
    pb: equity && equity > 0 ? marketCap / equity : null,
    ev,
    evEbitda: ev != null && ebitda != null && ebitda > 0 ? ev / ebitda : null,
    evRevenue: ev != null && revenue ? ev / revenue : null,
    fcfYield: fcf != null ? fcf / marketCap : null,
    earningsYield: eps != null ? eps / price : null,
    grossMargin: latest ? latest.grossProfit / latest.revenue : null,
    operatingMargin: latest ? latest.operatingIncome / latest.revenue : null,
    netMargin: latest ? latest.netIncome / latest.revenue : null,
    ebitdaMargin: latest && ebitda != null ? ebitda / latest.revenue : null,
    roe: latest && latest.equity > 0 ? latest.netIncome / latest.equity : null,
    roa: latest ? latest.netIncome / latest.totalAssets : null,
    roic: latest && ebitda != null && latest.equity + latest.totalDebt > 0 ? (latest.operatingIncome * 0.82) / (latest.equity + latest.totalDebt) : null,
    currentRatio: latest && latest.currentLiabilities > 0 ? latest.currentAssets / latest.currentLiabilities : null,
    quickRatio: latest && latest.currentLiabilities > 0 ? latest.cash / latest.currentLiabilities : null,
    debtToEquity: latest && latest.equity > 0 ? latest.totalDebt / latest.equity : null,
    netDebt: latest ? latest.totalDebt - latest.cash : null,
    dividendYield: asset.dividendPerShare != null ? asset.dividendPerShare / price : null,
    score,
  }
}

export const DERIVED = Object.fromEntries(ASSETS.map((asset) => [asset.symbol, derive(asset)])) as Record<string, Derived>

export type MarketQuote = {
  symbol: string
  name: string
  nameHe: string
  unit: 'index' | 'usd' | 'yield'
  value: number
  change: number
  changePct: number
  time: string
  spark: number[]
}

function market(symbol: string, name: string, nameHe: string, unit: MarketQuote['unit'], seed: number, start: number, vol: number): MarketQuote {
  const candles = makePath(DATES.slice(-40), seed, start, 0, vol, 1)
  const value = candles[candles.length - 1].close
  const previous = candles[candles.length - 2].close
  return {
    symbol,
    name,
    nameHe,
    unit,
    value,
    change: value - previous,
    changePct: (value / previous - 1) * 100,
    time: candles[candles.length - 1].time,
    spark: candles.map((candle) => candle.close),
  }
}

export const MARKETS: MarketQuote[] = [
  market('SPX', 'S&P 500', 'S&P 500', 'index', 41, 5600, 0.008),
  market('NDX', 'NASDAQ-100', 'נאסד״ק 100', 'index', 42, 20000, 0.011),
  market('DJI', 'Dow Jones', 'דאו ג׳ונס', 'index', 43, 42000, 0.007),
  market('RUT', 'Russell 2000', 'ראסל 2000', 'index', 44, 2200, 0.012),
  market('VIX', 'VIX', 'VIX', 'index', 45, 16, 0.04),
  market('DXY', 'US Dollar Index', 'מדד הדולר', 'index', 46, 104, 0.004),
  market('XAU', 'Gold', 'זהב', 'usd', 47, 2650, 0.008),
  market('WTI', 'Crude oil', 'נפט גולמי', 'usd', 48, 78, 0.016),
  market('BTC', 'Bitcoin', 'ביטקוין', 'usd', 49, 64000, 0.03),
  market('US10Y', 'US 10-year yield', 'תשואת אג״ח ל-10 שנים', 'yield', 50, 4.2, 0.01),
]

export const CALENDAR = [
  { id: 'fed', name: 'Federal Reserve rate decision', nameHe: 'החלטת ריבית של הפד', country: 'US', date: '2026-12-16', time: '21:00', tz: 'Asia/Jerusalem', importance: 'high', source: 'Demonstration calendar' },
  { id: 'cpi', name: 'CPI', nameHe: 'מדד המחירים לצרכן', country: 'US', date: '2026-12-10', time: '15:30', tz: 'Asia/Jerusalem', importance: 'high', source: 'Demonstration calendar' },
  { id: 'nfp', name: 'Nonfarm payrolls', nameHe: 'תעסוקה מחוץ לחקלאות', country: 'US', date: '2026-12-04', time: '15:30', tz: 'Asia/Jerusalem', importance: 'high', source: 'Demonstration calendar' },
  { id: 'gdp', name: 'GDP', nameHe: 'תוצר', country: 'US', date: '2026-12-23', time: '15:30', tz: 'Asia/Jerusalem', importance: 'medium', source: 'Demonstration calendar' },
]

export function searchHits(query: string) {
  const text = query.trim().toLowerCase()
  if (!text) return []
  const assets = ASSETS.filter((asset) =>
    [asset.symbol, asset.name, asset.nameHe, asset.exchange, asset.kind, asset.sector].join(' ').toLowerCase().includes(text),
  ).map((asset) => ({ kind: 'asset' as const, symbol: asset.symbol, name: asset.name, nameHe: asset.nameHe, detail: asset.exchange }))
  const markets = MARKETS.filter((item) => [item.symbol, item.name, item.nameHe].join(' ').toLowerCase().includes(text)).map((item) => ({
    kind: 'market' as const,
    symbol: item.symbol,
    name: item.name,
    nameHe: item.nameHe,
    detail: item.unit,
  }))
  return [...assets, ...markets].slice(0, 8)
}

export const DEMO_AS_OF = new Date(AS_OF).toISOString()
