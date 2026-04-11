import { useRef, useState } from 'react'
import type { Activity, User } from '../types'
import PhotoModal from './PhotoModal'

interface Props {
  activity: Activity
  user: User
  onToggle: () => void
  onUploadPhoto: (file: File) => void
}

export default function ActivityItem({ activity, user, onToggle, onUploadPhoto }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [showPhoto, setShowPhoto] = useState(false)
  const confirmed = activity.confirmedBy.length
  const userConfirmed = activity.confirmedBy.includes(user.uid)
  const hasPhoto = !!activity.photoUrl
  const isComplete = confirmed >= 2 && hasPhoto

  return (
    <>
      {showPhoto && activity.photoUrl && (
        <PhotoModal
          url={activity.photoUrl}
          title={activity.title}
          emoji={activity.emoji}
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

            <span className={`flex-1 text-sm font-medium ${isComplete ? 'line-through text-gray-400' : 'text-gray-700'}`}>
              {activity.title}
            </span>

            {confirmed >= 2 && (
              <button
                onClick={() => fileRef.current?.click()}
                className={`text-xs rounded-full px-3 py-1 active:scale-95 transition border
                  ${hasPhoto
                    ? 'text-pink-400 border-pink-200 bg-pink-50'
                    : 'text-white bg-pink-500 border-pink-500'
                  }`}
              >
                {hasPhoto ? '📷 cambiar' : '📷 foto'}
              </button>
            )}

            <input
              type="file"
              accept="image/*"
              ref={fileRef}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onUploadPhoto(file)
                e.target.value = ''
              }}
            />
          </div>

          <div className="flex items-center gap-2 mt-3 ml-10">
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
              {confirmed}/2{hasPhoto ? ' · foto ✓' : ''}
            </span>
          </div>
        </div>

        {/* Foto expandida — click para ver completa */}
        {hasPhoto && (
          <div className="relative cursor-pointer" onClick={() => setShowPhoto(true)}>
            <img
              src={activity.photoUrl}
              alt={activity.title}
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
      </div>
    </>
  )
}