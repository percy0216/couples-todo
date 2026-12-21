import { useState } from 'react'
import type { Activity } from '../types'
import { useStore } from '../store/useStore'
import { formatMemoryDate, todayISO } from '../lib/dates'
import BottomSheet from './ui/BottomSheet'

const NOTE_MAX = 280

interface Props {
  activity: Activity
}

/** El recuerdo de una actividad vivida: la fecha y una nota. */
export default function MemorySection({ activity }: Props) {
  const updateMemory = useStore((s) => s.updateMemory)
  const [editing, setEditing] = useState(false)
  const [date, setDate] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const hasMemory = !!activity.memoryDate || !!activity.note

  const startEditing = () => {
    setDate(activity.memoryDate ?? todayISO())
    setNote(activity.note ?? '')
    setError('')
    setEditing(true)
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      await updateMemory(activity.id, { memoryDate: date || null, note: note.trim() || null })
      setEditing(false)
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar. Inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      {hasMemory ? (
        <button onClick={startEditing} className="block w-full text-left px-1 pt-3 pb-1 group">
          {activity.memoryDate && (
            <p className="text-[12px] uppercase tracking-[0.22em] text-gold font-semibold">
              {formatMemoryDate(activity.memoryDate)}
            </p>
          )}
          {activity.note ? (
            <p className="text-[18px] italic leading-snug text-ink mt-1 whitespace-pre-line break-words">“{activity.note}”</p>
          ) : (
            <p className="text-[15px] italic text-ink-soft mt-1">+ Añadir una nota de ese día</p>
          )}
        </button>
      ) : (
        <button onClick={startEditing} className="block w-full text-left px-1 pt-3 pb-1 text-[16px] italic text-gold">
          ✎ Añadir la fecha y una nota de este recuerdo
        </button>
      )}

      <BottomSheet open={editing} onClose={() => setEditing(false)} title="Nuestro recuerdo">
        <p className="text-center text-[17px] text-ink-soft italic -mt-1 mb-5">{activity.emoji} {activity.title}</p>

        <label className="label" htmlFor={`date-${activity.id}`}>¿Qué día fue?</label>
        <input
          id={`date-${activity.id}`}
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
          className="field mt-1"
        />

        <label className="label mt-6" htmlFor={`note-${activity.id}`}>¿Qué recuerdan de ese día?</label>
        <textarea
          id={`note-${activity.id}`}
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
          rows={4}
          placeholder="Ese día llovió y terminamos riéndonos bajo un techito…"
          className="mt-2 w-full rounded-xl border border-gold/40 bg-paper/60 px-3 py-2.5 text-[18px] leading-snug outline-none focus:border-wine transition resize-none placeholder:italic placeholder:text-ink-soft/50"
        />
        <p className="text-[13px] text-ink-soft/70 text-right">{note.length}/{NOTE_MAX}</p>

        {error && <p className="text-[15px] text-wine mt-2">{error}</p>}

        <div className="flex gap-3 mt-4">
          <button onClick={() => setEditing(false)} className="flex-1 rounded-xl border border-gold/50 py-3 text-[17px] text-ink-soft">
            Cancelar
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-wine flex-1 rounded-xl py-3 text-[17px] font-semibold">
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </BottomSheet>
    </>
  )
}
