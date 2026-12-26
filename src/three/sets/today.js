import * as THREE from 'three'
import { Spring, inv, clamp } from '../../lib/math'
import { on } from '../../lib/bus'
import { C, toon, flat, outline, textTexture, groundLine, glow } from '../materials'
import { Figure, POSES } from '../figure'
import { makeJar, lidGeo } from './jar'
import { LABELS } from '../../content'

export const TODAY_Y = -190

/* Açılışdakı banka qayıdır: qapağı açıq, köhnə möhürün üstünə yenisi vurulub, içindən bitki qalxır */
export function createToday(engine) {
  const g = new THREE.Group()
  g.position.y = TODAY_Y
  g.add(groundLine(22, 0.75))

  const jar = makeJar({ stamp: [LABELS.jar] })
  const u = jar.userData
  u.lid.visible = false
  g.add(jar)

  // Köhnə möhür xətlənir, üstünə yenisi vurulur
  const strike = textTexture([[LABELS.jar, 'rgba(255,69,61,.42)']], { w: 1024, h: 444, bg: 'rgba(8,8,10,.9)', border: 'rgba(255,69,61,.4)', line: 16, pad: 74, radius: 30 })
  u.label.material.map = strike
  const stamp = new THREE.Mesh(
    u.label.geometry.clone().scale(1.03, 1.02, 1.03),
    flat('#fff', { map: textTexture([LABELS.today], { w: 1024, h: 444, color: '#04140a', bg: C.grow, pad: 70, radius: 30 }), transparent: true }),
  )
  stamp.position.set(0, 1.12, 0.02)
  stamp.rotation.z = -0.1
  stamp.renderOrder = 7
  u.body.add(stamp)
  const stampS = new Spring(0, 300, 0.4)

  // Torpaq
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.02, 0.34, 48), toon('#5b4310'))
  soil.position.y = 0.24
  u.body.add(soil)

  // Kənara düşmüş qapaq
  const lid = new THREE.Group()
  lid.add(new THREE.Mesh(lidGeo, toon(C.sun)), new THREE.Mesh(lidGeo.clone().scale(1.04, 1.1, 1.04), outline()))
  lid.position.set(2.35, 0.98, 0.3)
  lid.rotation.set(0.1, 0, -1.32)
  g.add(lid)

  // Bitki: hər yazılan hərflə uzanır
  const curve = new THREE.CatmullRomCurve3(
    [[0, 0.3, 0], [0.1, 1.2, 0], [-0.12, 2.2, 0], [0.08, 3.3, 0], [0.42, 4.4, 0], [0.2, 5.5, 0], [0.5, 6.5, 0]].map((p) => new THREE.Vector3(...p)),
  )
  const SEG = 120
  const RADIAL = 12
  const stemGeo = new THREE.TubeGeometry(curve, SEG, 0.1, RADIAL, false)
  const stem = new THREE.Mesh(stemGeo, flat(C.grow))
  g.add(stem)
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), stem.material)
  g.add(tip)

  const leafShape = new THREE.Shape()
  leafShape.moveTo(0, 0)
  leafShape.bezierCurveTo(0.35, 0.42, 0.95, 0.42, 1.25, 0.05)
  leafShape.bezierCurveTo(0.9, -0.3, 0.35, -0.28, 0, 0)
  const leafG = new THREE.ShapeGeometry(leafShape, 20)
  const vein = new THREE.PlaneGeometry(0.85, 0.035).translate(0.52, 0.03, 0.012)
  const leaves = [
    [0.52, 1, 0.75], [0.6, -1, 0.9], [0.7, 1, 1], [0.79, -1, 0.85], [0.88, 1, 0.7],
  ].map(([at, dir, size], i) => {
    const l = new THREE.Group()
    l.add(new THREE.Mesh(leafG, flat(i % 2 ? '#2fae57' : C.grow, { side: THREE.DoubleSide })))
    l.add(new THREE.Mesh(vein, flat('#0f5a2a', { side: THREE.DoubleSide })))
    l.position.copy(curve.getPointAt(at)).setZ(0.09)
    g.add(l)
    return { l, at, dir, size, s: new Spring(0, 120, 0.34) }
  })

  const flower = new THREE.Group()
  const petal = new THREE.CapsuleGeometry(0.17, 0.26, 8, 16).translate(0, 0.42, 0)
  for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(petal, flat(C.sun))
    p.rotation.z = (i / 9) * Math.PI * 2
    flower.add(p)
  }
  flower.add(new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 16).scale(1, 1, 0.5).translate(0, 0, 0.12), flat(C.white)))
  flower.position.copy(curve.getPointAt(1)).setZ(0.12)
  g.add(flower)
  const flowerS = new Spring(0, 130, 0.3)

  const halo = glow(12, C.grow, 0)
  halo.position.set(0.2, 3.6, -2)
  g.add(halo)

  const fig = new Figure()
  fig.root.position.set(-2.35, 0, 0.3)
  g.add(fig.root)

  const grow = new Spring(0.12, 26, 0.55)
  let typed = 0
  let cheer = 0
  on('hook:len', (n) => {
    if (n > typed) {
      fig.hop(0.9)
      grow.v += 0.12
    }
    typed = n
  })
  on('hook:done', () => {
    cheer = 1.6
    engine.burst(0.4, TODAY_Y + 6.2, 0.6, { n: 60, colors: [C.sun, C.grow, C.white], speed: 7, dir: [0, 0.5], size: 0.14, floor: TODAY_Y + 0.05 })
    engine.sfx('drop')
  })
  let bloom = false

  return {
    group: g,
    update({ dt, t, q }) {
      const tq = q('today')
      const eq = q('end')
      const byScroll = 0.12 + 0.34 * inv(tq, -0.6, 0.2) + 0.54 * inv(eq, -0.7, -0.05)
      grow.to = clamp(Math.max(byScroll, 0.4 * inv(tq, -0.6, 0) + typed / 34))
      const k = clamp(grow.step(dt), 0.02, 1)
      const idx = Math.floor(k * SEG) * RADIAL * 6
      stemGeo.setDrawRange(0, idx)
      curve.getPointAt(Math.floor(k * SEG) / SEG, tip.position)
      leaves.forEach((f, i) => {
        f.s.to = k > f.at + 0.03 ? 1 : 0
        const s = Math.max(0.001, f.s.step(dt)) * f.size
        f.l.scale.set(s * f.dir, s, s)
        f.l.rotation.z = f.dir * (0.45 + Math.sin(t * 1.5 + i * 1.3) * 0.07)
      })
      flowerS.to = k > 0.97 ? 1 : 0
      if (flowerS.to && !bloom && tq > -0.2) {
        engine.ring(0.5, TODAY_Y + 6.5, 0.4, { color: C.sun, size: 2.2 })
        engine.sfx('pop')
      }
      bloom = !!flowerS.to
      flower.scale.setScalar(Math.max(0.001, flowerS.step(dt)))
      flower.rotation.z = Math.sin(t * 0.7) * 0.16
      halo.material.opacity = 0.2 * k

      // Yeni möhür şappıltı ilə vurulur
      const on2 = tq > -0.32
      if (on2 && !stampS.to) {
        stampS.x = 2.4
        engine.sfx('punch')
      }
      stampS.to = on2 ? 1 : 0
      const s = stampS.step(dt)
      stamp.visible = on2
      stamp.scale.setScalar(Math.max(0.01, 1.02 + (s - 1) * 0.35))

      cheer = Math.max(0, cheer - dt)
      if (cheer > 0) {
        fig.pose({ ...POSES.win, lift: Math.abs(Math.sin(cheer * 8)) * 0.5 }, 320, 0.45)
      } else if (eq > -0.35) fig.pose({ ...POSES.wave, b2: 0.35 + Math.sin(t * 6) * 0.35, lift: 0 }, 200, 0.5)
      else fig.pose({ ...POSES.touch, head: 0.05 + k * 0.3, lift: 0 }, 130, 0.42)
      fig.update(dt, t)
    },
  }
}
