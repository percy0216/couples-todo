import { useState } from 'react'
import EmojiPicker from './EmojiPicker'

interface Props {
  initialTitle?: string
  initialEmoji?: string
  submitLabel: string
  onSubmit: (title: string, emoji: string) => Promise<void>
  onCancel: () => void
}

/** Formulario para añadir o editar una actividad. */
export default function ActivityForm({ initialTitle = '', initialEmoji = '🌟', submitLabel, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initialTitle)
  const [emoji, setEmoji] = useState(initialEmoji)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    if (!title.trim() || saving) return
    setSaving(true)
    setError('')
    try {
      await onSubmit(title.trim(), emoji)
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar. Inténtalo de nuevo.')
      setSaving(false)
    }
  }

  return (
    <div>
      <label className="label" htmlFor="activity-title">¿Qué quieren vivir juntos?</label>
      <div className="flex items-center gap-3 mt-1">
        <span className="text-[30px] leading-none">{emoji}</span>
        <input
          id="activity-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Ver el atardecer en la playa…"
          maxLength={80}
          className="field flex-1 min-w-0"
        />
      </div>

      <p className="label mt-6 mb-2">Elige un emoji</p>
      <EmojiPicker value={emoji} onChange={setEmoji} />

      {error && <p className="text-[15px] text-wine mt-3">{error}</p>}

      <div className="flex gap-3 mt-6">
        <button onClick={onCancel} className="flex-1 rounded-xl border border-gold/50 py-3 text-[17px] text-ink-soft active:scale-[.98] transition">
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          disabled={saving || !title.trim()}
          className="btn-wine flex-1 rounded-xl py-3 text-[17px] font-semibold active:scale-[.98] transition"
        >
          {saving ? 'Guardando…' : submitLabel}
        </button>
      </div>
    </div>
  )
}
