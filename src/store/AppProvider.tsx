import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ASSET_MAP, DERIVED, type DemoAsset } from '../mocks/demoData'
import { translate, type Lang, type MessageKey } from '../i18n/messages'
import { buyCost, markPosition, type Position } from '../services/portfolio'

export type RangeKey = '1D' | '5D' | '1M' | '3M' | '6M' | 'YTD' | '1Y' | '5Y' | 'MAX'
type Watchlist = { id: string; name: string; symbols: string[] }
type Sale = { id: string; symbol: string; quantity: number; proceeds: number; cost: number; fee: number; at: string }
type Alert = { id: string; symbol: string; kind: 'above' | 'below' | 'rsi' | 'volume'; threshold: number; enabled: boolean }
type Settings = { lang: Lang; theme: 'dark' | 'light'; symbol: string; range: RangeKey; collapsed: boolean }

const KEYS = { settings: 'mp2001.settings', watch: 'mp2001.watch', portfolio: 'mp2001.portfolio', alerts: 'mp2001.alerts', recent: 'mp2001.recent' }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

const defaultSettings: Settings = { lang: 'he', theme: 'dark', symbol: 'NVDA', range: '6M', collapsed: false }
const defaultWatch: Watchlist[] = [{ id: 'main', name: 'Main', symbols: ['NVDA', 'SPY'] }]

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

type AppModel = ReturnType<typeof useStore>

const AppContext = createContext<AppModel | null>(null)

