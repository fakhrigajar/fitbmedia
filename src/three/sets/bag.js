import * as THREE from 'three'
import { Spring, damp } from '../../lib/math'
import { emit, on } from '../../lib/bus'
import { C, toon, flat, outline, textTexture, groundLine, glow } from '../materials'
import { Figure, POSES } from '../figure'
import { LABELS } from '../../content'

export const BAG_X = 36
const PIVOT = 8.4
const HITS = 5

/* Bəhanə torbası: hər yumruq bir bəhanəni götürür, beşincidə zəncir qırılır */
export function createBag(engine) {
  const g = new THREE.Group()
  g.position.x = BAG_X
  g.add(groundLine(26, 0.75))

  const swing = new THREE.Group()
  swing.position.set(1.55, PIVOT, 0)
  g.add(swing)
  const chain = new THREE.Group()
  const linkG = new THREE.TorusGeometry(0.13, 0.04, 8, 20).scale(0.8, 1.35, 1)
  for (let i = 0; i < 17; i++) {
    const l = new THREE.Mesh(linkG, toon('#8a8a90'))
    l.position.y = -i * 0.27 + 0.6
    l.rotation.y = i % 2 ? Math.PI / 2 : 0
    chain.add(l)
  }
  swing.add(chain)

  const hang = new THREE.Group() // zəncirin ucu
  hang.position.y = -4.15
  swing.add(hang)
  const bag = new THREE.Group()
  bag.position.y = -1.6
  hang.add(bag)
  const R = 0.92
  const bodyG = (r, h) => new THREE.CapsuleGeometry(r, h, 14, 48).scale(1, 1, 1)
  const skin = toon(C.fear)
  bag.add(new THREE.Mesh(bodyG(R, 1.35), skin), new THREE.Mesh(bodyG(R + 0.05, 1.35), outline()))
  for (const y of [0.92, -0.92]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(R * 0.965, 0.05, 10, 64), toon('#7d1712'))
    band.rotation.x = Math.PI / 2
    band.position.y = y
    bag.add(band)
  }
  const word = (s) => textTexture([s], { w: 1024, h: 640, color: '#0a0a0c', pad: 30 })
  const labels = [word(LABELS.bag), word(LABELS.bagDown)]
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.015, R + 0.015, 1.1, 40, 1, true, -0.95, 1.9),
    flat('#ffffff', { map: labels[0], transparent: true }),
  )
  label.position.y = 0.02
  bag.add(label)

  const spot = glow(11, C.fear, 0.16)
  spot.position.set(1.4, 2.7, -2.5)
  g.add(spot)

  const fig = new Figure()
  fig.root.position.set(-0.75, 0, 0.2)
  fig.snap(POSES.guard)
  g.add(fig.root)

  const th = new Spring(0, 7.5, 0.09)
  const squash = new Spring(0, 260, 0.28)
  const topple = new Spring(0, 34, 0.38)
  const lunge = new Spring(0, 210, 0.55)
  const hot = new THREE.Color(C.fear)
  const cold = new THREE.Color('#3b3b41')

  let hits = 0
  let phase = null
  let fall = null
  let queue = 0
  let arm = 0
  let winHop = 0

  const reset = () => {
    hits = 0
    fall = null
    queue = 0
    phase = null
    topple.snap(0)
    bag.position.set(0, -1.6, 0)
    bag.rotation.set(0, 0, 0)
    bag.scale.setScalar(1)
    if (bag.parent !== hang) hang.add(bag)
    label.material.map = labels[0]
    chain.children.forEach((c) => (c.visible = true))
    th.snap(-0.35)
    emit('bag:hits', 0)
  }
  on('bag:punch', () => {
    if (hits + queue < HITS) queue = Math.min(2, queue + 1)
  })
  on('bag:reset', reset)

  const impact = () => {
    hits++
    arm ^= 1
    th.v += 1.05
    squash.v += 5
    const x = BAG_X + 0.7
    engine.burst(x, 1.95, 0.6, { colors: [C.fear, C.white, C.sun], dir: [0.25, 0.35], speed: 7, n: 30, floor: 0.05 })
    engine.ring(x, 1.95, 0.8, { color: C.white, size: 1.5 })
    engine.shake(0.16)
    engine.sfx('punch')
    emit('bag:hits', hits)
    if (hits >= HITS) {
      // Zəncir qırılır, torba səhnəyə düşür
      bag.updateWorldMatrix(true, false)
      g.attach(bag)
      fall = { vy: 2.2, landed: 0 }
      th.v += 2
      chain.children.forEach((c, i) => (c.visible = i < 9))
      label.material.map = labels[1]
      engine.sfx('snap')
    }
  }

  return {
    group: g,
    update({ dt, t, q, reduced }) {
      const bq = q('bag')
      const active = bq > -0.6 && bq < 1.3

      if (!phase && queue > 0 && active) {
        queue--
        phase = { t: 0, hit: false }
      }
      if (phase) {
        phase.t += dt
        if (phase.t < 0.11) {
          fig.pose(arm ? { ...POSES.wind, a1: -0.75, a2: 0.7 } : POSES.wind, 620, 0.7)
          lunge.to = -0.22
        } else if (phase.t < 0.32) {
          fig.pose(arm ? POSES.hitL : POSES.hitR, 1300, 0.62)
          lunge.to = 0.42
          if (!phase.hit && phase.t > 0.17) {
            phase.hit = true
            impact()
          }
        } else {
          phase = phase.t > 0.42 ? null : phase
        }
      } else if (fall) {
        if (fall.landed > 0.5) {
          winHop -= dt
          if (winHop < 0 && fall.hops < 3 && !reduced) {
            winHop = 0.62
            fall.hops++
            fig.hop(4)
          }
          fig.pose(POSES.win, 170, 0.36)
        } else fig.pose(POSES.guard)
        lunge.to = 0
      } else {
        // Boksçu ritmi
        const b = Math.sin(t * 6.4)
        fig.pose({ ...POSES.guard, l1: -0.42 + b * 0.05, k1: -0.2 - b * 0.12, k2: -0.38 - b * 0.12, b2: 1.8 + b * 0.08 }, 240, 0.6)
        lunge.to = Math.sin(t * 1.7) * 0.1
      }
      fig.root.position.x = -0.75 + lunge.step(dt)
      fig.update(dt, t)

      th.to = 0
      if (!fall) th.v += Math.sin(t * 1.2) * 0.005
      swing.rotation.z = th.step(dt)
      const s = squash.step(dt)

      if (fall) {
        fall.hops ??= 0
        fall.vy -= 32 * dt
        bag.position.y += fall.vy * dt
        const lying = Math.min(1, Math.abs(topple.x) / 1.5)
        const floor = (R + 0.675) * (1 - lying) + R * lying
        if (bag.position.y < floor) {
          bag.position.y = floor
          if (!fall.landed) {
            fall.landed = 0.001
            engine.shake(0.4)
            engine.sfx('thud')
            engine.burst(BAG_X + bag.position.x, 0.15, 0.6, { colors: [C.white, '#8a8a90'], dir: [0, 0.35], spread: 1, n: 36, size: 0.11, floor: 0.03 })
            engine.ring(BAG_X + bag.position.x, 0.1, 0.8, { size: 3.4, flatten: 0.16, face: false })
            squash.v += 4
            topple.to = -Math.PI / 2
          }
          fall.vy *= -0.32
        }
        if (fall.landed) fall.landed += dt
        const prev = topple.x
        topple.step(dt)
        bag.rotation.z = topple.x
        bag.position.x -= (topple.x - prev) * 0.2
      }
      bag.scale.set(1 - s * 0.35, 1 + s * 0.12, 1 + s * 0.2)
      skin.color.lerp(fall ? cold : hot, 1 - Math.exp(-6 * dt))
      spot.material.opacity = damp(spot.material.opacity, fall ? 0.02 : 0.16, 4, dt)
    },
  }
}
