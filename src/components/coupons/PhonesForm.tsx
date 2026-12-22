import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { isValidPhone, normalizePhone } from '../../lib/phone'

interface Props {
  people: { email: string; name: string }[]
  onClose: () => void
}

/** Los números de WhatsApp de los dos. Se guardan en Firestore, nunca en el código. */
export default function PhonesForm({ people, onClose }: Props) {
  const phones = useStore((s) => s.phones)
  const savePhones = useStore((s) => s.savePhones)
  const [values, setValues] = useState(() => people.map((p) => phones[p.email] ?? ''))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    const wrong = people.find((_, i) => values[i].trim() && !isValidPhone(values[i]))
    if (wrong) {
      setError(`Revisa el número de ${wrong.name}: debe tener 9 dígitos.`)
      return
    }
    setSaving(true)
    setError('')
    try {
      await savePhones(Object.fromEntries(people.map((p, i) => [p.email, normalizePhone(values[i])])))
      onClose()
    } catch (e) {
      console.error(e)
      setError('No se pudieron guardar. Inténtalo de nuevo.')
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!saving) handleSave()
      }}
    >
      <p className="text-center text-[16px] italic text-ink-soft mb-5">Solo ustedes dos pueden verlos.</p>
      {people.map((p, i) => (
        <div key={p.email} className="mt-4">
          <label className="label" htmlFor={`phone-${i}`}>Número de {p.name}</label>
          <input
            id={`phone-${i}`}
            type="tel"
            value={values[i]}
            onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value : v)))}
            placeholder="9 dígitos"
            className="field mt-1"
          />
        </div>
      ))}
      {error && <p className="text-[15px] text-wine mt-3">{error}</p>}
      <div className="flex gap-3 mt-6">
        <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-gold/50 py-3 text-[17px] text-ink-soft">
          Cancelar
        </button>
        <button type="submit" disabled={saving} className="btn-wine flex-1 rounded-xl py-3 text-[17px] font-semibold">
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}