function useStore() {
  const [settings, setSettings] = useState<Settings>(() => ({ ...defaultSettings, ...read(KEYS.settings, defaultSettings) }))
  const [lists, setLists] = useState<Watchlist[]>(() => read(KEYS.watch, defaultWatch))
  const [cash, setCash] = useState(() => read(KEYS.portfolio, { cash: 100000, positions: [] as Position[], sales: [] as Sale[] }).cash)
  const [positions, setPositions] = useState<Position[]>(() => read(KEYS.portfolio, { cash: 100000, positions: [] as Position[], sales: [] as Sale[] }).positions)
  const [sales, setSales] = useState<Sale[]>(() => read(KEYS.portfolio, { cash: 100000, positions: [] as Position[], sales: [] as Sale[] }).sales)
  const [alerts, setAlerts] = useState<Alert[]>(() => read(KEYS.alerts, [] as Alert[]))
  const [recent, setRecent] = useState<string[]>(() => read(KEYS.recent, ['NVDA']))
  const [notice, setNotice] = useState<string | null>(null)
  const [activeList, setActiveList] = useState('main')

  useEffect(() => localStorage.setItem(KEYS.settings, JSON.stringify(settings)), [settings])
  useEffect(() => localStorage.setItem(KEYS.watch, JSON.stringify(lists)), [lists])
  useEffect(() => localStorage.setItem(KEYS.portfolio, JSON.stringify({ cash, positions, sales })), [cash, positions, sales])
  useEffect(() => localStorage.setItem(KEYS.alerts, JSON.stringify(alerts)), [alerts])
  useEffect(() => localStorage.setItem(KEYS.recent, JSON.stringify(recent)), [recent])
  useEffect(() => {
    document.documentElement.lang = settings.lang
    document.documentElement.dir = settings.lang === 'he' ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = settings.theme
  }, [settings.lang, settings.theme])

  const asset = ASSET_MAP[settings.symbol] ?? ASSET_MAP.NVDA
  const derived = DERIVED[asset.symbol]
  const t = (key: MessageKey) => translate(settings.lang, key)

  const select = (symbol: string) => {
    if (!ASSET_MAP[symbol]) return false
    setSettings((current) => ({ ...current, symbol }))
    setRecent((current) => [symbol, ...current.filter((item) => item !== symbol)].slice(0, 8))
    return true
  }

  const list = lists.find((item) => item.id === activeList) ?? lists[0]

  return {
    settings, setSettings, asset, derived, t, notice, setNotice, select, recent,
    lists, list, activeList, setActiveList,
    createList: (name: string) => {
      const id = uid('list')
      setLists((current) => [...current, { id, name: name.trim() || 'List', symbols: [] }])
      setActiveList(id)
    },
    renameList: (name: string) => setLists((current) => current.map((item) => (item.id === list.id ? { ...item, name } : item))),
    deleteList: () => {
      if (lists.length < 2) return
      const next = lists.filter((item) => item.id !== list.id)
      setLists(next)
      setActiveList(next[0].id)
    },
    addSymbol: (symbol: string) => {
      if (!ASSET_MAP[symbol]) return 'missing' as const
      if (list.symbols.includes(symbol)) return 'duplicate' as const
      setLists((current) => current.map((item) => (item.id === list.id ? { ...item, symbols: [...item.symbols, symbol] } : item)))
      return 'ok' as const
    },
    removeSymbol: (symbol: string) => setLists((current) => current.map((item) => (item.id === list.id ? { ...item, symbols: item.symbols.filter((value) => value !== symbol) } : item))),
    cash, positions, sales,
    buy: (symbol: string, quantity: number, price: number, fee: number) => {
      if (!(quantity > 0)) return 'qty' as const
      if (!(price > 0) || !(fee >= 0)) return 'money' as const
      const cost = buyCost(quantity, price, fee)
      if (cost > cash) return 'cash' as const
      setCash((value) => value - cost)
      setPositions((current) => {
        const existing = current.find((position) => position.symbol === symbol)
        if (!existing) return [...current, { id: uid('pos'), symbol, quantity, totalCost: cost, openedAt: new Date().toISOString() }]
        return current.map((position) => position.symbol === symbol ? { ...position, quantity: position.quantity + quantity, totalCost: position.totalCost + cost } : position)
      })
      return 'ok' as const
    },
    sell: (symbol: string, quantity: number, price: number, fee: number) => {
      const position = positions.find((item) => item.symbol === symbol)
      if (!position || !(quantity > 0) || quantity > position.quantity) return 'shares' as const
      if (!(price > 0) || !(fee >= 0)) return 'money' as const
      const average = position.totalCost / position.quantity
      const cost = average * quantity
      const proceeds = quantity * price - fee
      setCash((value) => value + proceeds)
      setSales((current) => [...current, { id: uid('sale'), symbol, quantity, proceeds, cost, fee, at: new Date().toISOString() }])
      setPositions((current) => current.flatMap((item) => {
        if (item.symbol !== symbol) return [item]
        const nextQty = item.quantity - quantity
        if (nextQty === 0) return []
        return [{ ...item, quantity: nextQty, totalCost: item.totalCost - cost }]
      }))
      return 'ok' as const
    },
    deletePosition: (symbol: string) => {
      const position = positions.find((item) => item.symbol === symbol)
      if (!position) return
      setCash((value) => value + position.totalCost)
      setPositions((current) => current.filter((item) => item.symbol !== symbol))
    },
    mark: (position: Position) => markPosition(position.quantity, position.totalCost, DERIVED[position.symbol]?.price ?? 0),
    alerts,
    addAlert: (alert: Omit<Alert, 'id' | 'enabled'>) => setAlerts((current) => [...current, { ...alert, id: uid('alert'), enabled: true }]),
    toggleAlert: (id: string) => setAlerts((current) => current.map((alert) => alert.id === id ? { ...alert, enabled: !alert.enabled } : alert)),
    deleteAlert: (id: string) => setAlerts((current) => current.filter((alert) => alert.id !== id)),
    resetLocal: () => {
      setSettings(defaultSettings)
      setLists(defaultWatch)
      setActiveList('main')
      setCash(100000)
      setPositions([])
      setSales([])
      setAlerts([])
      setRecent(['NVDA'])
    },
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const value = useStore()
  const memo = useMemo(() => value, [value])
  return <AppContext.Provider value={memo}>{children}</AppContext.Provider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp requires AppProvider')
  return value
}

export function assetBySymbol(symbol: string): DemoAsset | undefined {
  return ASSET_MAP[symbol]
}
