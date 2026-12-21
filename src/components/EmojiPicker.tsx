const EMOJIS = [
  '🌟', '💕', '📸', '🍽️', '☕', '🍕', '🍦', '🎬',
  '🌿', '🌳', '🌅', '🌙', '🏖️', '🏊', '⛰️', '🚗',
  '✈️', '🎡', '🎮', '🎤', '💃', '🎨', '📚', '🎁',
]

interface Props {
  value: string
  onChange: (emoji: string) => void
}

export default function EmojiPicker({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-8 gap-1">
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onChange(emoji)}
          aria-label={`Elegir ${emoji}`}
          aria-pressed={value === emoji}
          className={`h-9 rounded-lg text-lg flex items-center justify-center transition active:scale-90
            ${value === emoji ? 'bg-pink-100 ring-2 ring-pink-300' : 'hover:bg-pink-50'}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  )
}
