import { useCallback, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { useStore } from './store/useStore'
import { nameForEmail, partnerNameFor } from './config/people'
import { getAnniversaryInfo } from './lib/anniversary'
import { todayISO, toISO } from './lib/dates'
import { applyTheme, previewSunflowers, resolveTheme, ThemeContext } from './lib/theme'
import LoginScreen from './components/LoginScreen'
import ListScreen from './components/ListScreen'
import BottomNav, { type Tab } from './components/BottomNav'
import MonthsScreen from './components/months/MonthsScreen'
import CelebrationOverlay from './components/months/CelebrationOverlay'
import CouponsScreen from './components/coupons/CouponsScreen'
import WelcomeSunflowers from './components/WelcomeSunflowers'

const CELEBRATED_KEY = 'celebrated-'
const WELCOMED_KEY = 'welcomed-on'

export default function App() {
  const { user, setUser, subscribeActivities, subscribeMonths, subscribeCoupons, months, coupons } = useStore()
  const [tab, setTab] = useState<Tab>('list')
  const [celebrating, setCelebrating] = useState(false)
  const [welcoming, setWelcoming] = useState(false)
  const [anniversary, setAnniversary] = useState(getAnniversaryInfo)
  const theme = resolveTheme(user?.email)

  useEffect(() => applyTheme(theme), [theme])

  // Si la app quedó abierta desde ayer, al volver a ella se actualiza la fecha
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      setAnniversary((prev) => (toISO(prev.today) === todayISO() ? prev : getAnniversaryInfo()))
    }
    document.addEventListener('visibilitychange', refresh)
    return () => document.removeEventListener('visibilitychange', refresh)
  }, [])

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
    const unsubCoupons = subscribeCoupons()
    return () => {
      unsubActivities()
      unsubMonths()
      unsubCoupons()
    }
  }, [user, subscribeActivities, subscribeMonths, subscribeCoupons])

  // El día del cumplemes, la carta se abre sola la primera vez que entran.
  // (Para verla antes como prueba: abrir la app con ?celebrar al final de la dirección.)
  useEffect(() => {
    if (!user) return
    const preview = new URLSearchParams(window.location.search).has('celebrar')
    const key = CELEBRATED_KEY + toISO(anniversary.today)
    if (preview || (anniversary.isToday && !localStorage.getItem(key))) {
      setCelebrating(true)
    } else if (theme === 'girasoles' && (previewSunflowers || localStorage.getItem(WELCOMED_KEY) !== todayISO())) {
      setWelcoming(true) // girasoles de bienvenida, una vez al día
    }
  }, [user, anniversary, theme])

  const closeWelcome = useCallback(() => {
    setWelcoming(false)
    if (!previewSunflowers) localStorage.setItem(WELCOMED_KEY, todayISO())
  }, [])

  const closeCelebration = () => {
    setCelebrating(false)
    if (anniversary.isToday) localStorage.setItem(CELEBRATED_KEY + toISO(anniversary.today), '1')
  }

  const changeTab = (next: Tab) => {
    setTab(next)
    window.scrollTo({ top: 0 })
  }

  if (!user) {
    return (
      <ThemeContext value={theme}>
        <LoginScreen />
      </ThemeContext>
    )
  }

  const partnerName = partnerNameFor(user.email)

  // La carta que le escribió su pareja para este mes (solo si ya llegó el día)
  const partnerLetter = anniversary.isToday
    ? Object.entries(months[anniversary.n]?.letters ?? {}).find(([uid]) => uid !== user.uid)?.[1] ?? null
    : null

  const pendingCoupons = coupons
    .filter((c) => c.from === user.email)
    .reduce((n, c) => n + c.redemptions.filter((x) => !x.doneAt).length, 0)

  return (
    <ThemeContext value={theme}>
    <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+96px)]">
      <main className="mx-auto max-w-md overflow-x-clip">
        {tab === 'list' ? (
          <ListScreen
            user={user}
            partnerName={partnerName}
            anniversary={anniversary}
            onOpenMonths={() => (anniversary.isToday ? setCelebrating(true) : changeTab('months'))}
          />
        ) : tab === 'coupons' ? (
          <CouponsScreen user={user} partnerName={partnerName} />
        ) : (
          <MonthsScreen
            user={user}
            partnerName={partnerName}
            anniversary={anniversary}
            onOpenCelebration={() => setCelebrating(true)}
          />
        )}
      </main>

      <BottomNav tab={tab} onChange={changeTab} pendingCoupons={pendingCoupons} />

      {celebrating && (
        <CelebrationOverlay
          n={anniversary.n}
          date={anniversary.date}
          letter={partnerLetter}
          onClose={closeCelebration}
        />
      )}
      {welcoming && <WelcomeSunflowers name={user.displayName} onClose={closeWelcome} />}
    </div>
    </ThemeContext>
  )
}
