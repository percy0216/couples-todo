import { create } from 'zustand'
import { db } from '../lib/firebase'
import { collection, deleteField, doc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore'
import type { Activity, MonthDoc, User } from '../types'
import { initialActivities } from '../data/activities'
import { compressImage } from '../lib/image'
import { todayISO } from '../lib/dates'

const CLOUD_NAME = 'dihkoaj9m'
const UPLOAD_PRESET = 'list-storage'

interface Store {
  user: User | null
  activities: Activity[]
  loading: boolean
  loadError: string | null
  months: Record<number, MonthDoc>
  monthsError: string | null
  setUser: (user: User | null) => void
  subscribeActivities: () => () => void
  toggleConfirm: (id: number, uid: string) => Promise<void>
  uploadPhoto: (id: number, file: File) => Promise<void>
  addActivity: (title: string, emoji: string) => Promise<void>
  updateActivity: (id: number, changes: Pick<Activity, 'title' | 'emoji'>) => Promise<void>
  deleteActivity: (id: number) => Promise<void>
  updateMemory: (id: number, memory: { memoryDate: string | null; note: string | null }) => Promise<void>
  subscribeMonths: () => () => void
  setMonthTitle: (n: number, title: string | null) => Promise<void>
  setMonthLetter: (n: number, uid: string, from: string, text: string) => Promise<void>
}

export const useStore = create<Store>((set, get) => ({
  user: null,
  activities: [],
  loading: true,
  loadError: null,
  months: {},
  monthsError: null,

  setUser: (user) => set({ user }),

  subscribeActivities: () => {
    set({ loading: true, loadError: null })
    const unsub = onSnapshot(
      collection(db, 'activities'),
      (snapshot) => {
        // Solo la primera vez (base de datos vacía) se cargan las actividades iniciales.
        // Al borrar una actividad solo se marca como `deleted`, así que la colección
        // nunca vuelve a quedar vacía y no se repite esta carga.
        if (snapshot.empty) {
          initialActivities.forEach((a) => {
            setDoc(doc(db, 'activities', String(a.id)), {
              ...a,
              confirmedBy: [],
              photoUrl: null,
            })
          })
          return
        }
        const acts: Activity[] = snapshot.docs
          .map((d) => {
            const data = d.data()
            return { ...data, confirmedBy: data.confirmedBy ?? [] } as Activity
          })
          .filter((a) => !a.deleted)
        acts.sort((a, b) => a.id - b.id)
        set({ activities: acts, loading: false, loadError: null })
      },
      (error) => {
        console.error(error)
        set({ loading: false, loadError: 'No se pudo cargar la lista. Revisa tu conexión.' })
      },
    )
    return unsub
  },

  toggleConfirm: async (id, uid) => {
    const activity = get().activities.find((a) => a.id === id)
    if (!activity) return
    const already = activity.confirmedBy.includes(uid)
    const confirmedBy = already
      ? activity.confirmedBy.filter((u) => u !== uid)
      : [...activity.confirmedBy, uid]
    // Si con esta confirmación la actividad queda completa, guardamos la fecha de hoy
    const becomesComplete = confirmedBy.length >= 2 && !!activity.photoUrl && !activity.memoryDate
    await updateDoc(doc(db, 'activities', String(id)), {
      confirmedBy,
      ...(becomesComplete ? { memoryDate: todayISO() } : {}),
    })
  },

  uploadPhoto: async (id, file) => {
    const image = await compressImage(file)
    const formData = new FormData()
    formData.append('file', image)
    formData.append('upload_preset', UPLOAD_PRESET)
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    })
    const data = await res.json().catch(() => null)
    if (!res.ok || !data?.secure_url) {
      throw new Error(data?.error?.message ?? `Error al subir la foto (${res.status})`)
    }
    // Al subir la primera foto la actividad queda completa: guardamos la fecha de hoy
    const activity = get().activities.find((a) => a.id === id)
    const setDate = activity && activity.confirmedBy.length >= 2 && !activity.memoryDate
    await updateDoc(doc(db, 'activities', String(id)), {
      photoUrl: data.secure_url,
      ...(setDate ? { memoryDate: todayISO() } : {}),
    })
  },

  addActivity: async (title, emoji) => {
    const newId = Date.now()
    await setDoc(doc(db, 'activities', String(newId)), {
      id: newId,
      title,
      emoji,
      confirmedBy: [],
      photoUrl: null,
    })
  },

  updateActivity: async (id, { title, emoji }) => {
    await updateDoc(doc(db, 'activities', String(id)), { title, emoji })
  },

  deleteActivity: async (id) => {
    await updateDoc(doc(db, 'activities', String(id)), { deleted: true })
  },

  updateMemory: async (id, { memoryDate, note }) => {
    await updateDoc(doc(db, 'activities', String(id)), { memoryDate, note })
  },

  subscribeMonths: () => {
    return onSnapshot(
      collection(db, 'months'),
      (snapshot) => {
        const months: Record<number, MonthDoc> = {}
        snapshot.docs.forEach((d) => {
          months[Number(d.id)] = d.data() as MonthDoc
        })
        set({ months, monthsError: null })
      },
      (error) => {
        console.error(error)
        set({ monthsError: 'No se pudieron cargar las cartas de los meses.' })
      },
    )
  },

  setMonthTitle: async (n, title) => {
    await setDoc(doc(db, 'months', String(n)), { title }, { merge: true })
  },

  setMonthLetter: async (n, uid, from, text) => {
    const ref = doc(db, 'months', String(n))
    if (!text.trim()) {
      if (get().months[n]?.letters?.[uid]) {
        await updateDoc(ref, { [`letters.${uid}`]: deleteField() })
      }
      return
    }
    await setDoc(
      ref,
      { letters: { [uid]: { from, text: text.trim(), updatedAt: Date.now() } } },
      { merge: true },
    )
  },
}))
