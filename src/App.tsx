import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { useStore } from './store/useStore'
import { nameForEmail, partnerNameFor } from './config/people'
import { getAnniversaryInfo } from './lib/anniversary'
import { toISO } from './lib/dates'
import LoginScreen from './components/LoginScreen'
import ListScreen from './components/ListScreen'
import BottomNav, { type Tab } from './components/BottomNav'
import MonthsScreen from './components/months/MonthsScreen'
import CelebrationOverlay from './components/months/CelebrationOverlay'

const CELEBRATED_KEY = 'celebrated-'

export default function App() {
  const { user, setUser, subscribeActivities, subscribeMonths, months } = useStore()
  const [tab, setTab] = useState<Tab>('list')
  const [celebrating, setCelebrating] = useState(false)
  const anniversary = useMemo(() => getAnniversaryInfo(), [])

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
    const unsubActivities = subscribeActivities()
    const unsubMonths = subscribeMonths()
    return () => {
      unsubActivities()
      unsubMonths()
    }
  }, [user, subscribeActivities, subscribeMonths])

  // El día del cumplemes, la carta se abre sola la primera vez que entran.
  // (Para verla antes como prueba: abrir la app con ?celebrar al final de la dirección.)
  useEffect(() => {
    if (!user) return
    const preview = new URLSearchParams(window.location.search).has('celebrar')
    const key = CELEBRATED_KEY + toISO(anniversary.today)
    if (preview || (anniversary.isToday && !localStorage.getItem(key))) {
      setCelebrating(true)
    }
  }, [user, anniversary])

  const closeCelebration = () => {
    setCelebrating(false)
    if (anniversary.isToday) localStorage.setItem(CELEBRATED_KEY + toISO(anniversary.today), '1')
  }

  const changeTab = (next: Tab) => {
    setTab(next)
    window.scrollTo({ top: 0 })
  }

  if (!user) return <LoginScreen />

  const partnerName = partnerNameFor(user.email)

  // La carta que le escribió su pareja para este mes (solo si ya llegó el día)
  const partnerLetter = anniversary.isToday
    ? Object.entries(months[anniversary.n]?.letters ?? {}).find(([uid]) => uid !== user.uid)?.[1] ?? null
    : null

  return (
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+96px)]">
      <main className="mx-auto max-w-md">
        {tab === 'list' ? (
          <ListScreen
            user={user}
            partnerName={partnerName}
            anniversary={anniversary}
            onOpenMonths={() => (anniversary.isToday ? setCelebrating(true) : changeTab('months'))}
          />
        ) : (
          <MonthsScreen
            user={user}
            partnerName={partnerName}
            anniversary={anniversary}
            onOpenCelebration={() => setCelebrating(true)}
          />
        )}
      </main>

      <BottomNav tab={tab} onChange={changeTab} />

      {celebrating && (
        <CelebrationOverlay
          n={anniversary.n}
          date={anniversary.date}
          letter={partnerLetter}
          onClose={closeCelebration}
        />
      )}
    </div>
  )
}
