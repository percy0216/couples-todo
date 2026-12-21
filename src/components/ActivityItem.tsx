import { useRef, useState } from 'react'
import type { Activity, User } from '../types'
import { useStore } from '../store/useStore'
import PhotoModal from './PhotoModal'
import EmojiPicker from './EmojiPicker'
import MemorySection from './MemorySection'

interface Props {
  activity: Activity
  user: User
  partnerName: string
  onToggle: () => void
  onUploadPhoto: (file: File) => Promise<void>
}

export default function ActivityItem({ activity, user, partnerName, onToggle, onUploadPhoto }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [showPhoto, setShowPhoto] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(activity.title)
  const [editEmoji, setEditEmoji] = useState(activity.emoji)
  const [saving, setSaving] = useState(false)
  const updateActivity = useStore((s) => s.updateActivity)
  const deleteActivity = useStore((s) => s.deleteActivity)

  const confirmed = activity.confirmedBy.length
  const userConfirmed = activity.confirmedBy.includes(user.uid)
  const partnerConfirmed = activity.confirmedBy.some((uid) => uid !== user.uid)
  const hasPhoto = !!activity.photoUrl
  const isComplete = confirmed >= 2 && hasPhoto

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

  const startEditing = () => {
    setEditTitle(activity.title)
    setEditEmoji(activity.emoji)
    setMenuOpen(false)
    setEditing(true)
  }

  const handleSave = async () => {
    if (!editTitle.trim()) return
    setSaving(true)
    setError('')
    try {
      await updateActivity(activity.id, { title: editTitle.trim(), emoji: editEmoji })
      setEditing(false)
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar. Inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setMenuOpen(false)
    if (!window.confirm(`¿Borrar "${activity.title}" de la lista?`)) return
    try {
      await deleteActivity(activity.id)
    } catch (e) {
      console.error(e)
      setError('No se pudo borrar. Inténtalo de nuevo.')
    }
  }

  // Texto de quién ya confirmó
  let whoText: string
  if (userConfirmed && partnerConfirmed) whoText = `${user.displayName} y ${partnerName} ✓`
  else if (userConfirmed) whoText = `${user.displayName} ✓ · falta ${partnerName}`
  else if (partnerConfirmed) whoText = `${partnerName} ✓ · faltas tú`
  else whoText = 'Nadie ha confirmado'

  if (editing) {
    return (
      <div className="rounded-2xl border border-pink-200 bg-white px-4 py-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl w-9 h-9 rounded-lg bg-pink-50 flex items-center justify-center flex-shrink-0">
            {editEmoji}
          </span>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave()
              if (e.key === 'Escape') setEditing(false)
            }}
            maxLength={80}
            autoFocus
            className="flex-1 min-w-0 text-sm text-gray-700 border-b border-pink-200 bg-transparent py-1.5 outline-none focus:border-pink-400 transition"
          />
        </div>
        <EmojiPicker value={editEmoji} onChange={setEditEmoji} />
        {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
        <div className="flex justify-end gap-2 mt-3">
          <button
            onClick={() => setEditing(false)}
            className="text-xs text-gray-400 border border-gray-200 rounded-full px-3 py-1 active:scale-95 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !editTitle.trim()}
            className="text-xs text-white bg-pink-500 rounded-full px-3 py-1 active:scale-95 transition disabled:opacity-40"
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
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

      <div className={`rounded-2xl border transition-all overflow-hidden
        ${isComplete ? 'border-pink-200' : 'border-gray-100'}`}
      >
        <div className={`px-4 py-4 ${isComplete ? 'bg-pink-50' : 'bg-white'}`}>
          <div className="flex items-center gap-3">
            <button
              onClick={onToggle}
              aria-label={userConfirmed ? 'Quitar mi confirmación' : 'Confirmar que lo hicimos'}
              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all active:scale-95
                ${userConfirmed ? 'bg-pink-500 border-pink-500' : 'border-pink-300'}`}
            >
              {userConfirmed && (
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            <span className="text-xl flex-shrink-0">{activity.emoji}</span>

            <span className={`flex-1 min-w-0 text-sm font-medium break-words ${isComplete ? 'line-through text-gray-400' : 'text-gray-700'}`}>
              {activity.title}
            </span>

            {confirmed >= 2 && (
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className={`text-xs rounded-full px-3 py-1 active:scale-95 transition border flex-shrink-0 disabled:opacity-60
                  ${hasPhoto
                    ? 'text-pink-400 border-pink-200 bg-pink-50'
                    : 'text-white bg-pink-500 border-pink-500'
                  }`}
              >
                {uploading ? 'Subiendo…' : hasPhoto ? '📷 cambiar' : '📷 foto'}
              </button>
            )}

            {/* Menú: editar / borrar */}
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Opciones"
                className="w-7 h-7 rounded-full text-gray-300 hover:text-gray-500 hover:bg-gray-50 flex items-center justify-center transition"
              >
                ⋯
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-8 z-20 bg-white border border-gray-100 shadow-lg rounded-xl py-1 w-32">
                    <button
                      onClick={startEditing}
                      className="w-full text-left text-sm text-gray-600 px-3 py-2 hover:bg-pink-50"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={handleDelete}
                      className="w-full text-left text-sm text-red-400 px-3 py-2 hover:bg-red-50"
                    >
                      🗑️ Borrar
                    </button>
                  </div>
                </>
              )}
            </div>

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
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-3 ml-10">
            {[
              { done: confirmed >= 1 },
              { done: confirmed >= 2 },
              { done: hasPhoto },
            ].map((step, i, arr) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium transition-all
                  ${step.done ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-400'}`}
                >
                  {i === 2 ? '📷' : i + 1}
                </div>
                {i < arr.length - 1 && (
                  <div className={`h-px w-5 transition-all ${arr[i + 1].done ? 'bg-pink-400' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
            <span className="text-xs text-gray-400 ml-1">
              {whoText}{hasPhoto ? ' · foto ✓' : ''}
            </span>
          </div>

          {error && <p className="text-xs text-red-400 mt-2 ml-10">{error}</p>}
        </div>

        {/* Foto expandida — click para ver completa */}
        {hasPhoto && (
          <div className="relative cursor-pointer" onClick={() => setShowPhoto(true)}>
            <img
              src={activity.photoUrl ?? undefined}
              alt={activity.title}
              loading="lazy"
              className="w-full h-48 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            <div className="absolute bottom-2 left-3 text-white text-xs font-medium drop-shadow">
              {activity.emoji} {activity.title}
            </div>
            <div className="absolute bottom-2 right-3 text-white text-xs bg-black/30 rounded-full px-2 py-0.5">
              ver foto
            </div>
          </div>
        )}

        {isComplete && <MemorySection activity={activity} />}
      </div>
    </>
  )
}
