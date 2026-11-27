import { useEffect, useMemo, useState } from 'react'
import { ASSETS, CALENDAR, DERIVED } from '../mocks/demoData'
import { Num, Pct } from '../components/bits'
import { formatDateTime } from '../services/format'
import { useApp } from '../store/AppProvider'

export function Analysts() {
  const app = useApp()
  const block = app.asset.analysts
  if (!block) return <article className="card"><p>{app.t('notCompanyMetric')}</p></article>
  const upside = ((block.average - app.derived.price) / app.derived.price) * 100
  return (
    <article className="card">
      <h2>{app.t('navAnalysts')}</h2>
      <p className="tag">{app.t('simulated')}</p>
      <div className="grid metrics">
        <p>Strong Buy <span className="num">{block.strongBuy}</span></p>
        <p>Buy <span className="num">{block.buy}</span></p>
        <p>Hold <span className="num">{block.hold}</span></p>
        <p>Sell <span className="num">{block.sell}</span></p>
        <p>Strong Sell <span className="num">{block.strongSell}</span></p>
      </div>
      <p>{app.t('price')} <Num value={app.derived.price} /> → <Num value={block.average} /> <Pct value={upside} /></p>
      <p className="muted">Low <Num value={block.low} /> · Median <Num value={block.median} /> · High <Num value={block.high} /> · {block.horizon} · {block.asOf}</p>
      {block.changes.map((change) => <p key={change.date}>{change.firm}: {change.from} → {change.to} <span className="num">{change.date}</span></p>)}
      <p className="muted">{app.t('notRating')}</p>
    </article>
  )
}

