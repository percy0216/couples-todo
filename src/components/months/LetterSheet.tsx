import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { defaultMonthTitle, formatLong } from '../../lib/dates'
import type { User } from '../../types'
import BottomSheet from '../ui/BottomSheet'

const LETTER_MAX = 2000

interface Props {
  n: number
  date: Date
  /** ¿El mes aún no llega? (la carta queda sellada hasta esa fecha) */
  sealed: boolean
  user: User
  partnerName: string
  onClose: () => void
}

/** Escribir la carta del mes y ponerle título al mes. */
export default function LetterSheet({ n, date, sealed, user, partnerName, onClose }: Props) {
  const month = useStore((s) => s.months[n])
  const setMonthTitle = useStore((s) => s.setMonthTitle)
  const setMonthLetter = useStore((s) => s.setMonthLetter)

  const initialTitle = month?.title ?? ''
  const initialLetter = month?.letters?.[user.uid]?.text ?? ''
  const [title, setTitle] = useState(initialTitle)
  const [letter, setLetter] = useState(initialLetter)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      if (title.trim() !== initialTitle) await setMonthTitle(n, title.trim() || null)
      if (letter.trim() !== initialLetter) await setMonthLetter(n, user.uid, user.displayName, letter)
      onClose()
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar la carta. Inténtalo de nuevo.')
      setSaving(false)
    }
  }

  return (
    <BottomSheet open onClose={onClose} title={`Carta del mes ${n}`}>
      <p className="text-center text-[16px] italic text-ink-soft -mt-2 mb-5">{formatLong(date)}</p>

      <label className="label" htmlFor="month-title">Título del mes</label>
      <input
        id="month-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={defaultMonthTitle(n)}
        maxLength={60}
        className="field mt-1"
      />

      <label className="label mt-6" htmlFor="month-letter">Tu carta para {partnerName}</label>
      {sealed && (
        <p className="text-[15px] italic text-gold mt-1">
          🔒 Quedará sellada: {partnerName} podrá abrirla el {formatLong(date)}.
        </p>
      )}
      <textarea
        id="month-letter"
        value={letter}
        onChange={(e) => setLetter(e.target.value.slice(0, LETTER_MAX))}
        rows={9}
        placeholder={`Querida ${partnerName}…`}
        className="mt-2 w-full rounded-xl border border-gold/40 bg-paper/60 px-4 py-3 text-[19px] leading-relaxed outline-none focus:border-wine transition resize-none placeholder:italic placeholder:text-ink-soft/50"
        style={{
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, rgba(168,132,79,.18) 31px, rgba(168,132,79,.18) 32px)',
          backgroundAttachment: 'local',
          backgroundPosition: '0 12px',
          lineHeight: '32px',
        }}
      />
      <p className="text-[13px] text-ink-soft/70 text-right">{letter.length}/{LETTER_MAX}</p>

      {error && <p className="text-[15px] text-wine mt-2">{error}</p>}

      <div className="flex gap-3 mt-4">
        <button onClick={onClose} className="flex-1 rounded-xl border border-gold/50 py-3 text-[17px] text-ink-soft">
          Cancelar
        </button>
        <button onClick={handleSave} disabled={saving} className="btn-wine flex-1 rounded-xl py-3 text-[17px] font-semibold">
          {saving ? 'Sellando…' : 'Guardar carta'}
        </button>
      </div>
    </BottomSheet>
  )
}
