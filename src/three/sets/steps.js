import * as THREE from 'three'
import { Spring, inv, lerp } from '../../lib/math'
import { on, emit } from '../../lib/bus'
import { C } from '../materials'
import { Figure, POSES } from '../figure'

export const STEPS_Y = -150

/* Bir çöp adam, pillələr: seçdiyin kursun kartına tullanır.
   Mövqe birbaşa DOM kartının ölçüsündən oxunur. */
export function createSteps(engine) {
  const g = new THREE.Group()
  const fig = new Figure()
  g.add(fig.root)
  const show = new Spring(0, 210, 0.42)
  let cur = 0
  let from = 0
  let jump = null
  let want = 0
  let idle = 0
  on('perch', (i) => (want = i))

  const spot = new THREE.Vector3()
  const place = (el, out) => {
    const r = el.getBoundingClientRect()
    return engine.pick(r.left + r.width * (r.width > 420 ? 0.5 : 0.7), r.top, out)
  }
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()

  return {
    group: g,
    update({ dt, t, vq, reduced }) {
      const els = document.querySelectorAll('[data-perch]')
      if (!els.length) return
      const r1 = els[cur].getBoundingClientRect()
      const seen = r1.top < window.innerHeight * 0.9 && r1.bottom > 60
      show.to = seen || jump ? 1 : 0

      const stacked = els.length > 1 && els[0].offsetLeft === els[1].offsetLeft
      if (stacked) {
        // Kartlar alt-alta: ekranın ortasına ən yaxın kart
        let best = 1e9
        els.forEach((el, i) => {
          const d = Math.abs(el.getBoundingClientRect().top - window.innerHeight * 0.42)
          if (d < best) {
            best = d
            want = i
          }
        })
      }
      if (want !== cur && !jump) {
        from = cur
        cur = want
        jump = { t: 0, land: false }
        emit('perched', cur)
      }

      const px = (vq.wide ? 132 : 104) * (engine.unitsPerPx || 0.01)
      const scale = (px / 2.5) * Math.max(0.001, show.step(dt))

      if (jump) {
        jump.t += dt
        const W = 0.16
        const D = 0.46
        place(els[from], a)
        place(els[cur], b)
        const dir = Math.sign(b.x - a.x) || 1
        fig.root.scale.set(scale * dir, scale, scale)
        if (jump.t < W) {
          fig.pose(POSES.crouch, 600, 0.7)
          spot.copy(a)
        } else if (jump.t < W + D) {
          if (!jump.up) {
            jump.up = true
            fig.stretch.v += 3.4
            engine.sfx('whoosh')
          }
          const u = inv(jump.t, W, W + D)
          fig.pose(u < 0.6 ? POSES.air : { ...POSES.air, l1: 0.2, k1: -0.5, l2: 0.6, k2: -0.7 }, 420, 0.6)
          spot.lerpVectors(a, b, u)
          const top = Math.max(a.y, b.y) + 1.15 * scale - Math.min(a.y, b.y)
          const base = lerp(a.y, b.y, u)
          spot.y = base + 4 * u * (1 - u) * (top * 0.55 + scale)
        } else {
          spot.copy(b)
          if (!jump.land) {
            jump.land = true
            fig.snap(POSES.crouch)
            fig.stretch.x = -0.24
            engine.sfx('step')
            engine.ring(b.x, b.y, 0.1, { size: 0.75, flatten: 0.2, face: false, color: C.white })
            engine.burst(b.x, b.y + 0.05, 0.1, { n: 12, size: 0.045, speed: 1.6, dir: [0, 0.6], colors: [C.white, C.sun] })
          }
          fig.pose(jump.t < W + D + 0.1 ? POSES.crouch : POSES.stand, 260, 0.4)
          if (jump.t > W + D + 0.3) jump = null
        }
        idle = 0
      } else {
        place(els[cur], spot)
        idle += dt
        fig.root.scale.set(scale, scale, scale)
        // Pillə yüksəldikcə özünə inamı artır
        const pose = cur === 0 ? { ...POSES.stand, head: 0.1 + Math.sin(t * 1.5) * 0.08 } : idle < 1.6 || reduced ? POSES.win : POSES.proud
        fig.pose(idle < 0.25 ? POSES.stand : pose, 150, 0.42)
      }
      fig.root.position.set(spot.x, spot.y + 0.015, 0)
      fig.update(dt, t)
    },
  }
}
