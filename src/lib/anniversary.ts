import { RELATIONSHIP_START } from '../config/people'
import { daysBetween, monthiversary, monthsElapsed, parseISO, sameDay, startOfToday } from './dates'

export interface AnniversaryInfo {
  start: Date
  today: Date
  /** Meses completos cumplidos */
  elapsed: number
  /** Días juntos */
  days: number
  /** ¿Hoy es un día de cumplemes? */
  isToday: boolean
  /** El cumplemes que se celebra hoy o el próximo */
  n: number
  date: Date
  daysLeft: number
}

export function getAnniversaryInfo(): AnniversaryInfo {
  const start = parseISO(RELATIONSHIP_START)
  const today = startOfToday()
  const elapsed = monthsElapsed(start, today)
  const isToday = elapsed > 0 && sameDay(monthiversary(start, elapsed), today)
  const n = isToday ? elapsed : elapsed + 1
  const date = monthiversary(start, n)
  return {
    start,
    today,
    elapsed,
    days: Math.max(0, daysBetween(start, today)),
    isToday,
    n,
    date,
    daysLeft: daysBetween(today, date),
  }
}
