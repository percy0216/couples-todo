import { useRef, useState } from 'react'
import type { Activity, User } from '../types'
import { useStore } from '../store/useStore'
import PhotoModal from './PhotoModal'
import MemorySection from './MemorySection'
import ActivityForm from './ActivityForm'
import BottomSheet from './ui/BottomSheet'

interface Props {
  activity: Activity
  user: User
  partnerName: string
  onToggle: () => void
  onUploadPhoto: (file: File) => Promise<void>
}

function Initial({ name, done }: { name: string; done: boolean }) {
  return (
    <span
      title={`${name}${done ? ' ya lo marcó' : ' aún no lo marca'}`}
      className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold transition
        ${done ? 'bg-wine text-paper shadow-[inset_0_1px_0_rgba(255,255,255,.25)]' : 'border border-gold/60 text-ink-soft/70'}`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}

export default function ActivityItem({ activity, user, partnerName, onToggle, onUploadPhoto }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [showPhoto, setShowPhoto] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [actionsOpen, setActionsOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const updateActivity = useStore((s) => s.updateActivity)
  const deleteActivity = useStore((s) => s.deleteActivity)

  const confirmed = activity.confirmedBy.length
  const userConfirmed = activity.confirmedBy.includes(user.uid)
  const partnerConfirmed = activity.confirmedBy.some((uid) => uid !== user.uid)
  const hasPhoto = !!activity.photoUrl
  const isComplete = confirmed >= 2 && hasPhoto

  const pickPhoto = () => {
    setActionsOpen(false)
    fileRef.current?.click()
  }

  const handleFile = async (file: File) => {
    setError('')
    setUploading(true)
    try {
      await onUploadPhoto(file)
    } catch (e) {
      console.error(e)
      setError('No se pudo subir la foto. Inténtalo de nuevo.')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    setActionsOpen(false)
    if (!window.confirm(`¿Borrar "${activity.title}" de la lista?`)) return
    try {
      await deleteActivity(activity.id)
    } catch (e) {
      console.error(e)
      setError('No se pudo borrar. Inténtalo de nuevo.')
    }
  }

  let status: string
  if (userConfirmed && partnerConfirmed) status = 'Solo falta la foto del recuerdo'
  else if (userConfirmed) status = `Esperando a ${partnerName}`
  else if (partnerConfirmed) status = `${partnerName} ya lo marcó, ¡faltas tú!`
  else status = 'Márquenlo cuando lo vivan'

  const menuButton = (
    <button
      onClick={() => setActionsOpen(true)}
      aria-label="Opciones"
      className="w-10 h-10 -mr-2 rounded-full flex items-center justify-center text-ink-soft text-[22px] leading-none active:bg-gold/10 flex-shrink-0"
    >
      ⋯
    </button>
  )

  const fileInput = (
    <input
      type="file"
      accept="image/*"
      ref={fileRef}
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0]
        if (file) handleFile(file)
        e.target.value = ''
      }}
    />
  )

  const sheets = (
    <>
      <BottomSheet open={actionsOpen} onClose={() => setActionsOpen(false)}>
        <p className="text-center text-[19px] font-semibold text-ink mb-3">{activity.emoji} {activity.title}</p>
        <div className="flex flex-col divide-y divide-gold/20 border-y border-gold/20">
          <button onClick={() => { setActionsOpen(false); setEditing(true) }} className="py-4 text-[18px] text-ink text-left px-2">
            ✎&nbsp;&nbsp;Editar nombre y emoji
          </button>
          {confirmed >= 2 && (
            <button onClick={pickPhoto} className="py-4 text-[18px] text-ink text-left px-2">
              📷&nbsp;&nbsp;{hasPhoto ? 'Cambiar la foto' : 'Subir la foto'}
            </button>
          )}
          {isComplete && userConfirmed && (
            <button onClick={() => { setActionsOpen(false); onToggle() }} className="py-4 text-[18px] text-ink text-left px-2">
              ↩&nbsp;&nbsp;Quitar mi confirmación
            </button>
          )}
          <button onClick={handleDelete} className="py-4 text-[18px] text-wine text-left px-2">
            🗑&nbsp;&nbsp;Borrar de la lista
          </button>
        </div>
        <button onClick={() => setActionsOpen(false)} className="w-full mt-4 py-3 text-[17px] text-ink-soft">
          Cancelar
        </button>
      </BottomSheet>

      <BottomSheet open={editing} onClose={() => setEditing(false)} title="Editar actividad">
        <ActivityForm
          initialTitle={activity.title}
          initialEmoji={activity.emoji}
          submitLabel="Guardar"
          onCancel={() => setEditing(false)}
          onSubmit={async (title, emoji) => {
            await updateActivity(activity.id, { title, emoji })
            setEditing(false)
          }}
        />
      </BottomSheet>

      {showPhoto && activity.photoUrl && (
        <PhotoModal
          url={activity.photoUrl}
          title={activity.title}
          emoji={activity.emoji}
          memoryDate={activity.memoryDate}
          note={activity.note}
          onClose={() => setShowPhoto(false)}
        />
      )}
    </>
  )

  // ── Actividad vivida: foto tipo polaroid + recuerdo ──
  if (isComplete) {
    const tilt = activity.id % 2 === 0 ? -0.8 : 0.8
    return (
      <article className="paper rounded-2xl p-3 pb-2 animate-fade-up">
        <button
          onClick={() => setShowPhoto(true)}
          className="polaroid relative block w-full"
          style={{ transform: `rotate(${tilt}deg)` }}
          aria-label={`Ver la foto de ${activity.title}`}
        >
          <img
            src={activity.photoUrl ?? undefined}
            alt={activity.title}
            loading="lazy"
            className="w-full aspect-[4/3] object-cover object-[center_30%] bg-parchment"
          />
          <p className="font-script text-[28px] leading-tight text-ink py-1.5 px-2 text-center truncate">
            {activity.title}
          </p>
          {uploading && (
            <span className="absolute inset-0 bg-paper/70 flex items-center justify-center text-[18px] italic text-wine">
              Subiendo foto…
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 mt-3 px-1">
          <span className="text-[22px] leading-none">{activity.emoji}</span>
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-wine border border-wine/40 rounded-sm px-2 py-0.5 -rotate-3">
            Vivida
          </span>
          <span className="flex-1" />
          {menuButton}
        </div>

        <MemorySection activity={activity} />
        {error && <p className="text-[15px] text-wine px-1 pb-2">{error}</p>}
        {fileInput}
        {sheets}
      </article>
    )
  }

  // ── Actividad por vivir ──
  return (
    <article className="paper rounded-2xl px-4 py-3.5 animate-fade-up">
      <div className="flex items-center gap-2">
        <button
          onClick={onToggle}
          aria-pressed={userConfirmed}
          aria-label={userConfirmed ? 'Quitar mi confirmación' : 'Marcar que lo vivimos'}
          className="w-11 h-11 -ml-1.5 flex items-center justify-center flex-shrink-0 active:scale-90 transition"
        >
          <span
            className={`w-[30px] h-[30px] rounded-full flex items-center justify-center transition
              ${userConfirmed
                ? 'bg-[radial-gradient(circle_at_35%_30%,#b23d5c,#7b1e3a_60%,#4a0f20)] shadow-[0_2px_6px_-1px_rgba(90,18,40,.6)]'
                : 'border-[1.5px] border-gold/70 bg-paper'}`}
          >
            {userConfirmed && (
              <svg className="w-4 h-4 text-paper" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </span>
        </button>

        <span className="text-[26px] leading-none flex-shrink-0">{activity.emoji}</span>
        <h3 className="flex-1 min-w-0 text-[20px] font-semibold leading-tight text-ink break-words pl-1">
          {activity.title}
        </h3>
        {menuButton}
      </div>

      <div className="flex items-center gap-1.5 mt-2 pl-[46px]">
        <Initial name={user.displayName} done={userConfirmed} />
        <Initial name={partnerName} done={partnerConfirmed} />
        <span className="text-[15px] italic text-ink-soft ml-1.5 leading-tight">{status}</span>
      </div>

      {confirmed >= 2 && !hasPhoto && (
        <button
          onClick={pickPhoto}
          disabled={uploading}
          className="btn-wine w-full rounded-xl py-3 mt-3.5 text-[17px] font-semibold active:scale-[.98] transition"
        >
          {uploading ? 'Subiendo foto…' : '📷  Subir la foto del recuerdo'}
        </button>
      )}

      {error && <p className="text-[15px] text-wine mt-2 pl-[46px]">{error}</p>}
      {fileInput}
      {sheets}
    </article>
  )
}
