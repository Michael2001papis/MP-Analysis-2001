import { useEffect, useMemo, useRef, useState } from 'react'
import type { Candle } from '../mocks/demoData'
import { bollinger, ema, sma } from '../services/indicators'
import { formatNumber } from '../services/format'
import { useApp } from '../store/AppProvider'

type Show = { sma20: boolean; sma50: boolean; sma200: boolean; ema20: boolean; bb: boolean; volume: boolean }

export function PriceChart({ candles, chartType, show }: { candles: Candle[]; chartType: 'candle' | 'line' | 'area'; show: Show }) {
  const { settings, t } = useApp()
  const host = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(720)
  const [view, setView] = useState({ start: 0, end: candles.length })
  const [hover, setHover] = useState<number | null>(null)
  const drag = useRef<{ x: number; start: number; end: number } | null>(null)

  useEffect(() => setView({ start: 0, end: candles.length }), [candles])
  useEffect(() => {
    const node = host.current
    if (!node) return undefined
    const observer = new ResizeObserver(() => setWidth(Math.max(320, node.clientWidth)))
    observer.observe(node)
    setWidth(Math.max(320, node.clientWidth))
    return () => observer.disconnect()
  }, [])

  const visible = candles.slice(view.start, view.end)
  const closes = useMemo(() => candles.map((candle) => candle.close), [candles])
  const slice = <T,>(values: T[]) => values.slice(view.start, view.end)
  const lines = {
    sma20: slice(sma(closes, 20)),
    sma50: slice(sma(closes, 50)),
    sma200: slice(sma(closes, 200)),
    ema20: slice(ema(closes, 20)),
    upper: slice(bollinger(closes).upper),
    lower: slice(bollinger(closes).lower),
  }
  const pad = { l: 16, r: 68, t: 12, b: show.volume ? 86 : 28 }
  const plotW = Math.max(10, width - pad.l - pad.r)
  const plotH = 360 - pad.t - pad.b
  const prices = visible.flatMap((candle) => [candle.high, candle.low])
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const span = max - min || 1
  const x = (index: number) => pad.l + (visible.length <= 1 ? plotW / 2 : (index / (visible.length - 1)) * plotW)
  const y = (price: number) => pad.t + ((max - price) / span) * plotH
  const barW = Math.max(2, plotW / Math.max(visible.length, 1) - 1)
  const active = hover == null ? null : visible[hover]
  const path = (values: Array<number | null>) => values.map((value, index) => (value == null ? null : `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(value)}`)).filter(Boolean).join(' ')

  const move = (clientX: number, bounds: DOMRect) => {
    const local = clientX - bounds.left - pad.l
    const index = Math.round((local / plotW) * (visible.length - 1))
    setHover(Math.max(0, Math.min(visible.length - 1, index)))
  }

  return (
    <div className="chart" ref={host}>
      <svg
        viewBox={`0 0 ${width} 360`}
        role="img"
        aria-label={t('chartTable')}
        onMouseMove={(event) => move(event.clientX, event.currentTarget.getBoundingClientRect())}
        onMouseLeave={() => setHover(null)}
        onWheel={(event) => {
          const length = view.end - view.start
          const next = Math.max(20, Math.min(candles.length, Math.round(length * (event.deltaY > 0 ? 1.2 : 0.8))))
          const center = view.start + length / 2
          let start = Math.round(center - next / 2)
          let end = start + next
          if (start < 0) { start = 0; end = next }
          if (end > candles.length) { end = candles.length; start = Math.max(0, end - next) }
          setView({ start, end })
        }}
        onPointerDown={(event) => { drag.current = { x: event.clientX, start: view.start, end: view.end } }}
        onPointerUp={() => { drag.current = null }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const length = drag.current.end - drag.current.start
          const shift = Math.round(((drag.current.x - event.clientX) / plotW) * length)
          let start = drag.current.start + shift
          let end = drag.current.end + shift
          if (start < 0) { end -= start; start = 0 }
          if (end > candles.length) { start -= end - candles.length; end = candles.length }
          setView({ start: Math.max(0, start), end })
        }}
      >
        {chartType !== 'candle' && <path d={`${visible.map((candle, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(candle.close)}`).join(' ')}${chartType === 'area' ? ` L ${x(visible.length - 1)} ${pad.t + plotH} L ${x(0)} ${pad.t + plotH} Z` : ''}`} fill={chartType === 'area' ? 'rgba(59,130,246,0.18)' : 'none'} stroke="#3b82f6" strokeWidth="2" />}
        {chartType === 'candle' && visible.map((candle, index) => {
          const rising = candle.close >= candle.open
          const color = rising ? '#22c55e' : '#ef4444'
          return (
            <g key={candle.time}>
              <line x1={x(index)} x2={x(index)} y1={y(candle.high)} y2={y(candle.low)} stroke={color} />
              <rect x={x(index) - barW / 2} y={y(Math.max(candle.open, candle.close))} width={barW} height={Math.max(1, Math.abs(y(candle.open) - y(candle.close)))} fill={color} />
            </g>
          )
        })}
        {show.bb && <path d={path(lines.upper)} fill="none" stroke="#f59e0b" strokeDasharray="4 3" />}
        {show.bb && <path d={path(lines.lower)} fill="none" stroke="#f59e0b" strokeDasharray="4 3" />}
        {show.sma20 && <path d={path(lines.sma20)} fill="none" stroke="#38bdf8" />}
        {show.sma50 && <path d={path(lines.sma50)} fill="none" stroke="#a78bfa" />}
        {show.sma200 && <path d={path(lines.sma200)} fill="none" stroke="#f472b6" />}
        {show.ema20 && <path d={path(lines.ema20)} fill="none" stroke="#f8fafc" />}
        {show.volume && visible.map((candle, index) => {
          const maxVol = Math.max(...visible.map((item) => item.volume))
          const h = (candle.volume / maxVol) * 56
          return <rect key={`${candle.time}-v`} x={x(index) - barW / 2} y={332 - h} width={barW} height={h} fill={candle.close >= candle.open ? 'rgba(34,197,94,0.45)' : 'rgba(239,68,68,0.45)'} />
        })}
        {[min, (min + max) / 2, max].map((price) => <text key={price} x={width - 8} y={y(price)} fill="#a3aec2" fontSize="11" textAnchor="end">{formatNumber(settings.lang, price)}</text>)}
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + plotH} stroke="#94a3b8" strokeDasharray="3 3" />}
      </svg>
      {active && (
        <p className="muted">
          <span className="num">{active.time.slice(0, 10)}</span>{' '}
          O <span className="num">{formatNumber(settings.lang, active.open)}</span>{' '}
          H <span className="num">{formatNumber(settings.lang, active.high)}</span>{' '}
          L <span className="num">{formatNumber(settings.lang, active.low)}</span>{' '}
          C <span className="num">{formatNumber(settings.lang, active.close)}</span>{' '}
          V <span className="num">{formatNumber(settings.lang, active.volume, 0)}</span>
        </p>
      )}
    </div>
  )
}
