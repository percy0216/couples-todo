const pad = (n: number) => String(n).padStart(2, '0')

/** Date → "YYYY-MM-DD" (hora local). */
export function toISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** Fecha de hoy en formato YYYY-MM-DD (hora local). */
export function todayISO(): string {
  return toISO(new Date())
}

/** "YYYY-MM-DD" → Date a medianoche local. */
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function startOfToday(): Date {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function sameDay(a: Date, b: Date): boolean {
  return toISO(a) === toISO(b)
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000)
}

/** 30 de diciembre de 2026 */
export function formatLong(d: Date): string {
  return d.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** 30 de diciembre */
export function formatDayMonth(d: Date): string {
  return d.toLocaleDateString('es', { day: 'numeric', month: 'long' })
}

/** "2026-12-14" → "14 de diciembre de 2026" */
export function formatMemoryDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return formatLong(new Date(y, m - 1, d))
}

/**
 * Fecha en la que se cumplen `n` meses desde `start`.
 * Si el mes no tiene ese día (p. ej. 30 de febrero), se usa el último día del mes.
 */
export function monthiversary(start: Date, n: number): Date {
  const y = start.getFullYear()
  const m = start.getMonth() + n
  const lastDay = new Date(y, m + 1, 0).getDate()
  return new Date(y, m, Math.min(start.getDate(), lastDay))
}

/** Cuántos meses completos han cumplido hasta `today`. */
export function monthsElapsed(start: Date, today: Date): number {
  let n = 0
  while (monthiversary(start, n + 1) <= today) n++
  return n
}

export function roman(n: number): string {
  if (n <= 0) return '♥'
  const map: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ]
  let out = ''
  for (const [value, sym] of map) {
    while (n >= value) {
      out += sym
      n -= value
    }
  }
  return out
}

const UNITS = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve',
]
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']

/** 13 → "trece", 21 → "veintiún" (forma que va antes de "meses"). Hasta 99. */
function numberWord(n: number): string {
  let word: string
  if (n < 30) word = UNITS[n]
  else {
    const t = Math.floor(n / 10)
    const u = n % 10
    word = u ? `${TENS[t]} y ${UNITS[u]}` : TENS[t]
  }
  return word.replace(/veintiuno$/, 'veintiún').replace(/ y uno$/, ' y un').replace(/^uno$/, 'un')
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Título por defecto de cada mes: "Trece meses juntos", "Un año juntos"… */
export function defaultMonthTitle(n: number): string {
  if (n % 12 === 0) {
    const years = n / 12
    return years === 1 ? 'Un año juntos' : `${capitalize(numberWord(years))} años juntos`
  }
  if (n === 1) return 'Nuestro primer mes'
  if (n > 99) return `${n} meses juntos`
  return `${capitalize(numberWord(n))} meses juntos`
}

/** Encabezado de la carta de celebración. */
export function celebrationHeadline(n: number): string {
  if (n % 12 === 0) return n === 12 ? '¡Feliz primer año!' : `¡Felices ${n / 12} años!`
  if (n === 1) return '¡Feliz primer mes!'
  return `¡Felices ${n} meses!`
}
