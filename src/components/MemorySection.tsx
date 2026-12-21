import { useState } from 'react'
import type { Activity } from '../types'
import { useStore } from '../store/useStore'
import { formatMemoryDate, todayISO } from '../lib/dates'

const NOTE_MAX = 280

interface Props {
  activity: Activity
}

/** El recuerdo de una actividad completada: la fecha en que la hicieron y una nota. */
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
      await updateMemory(activity.id, {
        memoryDate: date || null,
        note: note.trim() || null,
      })
      setEditing(false)
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar. Inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  if (editing) {
    return (
      <div className="bg-white px-4 py-4 border-t border-pink-100">
        <p className="text-xs text-pink-400 tracking-wide uppercase mb-3">Nuestro recuerdo</p>

        <label className="text-xs text-gray-400 block mb-1">¿Qué día fue?</label>
        <input
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
          className="w-full text-sm text-gray-700 border-b border-pink-200 bg-transparent py-1.5 outline-none focus:border-pink-400 transition mb-4"
        />

        <label className="text-xs text-gray-400 block mb-1">¿Qué recuerdan de ese día?</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, NOTE_MAX))}
          rows={3}
          placeholder="Ej: Ese día llovió y terminamos riéndonos bajo un techito…"
          className="w-full text-sm text-gray-700 border border-pink-100 rounded-xl bg-pink-50/40 px-3 py-2 outline-none focus:border-pink-300 transition resize-none placeholder:text-gray-300"
        />
        <p className="text-[11px] text-gray-300 text-right">{note.length}/{NOTE_MAX}</p>

        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}

        <div className="flex justify-end gap-2 mt-2">
          <button
            onClick={() => setEditing(false)}
            className="text-xs text-gray-400 border border-gray-200 rounded-full px-3 py-1 active:scale-95 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="text-xs text-white bg-pink-500 rounded-full px-3 py-1 active:scale-95 transition disabled:opacity-40"
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    )
  }

  if (!hasMemory) {
    return (
      <button
        onClick={startEditing}
        className="w-full bg-white border-t border-pink-100 px-4 py-3 text-xs text-pink-400 text-left hover:bg-pink-50 transition"
      >
        💭 Añadir fecha y nota de este recuerdo
      </button>
    )
  }

  return (
    <div className="bg-white border-t border-pink-100 px-4 py-3 flex items-start gap-3">
      <div className="flex-1 min-w-0">
        {activity.memoryDate && (
          <p className="text-xs text-pink-500 font-medium">📅 {formatMemoryDate(activity.memoryDate)}</p>
        )}
        {activity.note ? (
          <p className="text-sm text-gray-600 italic mt-1 whitespace-pre-line break-words">“{activity.note}”</p>
        ) : (
          <button onClick={startEditing} className="text-xs text-gray-300 mt-1 hover:text-pink-400 transition">
            + añadir una nota
          </button>
        )}
      </div>
      <button
        onClick={startEditing}
        aria-label="Editar recuerdo"
        className="text-xs text-gray-300 hover:text-pink-400 transition flex-shrink-0 mt-0.5"
      >
        ✏️
      </button>
    </div>
  )
}
