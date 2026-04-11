import { create } from 'zustand'
import { db } from '../lib/firebase'
import { collection, doc, setDoc, onSnapshot, updateDoc } from 'firebase/firestore'
import type { DocumentData } from 'firebase/firestore'
import type { Activity, User } from '../types'
import { initialActivities } from '../data/activities'

const CLOUD_NAME = 'dihkoaj9m'
const UPLOAD_PRESET = 'list-storage'

interface Store {
  user: User | null
  activities: Activity[]
  loading: boolean
  setUser: (user: User | null) => void
  subscribeActivities: () => () => void
  toggleConfirm: (id: number, uid: string) => Promise<void>
  uploadPhoto: (id: number, file: File) => Promise<void>
  addActivity: (title: string) => Promise<void>
}

export const useStore = create<Store>((set, get) => ({
  user: null,
  activities: [],
  loading: true,

  setUser: (user) => set({ user }),

  subscribeActivities: () => {
    const unsub = onSnapshot(collection(db, 'activities'), (snapshot) => {
      if (snapshot.empty) {
        initialActivities.forEach((a) => {
          setDoc(doc(db, 'activities', String(a.id)), {
            ...a,
            confirmedBy: [],
            photoUrl: null,
          })
        })
      } else {
        const acts: Activity[] = snapshot.docs.map((d: DocumentData) => {
          const data = d.data()
          return {
            ...data,
            confirmedBy: data.confirmedBy ?? [],
          } as Activity
        })
        acts.sort((a, b) => a.id - b.id)
        set({ activities: acts, loading: false })
      }
    })
    return unsub
  },

  toggleConfirm: async (id, uid) => {
    const activity = get().activities.find((a) => a.id === id)
    if (!activity) return
    const already = activity.confirmedBy.includes(uid)
    const confirmedBy = already
      ? activity.confirmedBy.filter((u) => u !== uid)
      : [...activity.confirmedBy, uid]
    await updateDoc(doc(db, 'activities', String(id)), { confirmedBy })
  },

  uploadPhoto: async (id, file) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', UPLOAD_PRESET)
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    })
    const data = await res.json()
    await updateDoc(doc(db, 'activities', String(id)), { photoUrl: data.secure_url })
  },

  addActivity: async (title) => {
    const activities = get().activities
    const newId = Date.now()
    await setDoc(doc(db, 'activities', String(newId)), {
      id: newId,
      title,
      emoji: '🌟',
      confirmedBy: [],
      photoUrl: null,
    })
  },
}))