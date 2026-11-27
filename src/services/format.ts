export type Lang = 'he' | 'en'

const locale = (lang: Lang) => (lang === 'he' ? 'he-IL' : 'en-US')

export function formatNumber(lang: Lang, value: number, digits = 2) {
  return new Intl.NumberFormat(locale(lang), {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatCompact(lang: Lang, value: number) {
  return new Intl.NumberFormat(locale(lang), {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatPct(lang: Lang, value: number, digits = 2) {
  const sign = value > 0 ? '+' : ''
  return `${sign}${formatNumber(lang, value, digits)}%`
}

export function formatDate(lang: Lang, iso: string) {
  return new Intl.DateTimeFormat(locale(lang), {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(iso))
}

export function formatDateTime(lang: Lang, iso: string) {
  return new Intl.DateTimeFormat(locale(lang), {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}
