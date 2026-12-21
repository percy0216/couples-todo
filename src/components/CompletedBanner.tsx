import WaxSeal from './ui/WaxSeal'

export default function CompletedBanner() {
  return (
    <div className="paper paper-inset rounded-2xl px-6 py-7 text-center animate-fade-up">
      <WaxSeal size={64} className="mx-auto" />
      <h2 className="font-script text-[42px] leading-tight text-wine mt-2">¡Lo vivieron todo!</h2>
      <p className="text-[18px] italic text-ink-soft">Es hora de escribir nuevos sueños en la lista.</p>
    </div>
  )
}
