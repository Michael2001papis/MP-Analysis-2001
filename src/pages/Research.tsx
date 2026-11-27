import { useMemo, useState } from 'react'
import type { Candle, Statement } from '../mocks/demoData'
import { Metric, Num, Pct } from '../components/bits'
import { PriceChart } from '../components/PriceChart'
import { useApp, type RangeKey } from '../store/AppProvider'

const RANGES: RangeKey[] = ['1D', '5D', '1M', '3M', '6M', 'YTD', '1Y', '5Y', 'MAX']

export function sliceRange(candles: Candle[], intraday: Candle[], range: RangeKey) {
  if (range === '1D') return intraday
  if (range === '5D') return candles.slice(-5)
  if (range === '1M') return candles.slice(-21)
  if (range === '3M') return candles.slice(-63)
  if (range === '6M') return candles.slice(-126)
  if (range === '1Y') return candles.slice(-252)
  if (range === '5Y') return candles.slice(-1260)
  if (range === 'YTD') return candles.filter((candle) => candle.time.startsWith('2026'))
  return candles
}

function ChartBlock() {
  const app = useApp()
  const [type, setType] = useState<'candle' | 'line' | 'area'>('candle')
  const [show, setShow] = useState({ sma20: true, sma50: true, sma200: false, ema20: false, bb: false, volume: true })
  const candles = useMemo(() => sliceRange(app.asset.candles, app.asset.intraday, app.settings.range), [app.asset, app.settings.range])
  const toggle = (key: keyof typeof show) => setShow((current) => ({ ...current, [key]: !current[key] }))
  return (
    <article className="card">
      <div className="row">
        {RANGES.map((range) => <button key={range} className={`btn${app.settings.range === range ? ' primary' : ''}`} onClick={() => app.setSettings({ ...app.settings, range })}>{range}</button>)}
        <button className={`btn${type === 'candle' ? ' primary' : ''}`} onClick={() => setType('candle')}>{app.t('candle')}</button>
        <button className={`btn${type === 'line' ? ' primary' : ''}`} onClick={() => setType('line')}>{app.t('line')}</button>
        <button className={`btn${type === 'area' ? ' primary' : ''}`} onClick={() => setType('area')}>{app.t('area')}</button>
        <button className="btn" onClick={() => setShow((current) => ({ ...current, sma20: !current.sma20 }))}>SMA20</button>
        <button className="btn" onClick={() => toggle('sma50')}>SMA50</button>
        <button className="btn" onClick={() => toggle('sma200')}>SMA200</button>
        <button className="btn" onClick={() => toggle('ema20')}>EMA20</button>
        <button className="btn" onClick={() => toggle('bb')}>BB</button>
        <button className="btn" onClick={() => hostFullscreen()}>{app.t('fullscreen')}</button>
      </div>
      {app.settings.range === '1D' && show.sma200 && <p className="muted">{app.t('insufficient')}</p>}
      <div id="price-chart"><PriceChart candles={candles} chartType={type} show={show} /></div>
      <div className="table-wrap">
        <table>
          <caption>{app.t('chartTable')}</caption>
          <thead><tr><th>Time</th><th>O</th><th>H</th><th>L</th><th>C</th><th>V</th></tr></thead>
          <tbody>{candles.slice(-6).map((candle) => <tr key={candle.time}><td className="num">{candle.time.slice(0, 16)}</td><td><Num value={candle.open} /></td><td><Num value={candle.high} /></td><td><Num value={candle.low} /></td><td><Num value={candle.close} /></td><td><Num value={candle.volume} digits={0} /></td></tr>)}</tbody>
        </table>
      </div>
    </article>
  )
}

function hostFullscreen() {
  const node = document.getElementById('price-chart')
  if (node?.requestFullscreen) void node.requestFullscreen()
}

export function Overview() {
  const app = useApp()
  const asset = app.asset
  const data = app.derived
  return (
    <>
      <div className="page-title"><div><h2>{app.settings.lang === 'he' ? asset.nameHe : asset.name}</h2><p className="muted"><span className="num">{asset.symbol}</span> · {asset.exchange} · {asset.kind === 'etf' ? 'ETF' : asset.sector}</p></div><span className="tag">{app.t('simulated')}</span></div>
      <p>{app.settings.lang === 'he' ? asset.descriptionHe : asset.description}</p>
      <section className="grid metrics">
        <Metric label={app.t('price')}><Num value={data.price} /></Metric>
        <Metric label={app.t('change')}><Pct value={data.changePct} /></Metric>
        <Metric label={app.t('marketCap')}><Num value={data.marketCap} compact /></Metric>
        <Metric label={app.t('volume')}><Num value={data.volume} digits={0} /></Metric>
      </section>
      <ChartBlock />
      <section className="grid two">
        <article className="card">
          <h3>{app.t('navResearch')}</h3>
          <p>{app.t('ceo')}: {app.t('unavailable')}</p>
          <p>{app.t('headquarters')}: {app.t('unavailable')}</p>
          <p>{app.t('employees')}: {app.t('unavailable')}</p>
          <p>{app.t('earningsDate')}: {app.t('unavailable')}</p>
          <p>{asset.website ? <a href={asset.website} target="_blank" rel="noreferrer">{asset.website}</a> : app.t('unavailable')}</p>
          <p className="muted">{app.t('websiteIdentity')}</p>
          {asset.kind === 'etf' && <p>{app.t('notCompanyMetric')} <Num value={asset.expenseRatio == null ? null : asset.expenseRatio * 100} />%</p>}
        </article>
        <article className="card">
          <h3>{app.t('contribution')}</h3>
          {data.score.parts.map((part) => <p key={part.key}>{part.key} <Num value={part.score} /> / <span className="num">{part.weight * 100}</span></p>)}
          <p>{data.score.overall == null ? app.t('scoreWithheld') : <Num value={data.score.overall} />}</p>
          <p className="muted">{app.t('notRating')} {app.t('scoreMethod')}</p>
        </article>
      </section>
    </>
  )
}