export function Ownership() {
  const app = useApp()
  if (app.asset.holders.length === 0) return <article className="card"><p>{app.t('notCompanyMetric')}</p></article>
  return (
    <article className="card">
      <h2>{app.t('navOwnership')}</h2>
      <p className="muted">{app.t('holdersDelay')}</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>{app.t('shares')}</th><th>%</th><th>{app.t('totalValue')}</th><th>{app.t('change')}</th><th>{app.t('sourceDemo')}</th></tr></thead>
          <tbody>
            {app.asset.holders.map((holder) => (
              <tr key={holder.name}>
                <td>{holder.name}</td>
                <td><Num value={holder.shares} digits={0} /></td>
                <td><Num value={(holder.shares / app.derived.shares) * 100} /></td>
                <td><Num value={holder.shares * app.derived.price} compact /></td>
                <td><Num value={holder.shares - holder.previousShares} digits={0} /></td>
                <td>{holder.source}<br />{holder.periodEnd} / {holder.filedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}

export function Investments() {
  const app = useApp()
  return (
    <article className="card">
      <h2>{app.t('navInvestments')}</h2>
      <p className="muted">{app.t('fewerInvestments')} {app.t('partnershipNote')}</p>
      {app.asset.investments.length === 0 ? <p className="empty">{app.t('unavailable')}</p> : (
        <table>
          <tbody>
            {app.asset.investments.map((item) => (
              <tr key={item.company}><td>{item.company}</td><td className="num">{item.ticker ?? app.t('unavailable')}</td><td>{item.type}</td><td><Num value={item.ownershipPct} /></td><td><Num value={item.value} compact /></td><td>{item.reportedAt}</td><td>{item.source}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  )
}

export function Competitors() {
  const app = useApp()
  const defaults = useMemo(() => ASSETS.filter((asset) => asset.sector === app.asset.sector && asset.symbol !== app.asset.symbol).map((asset) => asset.symbol), [app.asset])
  const [removed, setRemoved] = useState<string[]>([])
  const [added, setAdded] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  useEffect(() => { setRemoved([]); setAdded([]) }, [app.asset.symbol])
  const symbols = [...defaults.filter((symbol) => !removed.includes(symbol)), ...added]
  return (
    <article className="card">
      <h2>{app.t('navCompetitors')}</h2>
      <p className="muted">{app.t('peerMethod')} {app.t('fiscalNote')}</p>
      <form className="row" onSubmit={(event) => { event.preventDefault(); if (ASSETS.some((asset) => asset.symbol === draft.toUpperCase())) setAdded((current) => [...current, draft.toUpperCase()]); setDraft('') }}>
        <input className="input" aria-label={app.t('compareAdd')} value={draft} onChange={(event) => setDraft(event.target.value)} />
        <button className="btn primary">{app.t('compareAdd')}</button>
      </form>
      <div className="table-wrap">
        <table>
          <thead><tr><th></th><th>{app.asset.symbol}</th>{symbols.map((symbol) => <th key={symbol}>{symbol} <button className="btn ghost" onClick={() => setRemoved((current) => [...current, symbol])}>{app.t('remove')}</button></th>)}</tr></thead>
          <tbody>
            {['marketCap', 'pe', 'revenueGrowth', 'grossMargin', 'operatingMargin', 'netMargin'].map((key) => (
              <tr key={key}><th>{key}</th><td><Num value={numberAt(app.asset.symbol, key)} /></td>{symbols.map((symbol) => <td key={symbol}><Num value={numberAt(symbol, key)} /></td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}

function numberAt(symbol: string, key: string) {
  const data = DERIVED[symbol]
  if (!data) return null
  if (key === 'marketCap') return data.marketCap
  if (key === 'pe') return data.pe
  if (key === 'revenueGrowth') return data.revenueGrowth == null ? null : data.revenueGrowth * 100
  if (key === 'grossMargin') return data.grossMargin == null ? null : data.grossMargin * 100
  if (key === 'operatingMargin') return data.operatingMargin == null ? null : data.operatingMargin * 100
  return data.netMargin == null ? null : data.netMargin * 100
}

export function News() {
  const app = useApp()
  return (
    <article className="card">
      <h2>{app.t('navNews')}</h2>
      <p className="muted">{app.t('noLiveNews')}</p>
      {app.asset.news.map((item) => (
        <article key={item.id}>
          <h3>{app.settings.lang === 'he' ? item.headlineHe : item.headline}</h3>
          <p>{app.settings.lang === 'he' ? item.summaryHe : item.summary}</p>
          <p className="muted">{item.publisher} · {formatDateTime(app.settings.lang, item.publishedAt)} · {item.category} · {item.sentiment} · {app.t('simulated')}</p>
        </article>
      ))}
    </article>
  )
}

export function Calendar() {
  const app = useApp()
  const [importance, setImportance] = useState('all')
  const rows = CALENDAR.filter((event) => importance === 'all' || event.importance === importance)
  return (
    <article className="card">
      <h2>{app.t('navCalendar')}</h2>
      <p className="muted">{app.t('calendarNote')}</p>
      <select className="input" aria-label={app.t('sort')} value={importance} onChange={(event) => setImportance(event.target.value)}>
        <option value="all">{app.t('all')}</option><option value="high">high</option><option value="medium">medium</option>
      </select>
      <table>
        <thead><tr><th></th><th>US</th><th></th><th>{app.t('unavailable')}</th></tr></thead>
        <tbody>{rows.map((event) => <tr key={event.id}><td>{app.settings.lang === 'he' ? event.nameHe : event.name}</td><td className="num">{event.date} {event.time}</td><td>{event.tz}</td><td>{event.importance} · {event.source}</td></tr>)}</tbody>
      </table>
    </article>
  )
}

export function Report() {
  const app = useApp()
  const text = useMemo(() => {
    const asset = app.asset
    const data = app.derived
    return [
      app.t('brand'), app.t('tagline'), app.t('motto'), `${app.t('creator')}: Michael Papismedov`,
      `${asset.symbol} | ${asset.exchange} | USD | ${app.t('modeDemo')}`, app.t('demoBanner'),
      `${app.t('price')}: ${data.price.toFixed(2)} (${data.changePct.toFixed(2)}%)`,
      `RSI: ${data.rsi?.toFixed(2) ?? app.t('unavailable')}`,
      `P/E: ${data.pe?.toFixed(2) ?? app.t('unavailable')}`,
      app.t('sourcesBody'), app.t('disclaimer'),
    ].join('\n')
  }, [app])
  return (
    <article className="card">
      <h2>{app.t('navReport')}</h2>
      <pre>{text}</pre>
      <div className="row">
        <button className="btn primary" onClick={() => navigator.clipboard.writeText(text).then(() => app.setNotice(app.t('copyDone'))).catch(() => app.setNotice(app.t('copyFail')))}>{app.t('copy')}</button>
        <button className="btn" onClick={() => {
          const blob = new Blob([text], { type: 'text/plain' })
          const url = URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = `MP_Analysis_2001_${app.asset.symbol}_demo.txt`
          link.click()
          URL.revokeObjectURL(url)
          app.setNotice(app.t('exportDone'))
        }}>{app.t('download')}</button>
      </div>
    </article>
  )
}

export function Sources() {
  const app = useApp()
  return (
    <article className="card">
      <h2>{app.t('navSources')}</h2>
      <p>{app.t('sourcesBody')}</p>
      <p>{app.t('connectedOff')}</p>
      <p>{app.t('advancedOff')}</p>
      <p className="tag">{app.t('simulated')}</p>
    </article>
  )
}
