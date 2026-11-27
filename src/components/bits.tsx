import type { ReactNode } from 'react'
import { formatCompact, formatNumber, formatPct } from '../services/format'
import { useApp } from '../store/AppProvider'

export function Num({ value, digits = 2, compact = false }: { value: number | null | undefined; digits?: number; compact?: boolean }) {
  const { settings, t } = useApp()
  if (value == null || !Number.isFinite(value)) return <span>{t('unavailable')}</span>
  return <span className="num">{compact ? formatCompact(settings.lang, value) : formatNumber(settings.lang, value, digits)}</span>
}

export function Pct({ value }: { value: number | null | undefined }) {
  const { settings, t } = useApp()
  if (value == null || !Number.isFinite(value)) return <span>{t('unavailable')}</span>
  const tone = value > 0 ? 'up' : value < 0 ? 'down' : 'flat'
  const word = value > 0 ? t('bullish') : value < 0 ? t('bearish') : t('neutral')
  return <span className={`num ${tone}`}>{formatPct(settings.lang, value)} <span className="muted">{word}</span></span>
}

export function Metric({ label, children }: { label: string; children: ReactNode }) {
  return <div className="metric"><span>{label}</span><strong>{children}</strong></div>
}
