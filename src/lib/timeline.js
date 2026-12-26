import { useEffect, useRef, useState } from 'react'
import { clamp } from './math'

/* Scroll = videonun taymlaynı.
   Hər bölmə üçün q:  -1 aşağıdan girir | 0..1 ekranda sabit durur | 2 yuxarıdan çıxdı */
export const timeline = {
  y: 0, // həqiqi scroll
  sm: 0, // yumşaldılmış scroll (3D bunu izləyir)
  max: 1,
  vh: 1,
  sections: {},
  version: 0,
  listeners: new Set(),

  measure() {
    this.vh = window.innerHeight
    this.max = Math.max(1, document.documentElement.scrollHeight - this.vh)
    this.sections = {}
    document.querySelectorAll('[data-scene]').forEach((el) => {
      const top = el.getBoundingClientRect().top + window.scrollY
      this.sections[el.dataset.scene] = { top, pin: Math.max(0, el.offsetHeight - this.vh) }
    })
    this.version++
  },

  q(id, y = this.sm) {
    const s = this.sections[id]
    if (!s) return -1
    const d = y - s.top
    if (d < 0) return Math.max(-1, d / this.vh)
    if (d < s.pin) return d / s.pin
    return Math.min(2, 1 + (d - s.pin) / this.vh)
  },

  at(id, q) {
    const s = this.sections[id]
    if (!s) return 0
    if (q <= 0) return s.top + q * this.vh
    if (q <= 1) return s.top + q * s.pin
    return s.top + s.pin + (q - 1) * this.vh
  },

  start() {
    const read = () => (this.y = clamp(window.scrollY, 0, this.max))
    const measure = () => {
      this.measure()
      read()
    }
    measure()
    this.sm = this.y
    window.addEventListener('scroll', read, { passive: true })
    window.addEventListener('resize', measure)
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)

    let last = performance.now()
    let raf = 0
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      this.sm += (this.y - this.sm) * (1 - Math.exp(-7.5 * dt))
      if (Math.abs(this.y - this.sm) < 0.05) this.sm = this.y
      this.listeners.forEach((fn) => fn(dt))
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', measure)
    }
  },
}

export function useTick(fn) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    const cb = (dt) => ref.current(dt)
    timeline.listeners.add(cb)
    return () => timeline.listeners.delete(cb)
  }, [])
}

/* marks: q dəyərləri. Keçilmiş son işarənin indeksini qaytarır (-1: hələ heç biri) */
export function useStep(id, marks, until = 1.2) {
  const [i, set] = useState(-1)
  useTick(() => {
    const q = timeline.q(id)
    let n = -1
    if (q < until) for (let k = 0; k < marks.length; k++) if (q >= marks[k]) n = k
    set(n)
  })
  return i
}

/* Yaxındırsa axıcı scroll, uzaqdırsa montaj kəsiyi: qaralt, keç, aç */
export function goTo(id, q = 0) {
  const y = timeline.at(id, q)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (Math.abs(y - window.scrollY) < timeline.vh * 1.6 && !reduced) {
    window.scrollTo({ top: y, behavior: 'smooth' })
    return
  }
  const cut = document.getElementById('cut')
  cut.dataset.on = 'true'
  setTimeout(() => {
    window.scrollTo({ top: y, behavior: 'instant' })
    timeline.y = timeline.sm = y
    setTimeout(() => (cut.dataset.on = 'false'), 90)
  }, 190)
}
