import { useState } from 'react'
import type { Letter } from '../../types'

/** Una carta dentro de la línea de tiempo, con "leer completa". */
export default function LetterView({ letter }: { letter: Letter }) {
  const [expanded, setExpanded] = useState(false)
  const long = letter.text.length > 220 || letter.text.split('\n').length > 4

  return (
    <div className="mt-3 border-l-2 border-gold/50 pl-3.5">
      <p className={`text-[18px] leading-snug text-ink whitespace-pre-line break-words ${!expanded && long ? 'line-clamp-4' : ''}`}>
        {letter.text}
      </p>
      {long && (
        <button onClick={() => setExpanded((v) => !v)} className="text-[15px] italic text-gold mt-1">
          {expanded ? 'Ver menos' : 'Leer la carta completa'}
        </button>
      )}
      <p className="font-script text-[26px] leading-tight text-wine-light text-right mt-1">— {letter.from}</p>
    </div>
  )
}
