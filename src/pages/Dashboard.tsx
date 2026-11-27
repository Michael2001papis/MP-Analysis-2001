import { useNavigate } from 'react-router-dom'
import { ASSETS, DERIVED, MARKETS } from '../mocks/demoData'
import { Metric, Num, Pct } from '../components/bits'
import { useApp } from '../store/AppProvider'

export function Dashboard() {
  const app = useApp()
  const navigate = useNavigate()
  const sectors = new Map<string, number[]>()
  ASSETS.forEach((asset) => {
    const name = app.settings.lang === 'he' ? asset.sectorHe : asset.sector
    const bucket = sectors.get(name) ?? []
    bucket.push(DERIVED[asset.symbol].changePct)
    sectors.set(name, bucket)
  })
  const movers = [...ASSETS].sort((a, b) => DERIVED[b.symbol].changePct - DERIVED[a.symbol].changePct)
  const openValue = app.positions.reduce((sum, position) => sum + app.mark(position).marketValue, 0)
  return (
    <>
      <div className="page-title"><h2>{app.t('navDashboard')}</h2><span className="tag">{app.t('simulated')}</span></div>
      <section className="grid metrics">
        {MARKETS.map((market) => (
          <button key={market.symbol} className="card" onClick={() => navigate('/markets')}>
            <span className="muted">{app.settings.lang === 'he' ? market.nameHe : market.name}</span>
            <strong className="num">{market.unit === 'yield' ? market.value.toFixed(2) : market.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
            <Pct value={market.changePct} />
            <svg className="spark" viewBox="0 0 84 28" aria-hidden="true"><polyline fill="none" stroke="#3b82f6" strokeWidth="1.5" points={market.spark.map((value, index) => `${(index / (market.spark.length - 1)) * 84},${28 - ((value - Math.min(...market.spark)) / (Math.max(...market.spark) - Math.min(...market.spark) || 1)) * 26}`).join(' ')} /></svg>
          </button>
        ))}
      </section>
      <section className="grid two">
        <article className="card">
          <h2>{app.t('heatmap')}</h2>
          <div className="grid three">
            {[...sectors.entries()].map(([name, values]) => {
              const avg = values.reduce((sum, value) => sum + value, 0) / values.length
              return <div key={name} className="metric"><span>{name}</span><strong><Pct value={avg} /></strong></div>
            })}
          </div>
        </article>
        <article className="card">
          <h2>{app.t('movers')}</h2>
          {movers.slice(0, 5).map((asset) => (
            <button key={asset.symbol} className="nav-link" onClick={() => { app.select(asset.symbol); navigate('/research') }}>
              <b className="num">{asset.symbol}</b> <Pct value={DERIVED[asset.symbol].changePct} />
            </button>
          ))}
        </article>
      </section>
      <section className="grid three">
        <article className="card"><h2>{app.t('navWatchlist')}</h2>{app.list.symbols.length === 0 ? <p className="empty">{app.t('emptyWatch')}</p> : app.list.symbols.map((symbol) => <div key={symbol} className="row"><b className="num">{symbol}</b><Num value={DERIVED[symbol].price} /><Pct value={DERIVED[symbol].changePct} /></div>)}</article>
        <article className="card"><h2>{app.t('paper')}</h2><Metric label={app.t('cash')}><Num value={app.cash} /></Metric><Metric label={app.t('totalValue')}><Num value={openValue} /></Metric></article>
        <article className="card"><h2>{app.t('riskOverview')}</h2><p className="muted">{app.t('volMethod')}</p><p>{app.asset.symbol} <Num value={app.derived.volatility == null ? null : app.derived.volatility * 100} />%</p><p>{app.t('beta')} <Num value={app.derived.beta} /></p></article>
      </section>
    </>
  )
}
