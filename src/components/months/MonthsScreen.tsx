import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { defaultMonthTitle, formatDayMonth, formatLong, monthiversary, parseISO, roman } from '../../lib/dates'
import type { AnniversaryInfo } from '../../lib/anniversary'
import type { Activity, User } from '../../types'
import WaxSeal from '../ui/WaxSeal'
import Ornament from '../ui/Ornament'
import LetterSheet from './LetterSheet'
import LetterView from './LetterView'
import PhotoStrip from './PhotoStrip'

interface Props {
  user: User
  partnerName: string
  anniversary: AnniversaryInfo
  onOpenCelebration: () => void
}

/** Actividades vividas entre el cumplemes n-1 y el n (es decir, durante el mes n). */
function photosOfMonth(activities: Activity[], start: Date, n: number): Activity[] {
  const from = monthiversary(start, n - 1)
  const to = monthiversary(start, n)
  return activities
    .filter((a) => a.photoUrl && a.memoryDate && a.confirmedBy.length >= 2)
    .filter((a) => {
      const d = parseISO(a.memoryDate!)
      return d >= from && d < to
    })
    .sort((a, b) => (a.memoryDate ?? '').localeCompare(b.memoryDate ?? ''))
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="paper rounded-2xl py-3 text-center">
      <p className="text-[30px] font-semibold leading-none text-ink">{value}</p>
      <p className="text-[13px] italic text-ink-soft mt-1">{label}</p>
    </div>
  )
}

