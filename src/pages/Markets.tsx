import { MARKETS } from '../mocks/demoData'
import { Pct } from '../components/bits'
import { formatDateTime } from '../services/format'
import { useApp } from '../store/AppProvider'

export function Markets() {
  const app = useApp()
  return (
    <>
      <div className="page-title"><h2>{app.t('navMarkets')}</h2><span className="tag">{app.t('simulated')}</span></div>
      <div className="table-wrap card">
        <table>
          <caption className="muted">{app.t('demoBanner')}</caption>
          <thead><tr><th>{app.t('search')}</th><th>{app.t('price')}</th><th>{app.t('change')}</th><th>{app.t('updated')}</th><th>{app.t('mode')}</th></tr></thead>
          <tbody>
            {MARKETS.map((market) => (
              <tr key={market.symbol}>
                <td><b className="num">{market.symbol}</b> {app.settings.lang === 'he' ? market.nameHe : market.name}</td>
                <td className="num">{market.value.toLocaleString(undefined, { maximumFractionDigits: 2 })} {market.unit}</td>
                <td><Pct value={market.changePct} /></td>
                <td className="num">{formatDateTime(app.settings.lang, market.time)}</td>
                <td>{app.t('simulated')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
