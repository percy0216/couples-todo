import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { partnerEmailFor } from '../../config/people'
import { originalCoupons } from '../../data/coupons'
import { whatsappLink } from '../../lib/phone'
import { formatDayMonth } from '../../lib/dates'
import type { Coupon, User } from '../../types'
import WaxSeal from '../ui/WaxSeal'
import BottomSheet from '../ui/BottomSheet'
import CouponTicket from './CouponTicket'
import CouponForm from './CouponForm'
import OriginalCoupons from './OriginalCoupons'
import PhonesForm from './PhonesForm'

interface Props {
  user: User
  partnerName: string
}

type View = 'received' | 'given'

const isSpent = (c: Coupon) => c.redemptions.length >= c.uses

export default function CouponsScreen({ user, partnerName }: Props) {
  const {
    coupons, phones, couponsLoading, couponsError,
    addCoupons, updateCoupon, deleteCoupon, redeemCoupon, fulfillRedemption, resetCoupons,
  } = useStore()
  const [view, setView] = useState<View>('received')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Coupon | null>(null)
  const [redeeming, setRedeeming] = useState<Coupon | null>(null)
  const [editingPhones, setEditingPhones] = useState(false)
  const [redeemed, setRedeemed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const giver = { from: user.email, fromName: user.displayName, to: partnerEmailFor(user.email) }
  const given = coupons.filter((c) => c.from === user.email)
  const originalsLeft = originalCoupons.filter((o) => !given.some((c) => c.title === o.title))
  const anyRedeemed = given.some((c) => c.redemptions.length > 0)
  const received = coupons.filter((c) => c.to === user.email)
  const shown = [...(view === 'received' ? received : given)].sort((a, b) => Number(isSpent(a)) - Number(isSpent(b)))
  const toFulfill = given.flatMap((coupon) =>
    coupon.redemptions.filter((r) => !r.doneAt).map((r) => ({ coupon, at: r.at })),
  )

  const run = async (action: () => Promise<void>, message: string) => {
    setBusy(true)
    setError('')
    try {
      await action()
      return true
    } catch (e) {
      console.error(e)
      setError(message)
      return false
    } finally {
      setBusy(false)
    }
  }

  const closeRedeem = () => {
    setRedeeming(null)
    setRedeemed(false)
    setError('')
  }

  const whatsapp = redeeming
    ? whatsappLink(
        phones[giver.to],
        `¡Hola amor! Acabo de canjear mi vale de *${redeeming.title}* ${redeeming.emoji} ¡No te puedes negar!`,
      )
    : ''

  return (
    <div className="pt-[calc(env(safe-area-inset-top)+24px)]">
      <header className="px-5 text-center">
        <WaxSeal size={70} className="mx-auto" />
        <h1 className="font-script text-[58px] leading-[1.05] text-wine mt-2">Vales de amor</h1>
        <p className="text-[18px] italic text-ink-soft">Promesas que se pueden canjear</p>
      </header>

      {toFulfill.length > 0 && (
        <section className="px-4 mt-7">
          <div className="paper paper-inset rounded-2xl px-5 py-5">
            <p className="label">Te toca cumplir</p>
            <ul className="mt-2 divide-y divide-gold/25">
              {toFulfill.map(({ coupon, at }) => (
                <li key={`${coupon.id}-${at}`} className="flex items-center gap-3 py-3">
                  <span className="text-[28px] leading-none">{coupon.emoji}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[18px] font-semibold leading-tight text-ink break-words">{coupon.title}</span>
                    <span className="block text-[15px] italic text-ink-soft">
                      {partnerName} lo canjeó el {formatDayMonth(new Date(at))}
                    </span>
                  </span>
                  <button
                    disabled={busy}
                    onClick={() => run(() => fulfillRedemption(coupon.id, at), 'No se pudo marcar. Inténtalo de nuevo.')}
                    className="btn-wine relative z-10 rounded-xl px-3.5 py-2.5 text-[16px] font-semibold flex-shrink-0"
                  >
                    Ya lo cumplí
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <div className="px-4 mt-7">
        <div className="grid grid-cols-2 rounded-xl border border-gold/40 bg-paper/60 p-1">
          {([['received', 'Para mí', received.length], ['given', `Para ${partnerName}`, given.length]] as const).map(([id, label, count]) => (
            <button
              key={id}
              onClick={() => setView(id)}
              aria-pressed={view === id}
              className={`rounded-lg py-2.5 text-[17px] transition ${view === id ? 'btn-wine font-semibold' : 'text-ink-soft'}`}
            >
              {label} · {count}
            </button>
          ))}
        </div>
      </div>

      {error && !redeeming && <p className="text-[15px] text-wine text-center mt-4 px-6">{error}</p>}

      <section className="px-4 mt-5 flex flex-col gap-4">
        {couponsLoading ? (
          <p className="text-center text-[18px] italic text-ink-soft py-8">Buscando los vales…</p>
        ) : couponsError ? (
          <p className="text-center text-[17px] text-wine py-8">{couponsError}</p>
        ) : (
          <>
            {view === 'given' && (
              <button onClick={() => setCreating(true)} className="btn-wine w-full rounded-xl py-3.5 text-[18px] font-semibold active:scale-[.98] transition">
                Crear un vale para {partnerName}
              </button>
            )}
            {shown.map((c) => (
              <CouponTicket
                key={c.id}
                coupon={c}
                received={view === 'received'}
                onRedeem={() => setRedeeming(c)}
                onEdit={() => setEditing(c)}
              />
            ))}
            {shown.length === 0 && view === 'received' && (
              <p className="text-center text-[18px] italic text-ink-soft py-8 px-4">
                Todavía no tienes vales. Cuando {partnerName} te regale uno, aparecerá aquí.
              </p>
            )}
            {view === 'given' && (
              <OriginalCoupons
                drafts={originalsLeft}
                partnerName={partnerName}
                busy={busy}
                onGive={(drafts) => run(() => addCoupons(giver, drafts), 'No se pudieron regalar los vales. Inténtalo de nuevo.')}
              />
            )}
            <div className="mt-2 flex flex-col items-center">
              {view === 'given' && anyRedeemed && (
                <button
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`¿Reiniciar todos los vales que le regalaste a ${partnerName}? Ninguno quedará canjeado y se borrará su historial.`)) {
                      run(() => resetCoupons(given), 'No se pudieron reiniciar. Inténtalo de nuevo.')
                    }
                  }}
                  className="px-4 py-3 text-[17px] italic text-wine disabled:opacity-50"
                >
                  ↺ Reiniciar los vales de {partnerName}
                </button>
              )}
              <button onClick={() => setEditingPhones(true)} className="px-4 py-3 text-[17px] italic text-ink-soft">
                {phones[giver.to] ? 'Cambiar los números de WhatsApp' : 'Añadir los números de WhatsApp'}
              </button>
            </div>
          </>
        )}
      </section>

      <BottomSheet open={editingPhones} onClose={() => setEditingPhones(false)} title="WhatsApp">
        <PhonesForm
          people={[
            { email: user.email, name: user.displayName },
            { email: giver.to, name: partnerName },
          ]}
          onClose={() => setEditingPhones(false)}
        />
      </BottomSheet>

      <BottomSheet open={creating} onClose={() => setCreating(false)} title="Un nuevo vale">
        <CouponForm
          partnerName={partnerName}
          onCancel={() => setCreating(false)}
          onSubmit={async (draft) => {
            await addCoupons(giver, [draft])
            setCreating(false)
          }}
        />
      </BottomSheet>

      <BottomSheet open={!!editing} onClose={() => setEditing(null)} title="Editar vale">
        {editing && (
          <CouponForm
            coupon={editing}
            partnerName={partnerName}
            onCancel={() => setEditing(null)}
            onSubmit={async (draft) => {
              await updateCoupon(editing.id, draft)
              setEditing(null)
            }}
            onDelete={async () => {
              await deleteCoupon(editing.id)
              setEditing(null)
            }}
          />
        )}
      </BottomSheet>

      <BottomSheet open={!!redeeming} onClose={closeRedeem} title={redeemed ? '¡Vale canjeado!' : '¿Lo canjeamos?'}>
        {redeeming && (
          <div className="text-center">
            <p className="text-[44px] leading-none">{redeeming.emoji}</p>
            <p className="text-[21px] font-semibold text-ink mt-3">{redeeming.title}</p>
            <p className="text-[17px] italic text-ink-soft mt-1">
              {redeemed ? `${partnerName} lo verá en su app y tendrá que cumplirlo.` : 'Una vez canjeado, no se puede deshacer.'}
            </p>
            {error && <p className="text-[15px] text-wine mt-3">{error}</p>}
            {redeemed ? (
              <>
                <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-wine block w-full rounded-xl py-3 mt-6 text-[17px] font-semibold">
                  Avisarle a {partnerName} por WhatsApp
                </a>
                <button onClick={closeRedeem} className="w-full mt-2 py-3 text-[17px] text-ink-soft">Listo</button>
              </>
            ) : (
              <div className="flex gap-3 mt-6">
                <button onClick={closeRedeem} className="flex-1 rounded-xl border border-gold/50 py-3 text-[17px] text-ink-soft">
                  Todavía no
                </button>
                <button
                  disabled={busy}
                  onClick={async () => {
                    if (await run(() => redeemCoupon(redeeming.id), 'No se pudo canjear. Revisa tu conexión.')) setRedeemed(true)
                  }}
                  className="btn-wine flex-1 rounded-xl py-3 text-[17px] font-semibold"
                >
                  {busy ? 'Canjeando…' : 'Canjear'}
                </button>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </div>
  )
}
