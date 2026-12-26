import { useState } from 'react'
import { goTo, timeline, useTick } from '../lib/timeline'
import { setSound } from '../lib/sfx'

export function Wordmark({ className = '' }) {
  return (
    <span className={`heavy ${className}`}>
      <span className="text-sun transition-colors [html[data-tone=sun]_header_&]:text-ink">FITB</span>MEDIA
    </span>
  )
}

export default function Header() {
  const [sound, set] = useState(false)
  const [shop, setShop] = useState(false)
  const [veil, setVeil] = useState(false)
  useTick(() => {
    const q = timeline.q('pricing')
    setShop(q > -0.35)
    setVeil(q > 0.02 && q < 1.7) // yalnız kartlar başlığın altından keçəndə
  })

  const toggle = () => {
    setSound(!sound)
    set(!sound)
  }

  return (
    <header
      className={`before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-28 before:bg-gradient-to-b before:from-ink before:via-ink/80 before:to-transparent before:transition-opacity before:duration-300 ${veil ? 'before:opacity-100' : 'before:opacity-0'} pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-5 transition-colors duration-200 sm:px-10 sm:pt-7 [html[data-tone=sun]_&]:text-ink`}
    >
      <button onClick={() => goTo('hook')} aria-label="FITBMEDIA, back to start" className="pointer-events-auto text-xl leading-none tracking-[-0.045em] sm:text-2xl">
        <Wordmark />
      </button>
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggle}
          aria-pressed={sound}
          aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
          className="pointer-events-auto grid h-11 w-11 place-items-center"
        >
          <svg viewBox="0 0 28 20" className="h-5 w-7" fill="currentColor" aria-hidden="true">
            {[8, 14, 20, 11, 6].map((h, i) => (
              <rect
                key={i}
                x={i * 6}
                width="3.6"
                y={(20 - (sound ? h : 3.6)) / 2}
                height={sound ? h : 3.6}
                className="transition-all duration-300 ease-pop"
              />
            ))}
          </svg>
        </button>
        <button
          onClick={() => goTo('pricing', 0)}
          tabIndex={shop ? -1 : 0}
          className={`btn bg-paper !px-5 !pb-[0.6rem] !pt-3 !text-base text-ink hover:bg-sun [html[data-tone=sun]_&]:bg-ink [html[data-tone=sun]_&]:text-sun ${shop ? '!pointer-events-none opacity-0' : ''}`}
        >
          Courses
        </button>
      </div>
    </header>
  )
}
