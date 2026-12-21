import { useState } from 'react'
import { useStore } from '../store/useStore'
import type { AnniversaryInfo } from '../lib/anniversary'
import type { Activity, User } from '../types'
import Header from './Header'
import ActivityItem from './ActivityItem'
import ActivityForm from './ActivityForm'
import CompletedBanner from './CompletedBanner'
import Ornament from './ui/Ornament'
import BottomSheet from './ui/BottomSheet'

interface Props {
  user: User
  partnerName: string
  anniversary: AnniversaryInfo
  onOpenMonths: () => void
}

const isDone = (a: Activity) => a.confirmedBy.length >= 2 && !!a.photoUrl

export default function ListScreen({ user, partnerName, anniversary, onOpenMonths }: Props) {
  const { activities, loading, loadError, toggleConfirm, uploadPhoto, addActivity } = useStore()
  const [adding, setAdding] = useState(false)

  const pending = activities.filter((a) => !isDone(a))
  const done = activities
    .filter(isDone)
    .sort((a, b) => (b.memoryDate ?? '').localeCompare(a.memoryDate ?? '') || b.id - a.id)

  const renderItem = (activity: Activity) => (
    <ActivityItem
      key={activity.id}
      activity={activity}
      user={user}
      partnerName={partnerName}
      onToggle={() => toggleConfirm(activity.id, user.uid)}
      onUploadPhoto={(file) => uploadPhoto(activity.id, file)}
    />
  )

  return (
    <>
      <Header
        user={user}
        total={activities.length}
        completed={done.length}
        anniversary={anniversary}
        onOpenMonths={onOpenMonths}
      />

      {loading ? (
        <p className="text-center text-[18px] italic text-ink-soft mt-16">Abriendo el pergamino…</p>
      ) : loadError ? (
        <p className="text-center text-[17px] text-wine mt-16 px-6">{loadError}</p>
      ) : (
        <>
          <section className="px-4 mt-8">
            <Ornament>Por vivir · {pending.length}</Ornament>
            <div className="mt-4 flex flex-col gap-3">
              {pending.map(renderItem)}
              {pending.length === 0 && activities.length > 0 && <CompletedBanner />}
              {activities.length === 0 && (
                <p className="text-center text-[18px] italic text-ink-soft py-6">
                  La lista está vacía. Toquen el <span className="text-wine font-semibold not-italic">+</span> para escribir su primer plan.
                </p>
              )}
            </div>
          </section>

          {done.length > 0 && (
            <section className="px-4 mt-10">
              <Ornament>Vividas · {done.length}</Ornament>
              <div className="mt-4 flex flex-col gap-5">{done.map(renderItem)}</div>
            </section>
          )}

          <button
            onClick={() => setAdding(true)}
            aria-label="Añadir actividad"
            className="btn-wine fixed z-30 w-14 h-14 rounded-full flex items-center justify-center text-[34px] font-light leading-none active:scale-90 transition
              bottom-[calc(env(safe-area-inset-bottom)+80px)] right-[max(1.25rem,calc(50vw-28rem/2+1.25rem))]"
          >
            +
          </button>

          <BottomSheet open={adding} onClose={() => setAdding(false)} title="Un nuevo plan">
            <ActivityForm
              submitLabel="Añadir a la lista"
              onCancel={() => setAdding(false)}
              onSubmit={async (title, emoji) => {
                await addActivity(title, emoji)
                setAdding(false)
              }}
            />
          </BottomSheet>
        </>
      )}
    </>
  )
}
