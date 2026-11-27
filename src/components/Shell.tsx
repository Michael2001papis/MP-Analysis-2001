import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, Globe, Languages, Menu, Moon, PanelLeft, Search, Sun } from 'lucide-react'
import { searchHits } from '../mocks/demoData'
import { formatDateTime } from '../services/format'
import { DEMO_AS_OF } from '../mocks/demoData'
import { useApp } from '../store/AppProvider'

const GROUPS: { label: string; items: { to: string; key: 'navDashboard' | 'navMarkets' | 'navResearch' | 'navFundamentals' | 'navTechnical' | 'navStatements' | 'navAnalysts' | 'navOwnership' | 'navInvestments' | 'navCompetitors' | 'navScreener' | 'navPortfolio' | 'navWatchlist' | 'navNews' | 'navCalendar' | 'navRisk' | 'navAlerts' | 'navReport' | 'navSources' | 'navSettings' }[] }[] = [
  { label: 'Research', items: [
    { to: '/', key: 'navDashboard' }, { to: '/markets', key: 'navMarkets' }, { to: '/research', key: 'navResearch' },
    { to: '/fundamentals', key: 'navFundamentals' }, { to: '/technical', key: 'navTechnical' }, { to: '/statements', key: 'navStatements' },
  ] },
  { label: 'Ownership', items: [
    { to: '/analysts', key: 'navAnalysts' }, { to: '/ownership', key: 'navOwnership' }, { to: '/investments', key: 'navInvestments' }, { to: '/competitors', key: 'navCompetitors' },
  ] },
  { label: 'Tools', items: [
    { to: '/screener', key: 'navScreener' }, { to: '/portfolio', key: 'navPortfolio' }, { to: '/watchlist', key: 'navWatchlist' },
    { to: '/news', key: 'navNews' }, { to: '/calendar', key: 'navCalendar' }, { to: '/risk', key: 'navRisk' },
    { to: '/alerts', key: 'navAlerts' }, { to: '/report', key: 'navReport' },
  ] },
  { label: 'System', items: [{ to: '/sources', key: 'navSources' }, { to: '/settings', key: 'navSettings' }] },
]

export function Shell() {
  const app = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [drawer, setDrawer] = useState(false)
  const [bell, setBell] = useState(false)
  const hits = useMemo(() => searchHits(query), [query])
  const recentHits = app.recent.map((symbol) => searchHits(symbol)[0]).filter(Boolean)
  const options = query.trim() ? hits : recentHits
  useEffect(() => setActive(0), [query])

  const choose = (hit: (typeof options)[number]) => {
    setOpen(false)
    setQuery('')
    if (hit.kind === 'market') navigate('/markets')
    else if (app.select(hit.symbol)) navigate('/research')
  }

  const triggered = app.alerts.filter((alert) => {
    if (!alert.enabled) return false
    const derived = app.derived.price && alert.symbol === app.asset.symbol ? app.derived : null
    const data = alert.symbol === app.asset.symbol ? app.derived : null
    if (!data) return false
    if (alert.kind === 'above') return data.price > alert.threshold
    if (alert.kind === 'below') return data.price < alert.threshold
    if (alert.kind === 'rsi') return (data.rsi ?? -1) > alert.threshold
    return (data.relativeVolume ?? 0) > alert.threshold && derived != null
  })

  return (
    <div className={`app${app.settings.collapsed ? ' collapsed' : ''}${drawer ? ' drawer' : ''}`}>
      <button className="overlay" aria-label={app.t('menu')} onClick={() => setDrawer(false)} />
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">MP</div>
          <div className="brand-text"><h1>{app.t('brand')}</h1><p>{app.t('creator')}</p></div>
        </div>
        {GROUPS.map((group) => (
          <div key={group.label}>
            <div className="nav-group">{group.label}</div>
            {group.items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setDrawer(false)}>
                <span className="nav-label">{app.t(item.key)}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </aside>
      <div className="maincol">
        <header className="topbar">
          <button className="icon-btn" aria-label={app.t('menu')} onClick={() => setDrawer(true)}><Menu size={18} /></button>
          <button className="icon-btn" aria-label={app.settings.collapsed ? app.t('expand') : app.t('collapse')} onClick={() => app.setSettings({ ...app.settings, collapsed: !app.settings.collapsed })}><PanelLeft size={18} /></button>
          <div className="search">
            <Search size={16} style={{ position: 'absolute', top: 10, insetInlineStart: 8 }} />
            <input
              aria-label={app.t('search')}
              placeholder={app.t('search')}
              value={query}
              style={{ paddingInlineStart: 28 }}
              onFocus={() => setOpen(true)}
              onChange={(event) => { setQuery(event.target.value); setOpen(true) }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') setActive((value) => Math.min(options.length - 1, value + 1))
                if (event.key === 'ArrowUp') setActive((value) => Math.max(0, value - 1))
                if (event.key === 'Enter' && options[active]) choose(options[active])
                if (event.key === 'Escape') setOpen(false)
              }}
            />
            {open && (
              <div className="search-pop" role="listbox">
                {!query.trim() && <div className="muted" style={{ padding: 8 }}>{app.t('recent')}</div>}
                {options.length === 0 && <div className="empty">{app.t('searchEmpty')}</div>}
                {options.map((hit, index) => (
                  <button key={`${hit.kind}-${hit.symbol}`} role="option" aria-selected={index === active} onMouseDown={() => choose(hit)}>
                    <b className="num">{hit.symbol}</b> {app.settings.lang === 'he' ? hit.nameHe : hit.name} <span className="muted">{hit.detail}</span>
                  </button>
                ))}
                {query && <button onMouseDown={() => { setQuery(''); }}>{app.t('clear')}</button>}
              </div>
            )}
          </div>
          <strong className="num">{app.asset.symbol}</strong>
          <span className="tag">{app.t('modeDemo')}</span>
          <span className="muted num">{app.t('updated')} {formatDateTime(app.settings.lang, DEMO_AS_OF)}</span>
          <button className="icon-btn" aria-label={app.t('language')} onClick={() => app.setSettings({ ...app.settings, lang: app.settings.lang === 'he' ? 'en' : 'he' })}><Languages size={18} /></button>
          <button className="icon-btn" aria-label={app.t('theme')} onClick={() => app.setSettings({ ...app.settings, theme: app.settings.theme === 'dark' ? 'light' : 'dark' })}>{app.settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          <button className="icon-btn" aria-label={app.t('navAlerts')} onClick={() => setBell((value) => !value)}><Bell size={18} /></button>
          <button className="icon-btn" aria-label={app.t('navMarkets')} onClick={() => navigate('/markets')}><Globe size={18} /></button>
        </header>
        {bell && <div className="workspace" style={{ paddingBottom: 0 }}><div className="note">{app.t('localAlerts')} {triggered.length ? triggered.map((alert) => alert.symbol).join(', ') : app.t('idle')}</div></div>}
        <main className="workspace">
          <div className="banner"><span>{app.t('demoBanner')}</span><span>{app.t('motto')}</span></div>
          {app.notice && <div className="note" role="status">{app.notice}</div>}
          <Outlet />
          <footer className="muted">© 2026 {app.t('creator')}. {app.t('brand')}. {app.t('disclaimer')}</footer>
        </main>
      </div>
    </div>
  )
}
