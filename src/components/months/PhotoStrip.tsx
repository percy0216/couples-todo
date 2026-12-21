import { useState } from 'react'
import type { Activity } from '../../types'
import PhotoModal from '../PhotoModal'

/** Mini polaroids de las actividades vividas en un mes. */
export default function PhotoStrip({ activities }: { activities: Activity[] }) {
  const [open, setOpen] = useState<Activity | null>(null)
  if (activities.length === 0) return null

  return (
    <>
      <div className="flex gap-3 overflow-x-auto py-3 px-1 -mx-1 snap-x">
        {activities.map((a, i) => (
          <button
            key={a.id}
            onClick={() => setOpen(a)}
            className="polaroid snap-start flex-shrink-0 w-[108px]"
            style={{ transform: `rotate(${i % 2 ? 2 : -2}deg)` }}
            aria-label={`Ver la foto de ${a.title}`}
          >
            <img src={a.photoUrl ?? undefined} alt={a.title} loading="lazy" className="w-full aspect-square object-cover object-[center_30%]" />
            <p className="font-script text-[17px] leading-tight text-ink py-1 truncate">{a.title}</p>
          </button>
        ))}
      </div>
      {open?.photoUrl && (
        <PhotoModal
          url={open.photoUrl}
          title={open.title}
          emoji={open.emoji}
          memoryDate={open.memoryDate}
          note={open.note}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