export default function MonthsScreen({ user, partnerName, anniversary, onOpenCelebration }: Props) {
  const { months, monthsError, activities } = useStore()
  const [editing, setEditing] = useState<number | null>(null)
  const { start, elapsed, days, isToday, n: nextN, date: nextDate, daysLeft } = anniversary

  const memoriesCount = activities.filter((a) => a.photoUrl && a.confirmedBy.length >= 2).length
  const lettersCount = Object.values(months).reduce((acc, m) => acc + Object.keys(m.letters ?? {}).length, 0)

  const upcoming = months[nextN]
  const myUpcomingLetter = upcoming?.letters?.[user.uid]
  const partnerUpcomingLetter = Object.entries(upcoming?.letters ?? {}).find(([uid]) => uid !== user.uid)?.[1]
  const currentPhotos = isToday ? [] : photosOfMonth(activities, start, nextN)

  const timeline = Array.from({ length: elapsed }, (_, i) => elapsed - i) // del más reciente al primero

  return (
    <div className="pt-[calc(env(safe-area-inset-top)+24px)]">
      {/* Portada */}
      <header className="px-5 text-center">
        <WaxSeal size={70} className="mx-auto drop-shadow-[0_6px_8px_rgba(70,20,30,.3)]" />
        <h1 className="font-script text-[58px] leading-[1.05] text-wine mt-2">Nuestro recorrido</h1>
        <p className="text-[18px] italic text-ink-soft">Desde el {formatLong(start)}</p>

        <div className="grid grid-cols-3 gap-2.5 mt-6">
          <Stat value={days} label="días juntos" />
          <Stat value={elapsed} label={elapsed === 1 ? 'mes' : 'meses'} />
          <Stat value={memoriesCount + lettersCount} label="recuerdos" />
        </div>
      </header>

      {/* Próximo cumplemes / celebración de hoy */}
      <section className="px-4 mt-7">
        {isToday ? (
          <div className="btn-wine rounded-[22px] px-6 py-7 text-center">
            <div className="flex justify-center">
              <WaxSeal size={72} tone="gold" label={roman(nextN)} />
            </div>
            <p className="font-script text-[46px] leading-tight text-gold-light mt-2">
              ¡Hoy cumplimos {nextN} {nextN === 1 ? 'mes' : 'meses'}!
            </p>
            <p className="text-[17px] italic text-paper/80">{formatLong(nextDate)}</p>
            <button
              onClick={onOpenCelebration}
              className="mt-5 w-full rounded-xl bg-paper text-wine py-3.5 text-[18px] font-semibold active:scale-[.98] transition"
            >
              💌 Abrir la carta del mes
            </button>
          </div>
        ) : (
          <div className="paper paper-inset rounded-[22px] px-5 py-6">
            <div className="flex items-center gap-4">
              <WaxSeal size={76} label={roman(nextN)} />
              <div className="flex-1 min-w-0">
                <p className="label">Próximo cumplemes</p>
                <p className="text-[34px] font-semibold leading-none text-ink mt-1.5">
                  {daysLeft === 1 ? '¡Mañana!' : `Faltan ${daysLeft} días`}
                </p>
                <p className="text-[16px] italic text-ink-soft mt-1">
                  {nextN} {nextN === 1 ? 'mes' : 'meses'} · {formatDayMonth(nextDate)}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-parchment/70 border border-gold/25 px-4 py-3.5">
              {myUpcomingLetter ? (
                <p className="text-[17px] text-ink">
                  ✓ Tu carta para {partnerName} está sellada. Se abrirá el {formatDayMonth(nextDate)}.
                </p>
              ) : (
                <p className="text-[17px] text-ink">
                  Escríbele una carta a {partnerName}: quedará sellada hasta el {formatDayMonth(nextDate)}.
                </p>
              )}
              {partnerUpcomingLetter && (
                <p className="text-[16px] italic text-wine mt-2">💌 {partnerName} te dejó una carta sellada…</p>
              )}
              <button
                onClick={() => setEditing(nextN)}
                className="btn-wine w-full rounded-xl py-3 mt-3.5 text-[17px] font-semibold active:scale-[.98] transition"
              >
                {myUpcomingLetter ? '✎ Editar mi carta' : '✎ Escribir su carta'}
              </button>
            </div>

            {currentPhotos.length > 0 && (
              <>
                <p className="label mt-5">Lo que llevamos de este mes</p>
                <PhotoStrip activities={currentPhotos} />
              </>
            )}
          </div>
        )}
        {monthsError && <p className="text-[15px] text-wine text-center mt-3">{monthsError}</p>}
      </section>

      {/* Línea de tiempo */}
      <section className="px-4 mt-10">
        <Ornament>Mes a mes</Ornament>

        <ol className="relative mt-7">
          <span className="absolute left-[27px] top-2 bottom-8 w-px bg-linear-to-b from-gold/70 via-gold/40 to-gold/10" aria-hidden="true" />

          {timeline.map((n) => {
            const month = months[n]
            const date = monthiversary(start, n)
            const letters = Object.entries(month?.letters ?? {})
              .sort(([a], [b]) => (a === user.uid ? 1 : b === user.uid ? -1 : 0))
              .map(([, l]) => l)
            const photos = photosOfMonth(activities, start, n)
            const mine = !!month?.letters?.[user.uid]
            return (
              <li key={n} className="relative pl-[68px] pb-7 animate-fade-up">
                <div className="absolute left-0 top-1">
                  <WaxSeal size={56} label={roman(n)} tone={n % 12 === 0 ? 'gold' : 'wine'} />
                </div>
                <div className="paper paper-inset rounded-2xl px-4 py-4">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Mes {n} · {formatLong(date)}
                  </p>
                  <h3 className="font-script text-[36px] leading-[1.1] text-wine mt-1">
                    {month?.title || defaultMonthTitle(n)}
                  </h3>

                  <PhotoStrip activities={photos} />

                  {letters.map((l) => (
                    <LetterView key={`${n}-${l.from}`} letter={l} />
                  ))}
                  {letters.length === 0 && photos.length === 0 && (
                    <p className="text-[16px] italic text-ink-soft mt-2">Un mes lleno de momentos que aún no escribimos.</p>
                  )}

                  <button onClick={() => setEditing(n)} className="mt-3 text-[16px] italic text-wine py-1">
                    ✎ {mine ? 'Editar mi carta' : 'Escribir una carta para este mes'}
                  </button>
                </div>
              </li>
            )
          })}

          {/* El comienzo */}
          <li className="relative pl-[68px] pb-2 animate-fade-up">
            <div className="absolute left-0 top-1">
              <WaxSeal size={56} tone="gold" />
            </div>
            <div className="paper paper-inset rounded-2xl px-4 py-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-gold">{formatLong(start)}</p>
              <h3 className="font-script text-[38px] leading-[1.1] text-wine mt-1">Aquí empezó todo</h3>
              <p className="text-[17px] italic text-ink-soft mt-1">El primer capítulo de nuestra historia.</p>
            </div>
          </li>
        </ol>
      </section>

      {editing !== null && (
        <LetterSheet
          n={editing}
          date={monthiversary(start, editing)}
          sealed={editing > elapsed}
          user={user}
          partnerName={partnerName}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
