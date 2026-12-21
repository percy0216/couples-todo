import { useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { useStore } from './store/useStore'
import { nameForEmail, partnerNameFor } from './config/people'
import LoginScreen from './components/LoginScreen'
import Header from './components/Header'
import ActivityItem from './components/ActivityItem'
import CompletedBanner from './components/CompletedBanner'
import AddActivity from './components/AddActivity'

export default function App() {
  const {
    user, setUser, activities, loading, loadError,
    subscribeActivities, toggleConfirm, uploadPhoto,
  } = useStore()

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email ?? '',
          displayName: nameForEmail(firebaseUser.email),
        })
      } else {
        setUser(null)
      }
    })
    return () => unsub()
  }, [setUser])

  useEffect(() => {
    if (!user) return
    const unsub = subscribeActivities()
    return () => unsub()
  }, [user, subscribeActivities])

  if (!user) return <LoginScreen />

  const partnerName = partnerNameFor(user.email)
  const completed = activities.filter((a) => a.confirmedBy.length >= 2 && !!a.photoUrl).length

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} total={activities.length} completed={completed} />

      <div className="px-4 py-4 flex flex-col gap-3">
        {loading ? (
          <div className="text-center text-gray-400 text-sm mt-10">Cargando...</div>
        ) : loadError ? (
          <div className="text-center text-red-400 text-sm mt-10">{loadError}</div>
        ) : activities.length === 0 ? (
          <div className="text-center text-gray-400 text-sm mt-10">
            La lista está vacía. ¡Añadan su primera actividad! 💕
          </div>
        ) : (
          activities.map((activity) => (
            <ActivityItem
              key={activity.id}
              activity={activity}
              user={user}
              partnerName={partnerName}
              onToggle={() => toggleConfirm(activity.id, user.uid)}
              onUploadPhoto={(file) => uploadPhoto(activity.id, file)}
            />
          ))
        )}
      </div>

      {!loading && completed === activities.length && activities.length > 0 && (
        <CompletedBanner />
      )}

      {!loading && !loadError && <AddActivity />}
    </div>
  )
}
