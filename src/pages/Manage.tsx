import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ASSETS, DERIVED } from '../mocks/demoData'
import { Num, Pct } from '../components/bits'
import { positionSize } from '../services/risk'
import { discountedCashFlow } from '../services/valuation'
import { useApp } from '../store/AppProvider'

export function Screener() {
  const app = useApp()
  const navigate = useNavigate()
  const [sector, setSector] = useState('')
  const [cap, setCap] = useState('')
  const [pe, setPe] = useState('')
  const [rsi, setRsi] = useState('')
  const [growth, setGrowth] = useState('')
  const [sort, setSort] = useState('marketCap')
  const sectors = [...new Set(ASSETS.map((asset) => asset.sector))]
  const rows = useMemo(() => ASSETS.filter((asset) => {
    const data = DERIVED[asset.symbol]
    if (sector && asset.sector !== sector) return false
    if (cap && data.marketCap < Number(cap)) return false
    if (pe && (data.pe == null || data.pe > Number(pe))) return false
    if (rsi && (data.rsi == null || data.rsi > Number(rsi))) return false
    if (growth && (data.revenueGrowth == null || data.revenueGrowth * 100 < Number(growth))) return false
    return true
  }).sort((a, b) => (DERIVED[b.symbol].marketCap - DERIVED[a.symbol].marketCap) * (sort === 'change' ? 0 : 1) || DERIVED[b.symbol].changePct - DERIVED[a.symbol].changePct), [sector, cap, pe, rsi, growth, sort])
  return (
    <article className="card">
      <h2>{app.t('navScreener')}</h2>
      <div className="row">
        <select className="input" aria-label={app.t('sector')} value={sector} onChange={(event) => setSector(event.target.value)}><option value="">{app.t('all')}</option>{sectors.map((item) => <option key={item}>{item}</option>)}</select>
        <input className="input" aria-label={app.t('filterCap')} placeholder={app.t('filterCap')} value={cap} onChange={(event) => setCap(event.target.value)} />
        <input className="input" aria-label={app.t('filterPe')} placeholder={app.t('filterPe')} value={pe} onChange={(event) => setPe(event.target.value)} />
        <input className="input" aria-label={app.t('filterRsi')} placeholder={app.t('filterRsi')} value={rsi} onChange={(event) => setRsi(event.target.value)} />
        <input className="input" aria-label={app.t('filterGrowth')} placeholder={app.t('filterGrowth')} value={growth} onChange={(event) => setGrowth(event.target.value)} />
        <button className="btn" onClick={() => { setSector(''); setCap(''); setPe(''); setRsi(''); setGrowth('') }}>{app.t('reset')}</button>
        <select className="input" aria-label={app.t('sort')} value={sort} onChange={(event) => setSort(event.target.value)}><option value="marketCap">{app.t('marketCap')}</option><option value="change">{app.t('change')}</option></select>
      </div>
      <p>{app.t('results')}: <span className="num">{rows.length}</span></p>
      <div className="table-wrap">
        <table>
          <thead><tr><th></th><th>{app.t('price')}</th><th>{app.t('change')}</th><th>P/E</th><th>RSI</th><th></th></tr></thead>
          <tbody>
            {rows.map((asset) => (
              <tr key={asset.symbol}>
                <td><button className="btn ghost" onClick={() => { app.select(asset.symbol); navigate('/research') }}><b className="num">{asset.symbol}</b></button></td>
                <td><Num value={DERIVED[asset.symbol].price} /></td>
                <td><Pct value={DERIVED[asset.symbol].changePct} /></td>
                <td><Num value={DERIVED[asset.symbol].pe} /></td>
                <td><Num value={DERIVED[asset.symbol].rsi} /></td>
                <td><button className="btn" onClick={() => app.setNotice(app.addSymbol(asset.symbol) === 'duplicate' ? app.t('duplicate') : app.t('saved'))}>{app.t('addWatch')}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  )
}

export function Watch() {
  const app = useApp()
  const [symbol, setSymbol] = useState('')
  const [name, setName] = useState(app.list.name)
  return (
    <article className="card">
      <h2>{app.t('navWatchlist')}</h2>
      <div className="row">
        <select className="input" aria-label={app.t('navWatchlist')} value={app.list.id} onChange={(event) => { app.setActiveList(event.target.value); const next = app.lists.find((item) => item.id === event.target.value); if (next) setName(next.name) }}>
          {app.lists.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <button className="btn" onClick={() => app.createList('List')}>{app.t('newList')}</button>
        <input className="input" aria-label={app.t('rename')} value={name} onChange={(event) => setName(event.target.value)} />
        <button className="btn" onClick={() => app.renameList(name)}>{app.t('rename')}</button>
        <button className="btn" onClick={() => { if (window.confirm(app.t('deleteConfirm'))) app.deleteList() }}>{app.t('remove')}</button>
      </div>
      <form className="row" onSubmit={(event) => { event.preventDefault(); const result = app.addSymbol(symbol.trim().toUpperCase()); app.setNotice(result === 'duplicate' ? app.t('duplicate') : result === 'missing' ? app.t('searchEmpty') : app.t('saved')); if (result === 'ok') setSymbol('') }}>
        <input className="input" aria-label={app.t('search')} value={symbol} onChange={(event) => setSymbol(event.target.value)} />
        <button className="btn primary">{app.t('add')}</button>
      </form>
      {app.list.symbols.length === 0 ? <p className="empty">{app.t('emptyWatch')}</p> : (
        <table><tbody>{app.list.symbols.map((item) => <tr key={item}><td className="num">{item}</td><td><Num value={DERIVED[item].price} /></td><td><Pct value={DERIVED[item].changePct} /></td><td><button className="btn" onClick={() => app.removeSymbol(item)}>{app.t('remove')}</button></td></tr>)}</tbody></table>
      )}
    </article>
  )
}

export function Portfolio() {
  const app = useApp()
  const [symbol, setSymbol] = useState('NVDA')
  const [quantity, setQuantity] = useState('10')
  const [price, setPrice] = useState('100')
  const [fee, setFee] = useState('0')
  const parse = () => ({ symbol: symbol.toUpperCase(), quantity: Number(quantity), price: Number(price), fee: Number(fee) })
  const submit = (side: 'buy' | 'sell') => {
    const trade = parse()
    if (!ASSETS.some((asset) => asset.symbol === trade.symbol)) return app.setNotice(app.t('searchEmpty'))
    const result = side === 'buy' ? app.buy(trade.symbol, trade.quantity, trade.price, trade.fee) : app.sell(trade.symbol, trade.quantity, trade.price, trade.fee)
    const message = result === 'ok' ? app.t('saved') : result === 'qty' ? app.t('invalidQty') : result === 'cash' ? app.t('noCash') : result === 'shares' ? app.t('noShares') : app.t('invalidMoney')
    app.setNotice(message)
  }
  const invested = app.positions.reduce((sum, position) => sum + position.totalCost, 0)
  const value = app.positions.reduce((sum, position) => sum + app.mark(position).marketValue, 0)
  const realized = app.sales.reduce((sum, sale) => sum + sale.proceeds - sale.cost, 0)
  return (
    <article className="card">
      <h2>{app.t('paper')}</h2>
      <div className="grid metrics">
        <p>{app.t('cash')} <Num value={app.cash} /></p>
        <p>{app.t('invested')} <Num value={invested} /></p>
        <p>{app.t('totalValue')} <Num value={value} /></p>
        <p>{app.t('unrealized')} <Num value={value - invested} /></p>
        <p>{app.t('realized')} <Num value={realized} /></p>
      </div>
      <div className="row">
        <input className="input" aria-label="symbol" value={symbol} onChange={(event) => setSymbol(event.target.value)} />
        <input className="input" aria-label={app.t('quantity')} value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        <input className="input" aria-label={app.t('price')} value={price} onChange={(event) => setPrice(event.target.value)} />
        <input className="input" aria-label={app.t('fee')} value={fee} onChange={(event) => setFee(event.target.value)} />
        <button className="btn primary" onClick={() => submit('buy')}>{app.t('buy')}</button>
        <button className="btn" onClick={() => submit('sell')}>{app.t('sell')}</button>
      </div>
      {app.positions.length === 0 ? <p className="empty">{app.t('emptyPositions')}</p> : (
        <table><tbody>{app.positions.map((position) => {
          const marked = app.mark(position)
          return <tr key={position.id}><td className="num">{position.symbol}</td><td><Num value={position.quantity} digits={0} /></td><td>{app.t('avgCost')} <Num value={marked.averageCost} /></td><td><Num value={marked.marketValue} /></td><td><Num value={marked.unrealized} /></td><td><Pct value={marked.returnPct} /></td><td><button className="btn" onClick={() => { if (window.confirm(app.t('deleteConfirm'))) app.deletePosition(position.symbol) }}>{app.t('remove')}</button></td></tr>
        })}</tbody></table>
      )}
      <p className="muted">{app.t('disclaimer')}</p>
    </article>
  )
}

export function Risk() {
  const app = useApp()
  const [balance, setBalance] = useState('10000')
  const [risk, setRisk] = useState('1')
  const [entry, setEntry] = useState('100')
  const [stop, setStop] = useState('95')
  const [fee, setFee] = useState('0')
  const [target, setTarget] = useState('')
  const sized = positionSize({ balance: Number(balance), riskPct: Number(risk), entry: Number(entry), stop: Number(stop), fee: Number(fee), target: target === '' ? null : Number(target) })
  const latest = app.asset.annual.at(-1)
  const [growth, setGrowth] = useState('0.08')
  const [discount, setDiscount] = useState('0.1')
  const [terminal, setTerminal] = useState('0.03')
  const dcf = latest ? discountedCashFlow({ freeCashFlow: latest.freeCashFlow, growth: Number(growth), years: 5, discount: Number(discount), terminalGrowth: Number(terminal), cash: latest.cash, debt: latest.totalDebt, shares: latest.dilutedShares }) : null
  const [shock, setShock] = useState({ bull: '0.12', base: '0.05', bear: '-0.08' })
  const [multiple, setMultiple] = useState('22')
  return (
    <>
      <article className="card">
        <h2>{app.t('navRisk')}</h2>
        <div className="row">
          <input className="input" aria-label={app.t('account')} value={balance} onChange={(event) => setBalance(event.target.value)} />
          <input className="input" aria-label={app.t('riskPct')} value={risk} onChange={(event) => setRisk(event.target.value)} />
          <input className="input" aria-label={app.t('entry')} value={entry} onChange={(event) => setEntry(event.target.value)} />
          <input className="input" aria-label={app.t('stop')} value={stop} onChange={(event) => setStop(event.target.value)} />
          <input className="input" aria-label={app.t('fee')} value={fee} onChange={(event) => setFee(event.target.value)} />
          <input className="input" aria-label={app.t('target')} value={target} onChange={(event) => setTarget(event.target.value)} />
        </div>
        {sized.ok ? <p>{app.t('budget')} <Num value={sized.budget} /> · {app.t('perShare')} <Num value={sized.perShare} /> · {app.t('shares')} <Num value={sized.shares} digits={0} /> · {app.t('positionValue')} <Num value={sized.value} /> · {app.t('plannedLoss')} <Num value={sized.plannedLoss} /> · {app.t('reward')} <Num value={sized.rewardRatio} /></p> : <p className="error">{sized.reason}</p>}
        <p className="muted">{app.t('stopWarning')}</p>
        <p>{app.asset.symbol} {app.t('volMethod')} <Num value={app.derived.volatility == null ? null : app.derived.volatility * 100} /> · {app.t('beta')} <Num value={app.derived.beta} /></p>
      </article>
      <article className="card">
        <h2>{app.t('dcf')}</h2>
        {app.asset.kind === 'etf' || !dcf ? <p>{app.t('notCompanyMetric')}</p> : (
          <>
            <div className="row">
              <input className="input" aria-label={app.t('growth')} value={growth} onChange={(event) => setGrowth(event.target.value)} />
              <input className="input" aria-label={app.t('discount')} value={discount} onChange={(event) => setDiscount(event.target.value)} />
              <input className="input" aria-label={app.t('terminal')} value={terminal} onChange={(event) => setTerminal(event.target.value)} />
            </div>
            {dcf.ok ? <p>{app.t('output')} <Num value={dcf.perShare} /> · EV <Num value={dcf.enterpriseValue} compact /></p> : <p className="error">{app.t('rateError')}</p>}
          </>
        )}
      </article>
      <article className="card">
        <h2>{app.t('scenario')}</h2>
        <p className="muted">{app.t('scenarioNote')}</p>
        <input className="input" aria-label={app.t('multiple')} value={multiple} onChange={(event) => setMultiple(event.target.value)} />
        <div className="grid three">
          {(['bull', 'base', 'bear'] as const).map((key) => {
            const eps = app.derived.eps
            const illustrated = eps == null || eps <= 0 ? null : eps * (1 + Number(shock[key])) * Number(multiple)
            return <div key={key} className="metric"><span>{app.t(key)}</span><input className="input" aria-label={app.t('assumption')} value={shock[key]} onChange={(event) => setShock({ ...shock, [key]: event.target.value })} /><strong><Num value={illustrated} /></strong></div>
          })}
        </div>
      </article>
    </>
  )
}

export function Alerts() {
  const app = useApp()
  const [kind, setKind] = useState<'above' | 'below' | 'rsi' | 'volume'>('above')
  const [threshold, setThreshold] = useState('100')
  const dataFor = (symbol: string) => DERIVED[symbol]
  return (
    <article className="card">
      <h2>{app.t('navAlerts')}</h2>
      <p className="muted">{app.t('localAlerts')}</p>
      <form className="row" onSubmit={(event) => { event.preventDefault(); const value = Number(threshold); if (!(value > 0)) return app.setNotice(app.t('invalidMoney')); app.addAlert({ symbol: app.asset.symbol, kind, threshold: value }); app.setNotice(app.t('saved')) }}>
        <select className="input" aria-label={app.t('navAlerts')} value={kind} onChange={(event) => setKind(event.target.value as typeof kind)}>
          <option value="above">{app.t('alertAbove')}</option><option value="below">{app.t('alertBelow')}</option><option value="rsi">{app.t('alertRsi')}</option><option value="volume">{app.t('alertVolume')}</option>
        </select>
        <input className="input" aria-label={app.t('target')} value={threshold} onChange={(event) => setThreshold(event.target.value)} />
        <button className="btn primary">{app.t('add')}</button>
      </form>
      {app.alerts.map((alert) => {
        const data = dataFor(alert.symbol)
        const on = alert.enabled && ((alert.kind === 'above' && data.price > alert.threshold) || (alert.kind === 'below' && data.price < alert.threshold) || (alert.kind === 'rsi' && (data.rsi ?? 0) > alert.threshold) || (alert.kind === 'volume' && (data.relativeVolume ?? 0) > alert.threshold))
        return <div key={alert.id} className="row"><b className="num">{alert.symbol}</b> {alert.kind} <Num value={alert.threshold} /> <span>{on ? app.t('triggered') : app.t('idle')}</span><button className="btn" onClick={() => app.toggleAlert(alert.id)}>{app.t('enabled')}</button><button className="btn" onClick={() => app.deleteAlert(alert.id)}>{app.t('remove')}</button></div>
      })}
    </article>
  )
}

export function Settings() {
  const app = useApp()
  return (
    <article className="card">
      <h2>{app.t('navSettings')}</h2>
      <div className="row">
        <button className="btn" onClick={() => app.setSettings({ ...app.settings, lang: app.settings.lang === 'he' ? 'en' : 'he' })}>{app.t('language')}</button>
        <button className="btn" onClick={() => app.setSettings({ ...app.settings, theme: app.settings.theme === 'dark' ? 'light' : 'dark' })}>{app.t('theme')}</button>
      </div>
      <p>{app.t('mode')}: {app.t('modeDemo')}</p>
      <p>{app.t('about')}: {app.t('creator')} · {app.t('tagline')}</p>
      <button className="btn" onClick={() => { if (window.confirm(app.t('resetWarn'))) app.resetLocal() }}>{app.t('resetData')}</button>
    </article>
  )
}
