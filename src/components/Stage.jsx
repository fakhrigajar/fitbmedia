import { useEffect, useRef, useState } from 'react'
import { useTick, timeline } from '../lib/timeline'

/* Bütün 3D səhnə tək canvas-da, bölmələrin arxasında yaşayır */
export default function Stage() {
  const ref = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let stop
    let dead = false
    import('../three/engine')
      .then(({ createEngine }) => createEngine(ref.current))
      .then((fn) => {
        if (dead) return fn()
        stop = fn
        setReady(true)
      })
      .catch((e) => console.error('3D scene failed to load, continuing without it:', e))
    return () => {
      dead = true
      stop?.()
    }
  }, [])

  // Sarı kadrda başlıq və taymlayn qara olur
  useTick(() => {
    const sun = timeline.q('zero') > 0.93 && timeline.q('reveal') < 1.3
    const root = document.documentElement
    const tone = sun ? 'sun' : 'ink'
    if (root.dataset.tone !== tone) root.dataset.tone = tone
  })

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden="true"
        className={`fixed inset-0 z-0 h-screen w-screen transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        id="cut"
        className="pointer-events-none fixed inset-0 z-30 bg-ink opacity-0 transition-opacity duration-200 data-[on=true]:opacity-100"
      />
    </>
  )
}