export function Fundamentals() {
  const app = useApp()
  const data = app.derived
  if (app.asset.kind === 'etf') return <article className="card"><h2>{app.t('navFundamentals')}</h2><p>{app.t('notCompanyMetric')}</p></article>
  const rows: [string, number | null, string][] = [
    ['P/E', data.pe, app.t('peMethod')], ['Forward P/E', data.forwardPe, app.t('simulated')], ['PEG', data.peg, app.t('pegMethod')],
    ['P/S', data.ps, 'Market cap / revenue'], ['P/B', data.pb, 'Market cap / equity'], ['EV/EBITDA', data.evEbitda, 'Enterprise value / (operating income + depreciation)'],
    ['FCF yield', data.fcfYield == null ? null : data.fcfYield * 100, 'FCF / market cap'], ['Gross margin', data.grossMargin == null ? null : data.grossMargin * 100, 'Gross profit / revenue'],
    ['Operating margin', data.operatingMargin == null ? null : data.operatingMargin * 100, ''], ['Net margin', data.netMargin == null ? null : data.netMargin * 100, ''],
    ['ROE', data.roe == null ? null : data.roe * 100, ''], ['ROIC', data.roic == null ? null : data.roic * 100, app.t('roicMethod')],
    ['Revenue growth', data.revenueGrowth == null ? null : data.revenueGrowth * 100, ''], ['Current ratio', data.currentRatio, ''], ['Debt / equity', data.debtToEquity, ''],
  ]
  return (
    <article className="card">
      <h2>{app.t('navFundamentals')}</h2>
      <p className="muted">{app.t('fiscalNote')}</p>
      <div className="table-wrap"><table><tbody>{rows.map(([label, value, note]) => <tr key={label}><th>{label}</th><td><Num value={value} /></td><td className="muted">{note}</td></tr>)}</tbody></table></div>
    </article>
  )
}

export function Technical() {
  const app = useApp()
  const data = app.derived
  const trend = data.trend === 'insufficient' ? app.t('insufficient') : app.t(data.trend)
  return (
    <>
      <ChartBlock />
      <section className="grid metrics">
        <Metric label="RSI 14"><Num value={data.rsi} /></Metric>
        <Metric label="MACD 12,26,9"><Num value={data.macd} /></Metric>
        <Metric label="ATR 14"><Num value={data.atr} /></Metric>
        <Metric label={app.t('beta')}><Num value={data.beta} /></Metric>
        <Metric label="SMA 20"><Num value={data.sma20} /></Metric>
        <Metric label="SMA 50"><Num value={data.sma50} /></Metric>
        <Metric label="SMA 200"><Num value={data.sma200} /></Metric>
        <Metric label={trend}><Num value={data.volatility == null ? null : data.volatility * 100} /></Metric>
      </section>
      <article className="note"><p>{app.t('betaMethod')}</p><p>{app.t('swingMethod')} <Num value={data.support} /> / <Num value={data.resistance} /></p><p>{app.t('volMethod')}</p><p className="muted">{trend}. {app.t('notRating')}</p></article>
    </>
  )
}

const LINES: { key: keyof Statement; label: string }[] = [
  { key: 'revenue', label: 'Revenue' }, { key: 'cogs', label: 'Cost of revenue' }, { key: 'grossProfit', label: 'Gross profit' },
  { key: 'operatingIncome', label: 'Operating income' }, { key: 'netIncome', label: 'Net income' }, { key: 'dilutedEps', label: 'Diluted EPS' },
  { key: 'cash', label: 'Cash' }, { key: 'totalAssets', label: 'Total assets' }, { key: 'totalLiabilities', label: 'Total liabilities' },
  { key: 'equity', label: 'Equity' }, { key: 'totalDebt', label: 'Debt' }, { key: 'operatingCashFlow', label: 'Operating cash flow' },
  { key: 'freeCashFlow', label: 'Free cash flow' },
]

export function Statements() {
  const app = useApp()
  const [mode, setMode] = useState<'annual' | 'quarter'>('annual')
  if (app.asset.kind === 'etf') return <article className="card"><p>{app.t('notCompanyMetric')}</p></article>
  const rows = mode === 'annual' ? app.asset.annual : app.asset.quarterly
  return (
    <article className="card">
      <div className="row"><h2>{app.t('navStatements')}</h2><button className="btn" onClick={() => setMode('annual')}>{app.t('statementsAnnual')}</button><button className="btn" onClick={() => setMode('quarter')}>{app.t('statementsQuarter')}</button></div>
      <p className="muted">{app.t('fiscalNote')} {mode === 'quarter' ? app.t('quarterlyYoy') : app.t('yoy')}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>USD</th>{rows.map((row) => <th key={row.label}>{row.label}</th>)}{mode === 'annual' && <th>{app.t('yoy')}</th>}</tr></thead>
          <tbody>
            {LINES.map((line) => {
              const last = rows[rows.length - 1]?.[line.key]
              const prev = rows[rows.length - 2]?.[line.key]
              const yoy = typeof last === 'number' && typeof prev === 'number' && prev !== 0 ? (last / prev - 1) * 100 : null
              return <tr key={line.key}><th>{line.label}</th>{rows.map((row) => <td key={row.label}><Num value={row[line.key] as number} digits={line.key === 'dilutedEps' ? 2 : 0} /></td>)}{mode === 'annual' && <td><Pct value={yoy} /></td>}</tr>
            })}
          </tbody>
        </table>
      </div>
    </article>
  )
}
