import { create } from 'zustand'
import { db } from '../lib/firebase'
import {
  collection, deleteDoc, deleteField, doc, onSnapshot, runTransaction, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore'
import type { Activity, Coupon, CouponDraft, MonthDoc, Redemption, User } from '../types'
import { initialActivities } from '../data/activities'
import { originalCoupons } from '../data/coupons'
import { compressImage } from '../lib/image'
import { todayISO } from '../lib/dates'

const CLOUD_NAME = 'dihkoaj9m'
const UPLOAD_PRESET = 'list-storage'

// Documento especial dentro de `coupons`, para no necesitar otra regla en Firestore
const CONTACTS_ID = 'contactos'

type Giver = Pick<Coupon, 'from' | 'fromName' | 'to'>

/** Cambia los canjes de un vale en una transacción, para no pisar lo que haga la otra persona. */
async function changeRedemptions(id: string, change: (coupon: Coupon) => Redemption[]) {
  const ref = doc(db, 'coupons', id)
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref)
    if (!snap.exists()) throw new Error('El vale ya no existe')
    tx.update(ref, { redemptions: change(snap.data() as Coupon) })
  })
}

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
  coupons: Coupon[]
  couponsLoading: boolean
  couponsError: string | null
  /** Números de WhatsApp por correo */
  phones: Record<string, string>
  subscribeCoupons: () => () => void
  savePhones: (phones: Record<string, string>) => Promise<void>
  resetCoupons: (coupons: Coupon[]) => Promise<void>
  addCoupons: (giver: Giver, drafts: CouponDraft[]) => Promise<void>
  updateCoupon: (id: string, draft: CouponDraft) => Promise<void>
  deleteCoupon: (id: string) => Promise<void>
  redeemCoupon: (id: string) => Promise<void>
  fulfillRedemption: (id: string, at: number) => Promise<void>
}

export const useStore = create<Store>((set, get) => ({
  user: null,
  activities: [],
  loading: true,
  loadError: null,
  months: {},
  monthsError: null,
  coupons: [],
  couponsLoading: true,
  couponsError: null,
  phones: {},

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

  subscribeCoupons: () => {
    return onSnapshot(
      collection(db, 'coupons'),
      (snapshot) => {
        const contacts = snapshot.docs.find((d) => d.id === CONTACTS_ID)
        const coupons = snapshot.docs
          .filter((d) => d.id !== CONTACTS_ID)
          .map((d) => ({ ...(d.data() as Coupon), id: d.id }))
          .sort((a, b) => a.number - b.number)
        set({ coupons, phones: contacts?.data().phones ?? {}, couponsLoading: false, couponsError: null })
      },
      (error) => {
        console.error(error)
        set({ couponsLoading: false, couponsError: 'No se pudieron cargar los vales.' })
      },
    )
  },

  savePhones: async (phones) => {
    await setDoc(doc(db, 'coupons', CONTACTS_ID), { phones })
  },

  resetCoupons: async (coupons) => {
    const batch = writeBatch(db)
    coupons.forEach((c) => {
      // Los originales vuelven al menos con sus usos de fábrica
      const original = originalCoupons.find((o) => o.title === c.title)
      batch.update(doc(db, 'coupons', c.id), {
        redemptions: [],
        uses: Math.max(c.uses, original?.uses ?? 1),
      })
    })
    await batch.commit()
  },

  addCoupons: async (giver, drafts) => {
    const first = Math.max(0, ...get().coupons.map((c) => c.number)) + 1
    const batch = writeBatch(db)
    drafts.forEach((draft, i) => {
      const ref = doc(collection(db, 'coupons'))
      batch.set(ref, { ...draft, ...giver, id: ref.id, number: first + i, redemptions: [], createdAt: Date.now() })
    })
    await batch.commit()
  },

  updateCoupon: async (id, { title, emoji, description, uses }) => {
    await updateDoc(doc(db, 'coupons', id), { title, emoji, description, uses })
  },

  deleteCoupon: async (id) => {
    await deleteDoc(doc(db, 'coupons', id))
  },

  redeemCoupon: async (id) => {
    await changeRedemptions(id, (c) => {
      if (c.redemptions.length >= c.uses) throw new Error('El vale ya no tiene usos')
      return [...c.redemptions, { at: Date.now(), doneAt: null }]
    })
  },

  fulfillRedemption: async (id, at) => {
    await changeRedemptions(id, (c) =>
      c.redemptions.map((r) => (r.at === at && !r.doneAt ? { ...r, doneAt: Date.now() } : r)),
    )
  },
}))
