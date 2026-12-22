const EMOJIS = [
  '🌟', '💕', '📸', '🍽️', '☕', '🍕', '🍦', '🎬',
  '🌿', '🌳', '🌅', '🌙', '🏖️', '🏊', '⛰️', '🚗',
  '✈️', '🎡', '🎮', '🎤', '💃', '🎨', '📚', '🎁',
]

interface Props {
  value: string
  onChange: (emoji: string) => void
  emojis?: string[]
}

export default function EmojiPicker({ value, onChange, emojis = EMOJIS }: Props) {
  return (
    <div className="grid grid-cols-8 gap-1">
      {emojis.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onChange(emoji)}
          aria-label={`Elegir ${emoji}`}
          aria-pressed={value === emoji}
          className={`aspect-square rounded-xl text-[22px] flex items-center justify-center transition active:scale-90
            ${value === emoji ? 'bg-wine/10 ring-1 ring-wine/50' : 'hover:bg-gold/10'}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}
