import { signOut } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { formatDayMonth } from '../lib/dates'
import type { AnniversaryInfo } from '../lib/anniversary'
import type { User } from '../types'
import WaxSeal from './ui/WaxSeal'

interface Props {
  user: User
  total: number
  completed: number
  anniversary: AnniversaryInfo
  onOpenMonths: () => void
}

export default function Header({ user, total, completed, anniversary, onOpenMonths }: Props) {
  const percentage = total > 0 ? Math.floor((completed / total) * 100) : 0
  const { n, isToday, daysLeft, date } = anniversary

  let motivation: string
  if (total === 0) motivation = 'Escriban su primer sueño juntos.'
  else if (percentage === 0) motivation = 'Hay tanto por vivir juntos…'
  else if (percentage < 50) motivation = 'Van muy bien, sigan así.'
  else if (percentage < 100) motivation = 'Ya pasaron la mitad, qué bonito.'
  else motivation = 'Lo vivieron todo juntos.'

  let countdownTitle: string
  let countdownSub: string
  if (isToday) {
    countdownTitle = `¡Hoy cumplimos ${n} ${n === 1 ? 'mes' : 'meses'}!`
    countdownSub = 'Toca aquí para abrir la carta del mes'
  } else if (daysLeft === 1) {
    countdownTitle = `¡Mañana cumplimos ${n} meses!`
    countdownSub = `${formatDayMonth(date)} · ¿ya le escribiste su carta?`
  } else {
    countdownTitle = `Faltan ${daysLeft} días`
    countdownSub = `para nuestros ${n} meses · ${formatDayMonth(date)}`
  }

  return (
    <header className="px-5 pt-[calc(env(safe-area-inset-top)+18px)]">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-ink-soft">Nuestra lista</p>
        <button onClick={() => signOut(auth)} className="text-[15px] italic text-ink-soft px-2 py-2 -mr-2">
          Cerrar sesión
        </button>
      </div>

      <h1 className="font-script text-[56px] leading-[1.05] text-wine mt-1">Hola, {user.displayName}</h1>
      <p className="text-[18px] italic text-ink-soft -mt-0.5">{motivation}</p>

      <div className="paper paper-inset rounded-2xl mt-5 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="label">Momentos vividos</p>
            <p className="text-[38px] font-semibold leading-none mt-1.5 text-ink">
              {completed}
              <span className="text-[20px] font-normal text-ink-soft"> de {total}</span>
            </p>
          </div>
          <WaxSeal size={62} label={`${percentage}%`} />
        </div>
        <div className="mt-4 h-[5px] rounded-full bg-parchment-dark/70 overflow-hidden">
          <div
            className="h-full rounded-full bg-linear-to-r from-gold to-wine-light transition-all duration-700"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      <button
        onClick={onOpenMonths}
        className={`mt-3 w-full rounded-2xl px-4 py-3.5 flex items-center gap-3 text-left active:scale-[.99] transition
          ${isToday ? 'btn-wine' : 'paper'}`}
      >
        <span className="text-[26px] leading-none">💌</span>
        <span className="flex-1 min-w-0">
          <span className={`block text-[18px] font-semibold leading-tight ${isToday ? 'text-on-btn' : 'text-ink'}`}>
            {countdownTitle}
          </span>
          <span className={`block text-[15px] italic leading-tight mt-0.5 ${isToday ? 'text-on-btn/80' : 'text-ink-soft'}`}>
            {countdownSub}
          </span>
        </span>
        <span className={`text-[26px] leading-none ${isToday ? 'text-on-btn/80' : 'text-gold'}`}>›</span>
      </button>
    </header>
  )
}
