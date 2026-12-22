import { useState } from 'react'
import type { Coupon, CouponDraft } from '../../types'
import EmojiPicker from '../EmojiPicker'

const COUPON_EMOJIS = [
  '💝', '🍕', '💆‍♀️', '🎬', '🏳️', '🍦', '✨', '🌻',
  '💐', '☕', '🍽️', '🤗', '💋', '🎤', '🎮', '🛍️',
  '🍫', '🧸', '🚗', '🏖️', '💃', '😴', '🧹', '🎁',
]
const MAX_USES = 10

interface Props {
  /** Vale a editar; sin él se crea uno nuevo */
  coupon?: Coupon
  partnerName: string
  onSubmit: (draft: CouponDraft) => Promise<void>
  onDelete?: () => Promise<void>
  onCancel: () => void
}

export default function CouponForm({ coupon, partnerName, onSubmit, onDelete, onCancel }: Props) {
  const minUses = Math.max(1, coupon?.redemptions.length ?? 0)
  const [title, setTitle] = useState(coupon?.title ?? '')
  const [description, setDescription] = useState(coupon?.description ?? '')
  const [emoji, setEmoji] = useState(coupon?.emoji ?? '💝')
  const [uses, setUses] = useState(coupon?.uses ?? 1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const run = async (action: () => Promise<void>) => {
    setSaving(true)
    setError('')
    try {
      await action()
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar. Inténtalo de nuevo.')
      setSaving(false)
    }
  }

  const stepper = 'w-11 h-11 rounded-full border border-gold/50 text-[24px] leading-none text-wine disabled:opacity-35'

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (title.trim() && !saving) {
          run(() => onSubmit({ title: title.trim(), description: description.trim(), emoji, uses }))
        }
      }}
    >
      <label className="label" htmlFor="coupon-title">Vale por…</label>
      <div className="flex items-center gap-3 mt-1">
        <span className="text-[30px] leading-none">{emoji}</span>
        <input
          id="coupon-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Un desayuno en la cama"
          maxLength={40}
          className="field flex-1 min-w-0"
        />
      </div>

      <label className="label mt-5" htmlFor="coupon-description">¿Qué incluye?</label>
      <textarea
        id="coupon-description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        maxLength={160}
        placeholder={`Lo que ${partnerName} leerá al voltearlo…`}
        className="mt-2 w-full rounded-xl border border-gold/40 bg-paper/60 px-3 py-2 text-[18px] leading-snug outline-none focus:border-wine transition resize-none placeholder:italic placeholder:text-ink-soft/50"
      />

      <div className="flex items-center justify-between mt-4">
        <span className="label">¿Cuántas veces sirve?</span>
        <span className="flex items-center gap-3">
          <button type="button" aria-label="Menos usos" disabled={uses <= minUses} onClick={() => setUses(uses - 1)} className={stepper}>−</button>
          <span className="w-5 text-center text-[22px] font-semibold" aria-live="polite">{uses}</span>
          <button type="button" aria-label="Más usos" disabled={uses >= MAX_USES} onClick={() => setUses(uses + 1)} className={stepper}>+</button>
        </span>
      </div>

      <div className="mt-4">
        <EmojiPicker value={emoji} onChange={setEmoji} emojis={COUPON_EMOJIS} />
      </div>

      {error && <p className="text-[15px] text-wine mt-3">{error}</p>}

      <div className="flex gap-3 mt-5">
        <button type="button" onClick={onCancel} className="flex-1 rounded-xl border border-gold/50 py-3 text-[17px] text-ink-soft">
          Cancelar
        </button>
        <button type="submit" disabled={saving || !title.trim()} className="btn-wine flex-1 rounded-xl py-3 text-[17px] font-semibold">
          {saving ? 'Guardando…' : coupon ? 'Guardar' : 'Regalar vale'}
        </button>
      </div>
      {onDelete && (
        <button
          type="button"
          disabled={saving}
          onClick={() => {
            if (window.confirm(`¿Retirar el vale "${coupon?.title}"? Se borra para los dos.`)) run(onDelete)
          }}
          className="w-full mt-2 py-3 text-[16px] italic text-wine"
        >
          Retirar este vale
        </button>
      )}
    </form>
  )
}
