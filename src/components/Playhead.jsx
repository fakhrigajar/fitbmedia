import { useEffect, useRef, useState } from 'react'
import { goTo, timeline, useTick } from '../lib/timeline'
import { clamp } from '../lib/math'

const LENGTH = 70 // saniyə: videolar 65–75 saniyədir
const MARKS = [
  ['hook', 'Hook'],
  ['jars', 'Excuses'],
  ['zero', 'Truth'],
  ['reveal', 'Turning point'],
  ['studio', 'Layers'],
  ['pricing', 'Courses'],
  ['today', 'Today'],
]
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/* Sayt video kimi oxunur: scroll oxutma xəttini aparır */
export default function Playhead() {
  const fill = useRef(null)
  const time = useRef(null)
  const [marks, setMarks] = useState([])
  const [state, setState] = useState({ on: 0, quiet: false })

  useEffect(() => {
    const place = () => setMarks(MARKS.map(([id, name]) => [id, name, timeline.at(id, 0) / timeline.max]))
    const t = setTimeout(place, 60)
    window.addEventListener('resize', place)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', place)
    }
  }, [])

  useTick(() => {
    const p = clamp(timeline.sm / timeline.max)
    if (fill.current) fill.current.style.transform = `scaleX(${p})`
    if (time.current) time.current.textContent = clock(p * LENGTH)
    let on = 0
    MARKS.forEach(([id], i) => timeline.sm >= timeline.at(id, -0.4) && (on = i))
    const quiet = timeline.q('pricing') > -0.35
    setState((s) => (s.on === on && s.quiet === quiet ? s : { on, quiet }))
  })

  return (
    <nav
      aria-label="Sections"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 transition-colors duration-200 [html[data-tone=sun]_&]:text-ink"
    >
      <div className={`flex items-end justify-between px-5 pb-3 text-sm font-semibold tabular-nums transition-opacity duration-300 sm:px-10 ${state.quiet ? 'opacity-0' : 'opacity-70'}`}>
        <span className="flex gap-3">
          <span ref={time}>0:00</span>
          <span>{MARKS[state.on][1]}</span>
        </span>
        <span>{clock(LENGTH)}</span>
      </div>
      <div className="relative h-1 bg-current/20">
        <div className="absolute inset-0 bg-current opacity-20" />
        <div ref={fill} className="absolute inset-0 origin-left bg-sun [html[data-tone=sun]_&]:bg-ink" style={{ transform: 'scaleX(0)' }} />
        {marks.map(([id, name, x], i) => (
          <button
            key={id}
            onClick={() => goTo(id, 0.02)}
            aria-current={state.on === i ? 'true' : undefined}
            tabIndex={state.quiet ? -1 : 0}
            className={`group absolute bottom-0 hidden h-8 w-8 -translate-x-1/2 items-end justify-center sm:flex ${state.quiet ? '' : 'pointer-events-auto'}`}
            style={{ left: `max(${x * 100}%, 2px)` }}
          >
            <span className="h-3 w-[3px] bg-current transition-[height] duration-300 ease-pop group-hover:h-5" />
            <span
              className={`absolute bottom-7 whitespace-nowrap text-sm font-semibold transition-opacity duration-200 group-hover:opacity-100 opacity-0 group-focus-visible:opacity-100 ${i < 2 ? 'hidden' : ''}`}
            >
              {name}
            </span>
          </button>
        ))}
      </div>
    </nav>
  )
}
