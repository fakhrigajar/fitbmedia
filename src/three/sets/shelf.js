import * as THREE from 'three'
import { Spring, seeded, damp } from '../../lib/math'
import { C, flat, toon, glass, glow } from '../materials'
import { Figure, POSES, bake } from '../figure'
import { makeJar, glassGeoFar, lidGeoFar, labelGeo, stampTexture } from './jar'
import { JARS, LABELS } from '../../content'

export const GAP = 5.6
const wrap = (s) => {
  const w = s.split(' ')
  return w.length > 1 && s.length > 8 ? [w[0], w.slice(1).join(' ')] : [s]
}

/* Rəflər: hər bankada bir adam, hər bankada bir bəhanə */
export function createShelf(engine) {
  const g = new THREE.Group()

  // Ön cərgə
  const jars = [{ stamp: LABELS.jar }, ...JARS].map((d, i) => {
    const jar = makeJar({ stamp: wrap(d.stamp) })
    jar.position.set(i * GAP, 0.03, 0)
    const fig = new Figure()
    fig.root.position.set(i % 4 === 0 ? 0.2 : 0, 0.05, 0)
    jar.userData.body.add(fig.root)
    g.add(jar)
    return { jar, fig, wob: new Spring(0, 220, 0.16), sq: new Spring(0, 300, 0.3) }
  })
  const poses = ['glass', 'phone', 'hug', 'shrug', 'glass']
  jars.forEach((j, i) => j.fig.snap(POSES[poses[i]]))
  jars[0].jar.userData.label.rotation.y = -0.24 // möhür açılış kamerasına baxır

  // Telefonun mavi işığı: tək soyuq vurğu
  const phone = new THREE.Group()
  phone.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.4, 0.05), flat(C.sky)))
  const pGlow = glow(1.5, C.sky, 0.5)
  phone.add(pGlow)
  jars[1].fig.root.add(phone)

  const plank = (w, y, z, x, d = 3.4, edge = 0.5) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), flat('#0c0c0e'))
    p.position.set(x, y - 0.08, z)
    const e = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.05), flat(C.white, { transparent: true, opacity: edge }))
    e.position.set(x, y - 0.03, z + d / 2 + 0.01)
    g.add(p, e)
  }
  plank(48, 0, 0, 10, 3.4, 0.6)

  // Arxa divar: onlarla banka, hamısı instanced
  const rnd = seeded(77)
  const rows = [-4.6, 0.2, 5, 9.8]
  const cells = []
  rows.forEach((y, r) => {
    plank(76, y, -8.5, 10, 3, 0.35)
    for (let i = 0; i < 19; i++) {
      if (rnd() < 0.1) continue
      cells.push({ x: -26 + i * 4 + (r % 2) * 1.6 + (rnd() - 0.5) * 0.7, y: y + 0.03, z: -8.5 + (rnd() - 0.5) * 0.7, k: Math.floor(rnd() * 5), l: Math.floor(rnd() * LABELS.shelf.length), ph: rnd() * 7 })
    }
  })
  const o = new THREE.Object3D()
  const inst = (geo, mat, list) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length)
    m.frustumCulled = false
    list.forEach((c, i) => {
      o.position.set(c.x, c.y, c.z)
      o.rotation.set(0, 0, 0)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    g.add(m)
    return m
  }
  inst(glassGeoFar, glass(C.white, 0.75), cells).renderOrder = 4
  inst(lidGeoFar.clone().translate(0, 3.18, 0), toon('#8f7220'), cells)
  LABELS.shelf.map(wrap).forEach((s, l) =>
    inst(labelGeo.clone().translate(0, 0.82, 0), flat('#d0d0d0', { map: stampTexture(s), transparent: true }), cells.filter((c) => c.l === l)).renderOrder = 5,
  )
  const crowd = ['hug', 'slump', 'phone', 'glass', 'stand'].map((name, k) => {
    const list = cells.filter((c) => c.k === k)
    return { list, mesh: inst(bake(POSES[name]), flat('#b9b9b6'), list) }
  })

  const knock = (j, v = 1) => {
    j.wob.v += v
    engine.sfx('glass', 0.5)
  }
  let next = 2.2
  let beat = 0

  return {
    group: g,
    jars,
    knock: () => {
      jars[0].fig.hop(2.5)
      jars[0].fig.s.a1.v -= 9
      jars[0].fig.s.a2.v -= 9
      knock(jars[0], 1.6)
    },
    update({ dt, t, q, ptr, reduced }) {
      const hook = q('hook')
      const jq = q('jars')

      // Baş qəhrəman: arabir şüşəni döyür, başı kursora dönür
      if (t > next && hook < 1.2 && !reduced) {
        const j = jars[0]
        const hit = beat++ % 3
        j.fig.s.a2.v -= 11
        j.fig.s.b2.v += 6
        setTimeout(() => {
          j.wob.v += 0.5
          j.fig.s.torso.v += 0.8
        }, 130)
        next = t + (hit === 2 ? 3.4 : 0.42)
      }
      jars[0].fig.pose(POSES.glass, 130, 0.42)

      const beatS = Math.sin(t * 1.6)
      jars[1].fig.pose({ ...POSES.phone, b2: 1.75 + 0.06 * Math.sin(t * 7) * (Math.sin(t * 0.9) > 0 ? 1 : 0) })
      jars[2].fig.pose({ ...POSES.hug, head: -0.62 + 0.1 * Math.sin(t * 1.1) })
      jars[3].fig.pose(beatS > 0.1 ? POSES.shrug : { ...POSES.stand, head: -0.1 }, 120, 0.4)
      jars[4].fig.pose({ ...POSES.glass, head: -0.32, torso: -0.24, a2: 1.62 + (Math.sin(t * 5) > 0.7 ? -0.35 : 0) }, 160, 0.45)

      jars.forEach((j, i) => {
        // Kamera çatanda banka silkələnir
        const near = Math.abs(jq - (0.09 + (i - 1) * 0.26)) < 0.05
        if (i > 0 && near && !j.hot) knock(j, 0.55)
        j.hot = near
        j.wob.step(dt)
        const b = j.jar.userData.body
        b.rotation.z = j.wob.x * 0.09
        b.position.x = -j.wob.x * 0.05
        b.position.y = Math.abs(j.wob.x) * 0.04
        j.fig.update(dt, t, i === 0 ? { head: -ptr.x * 0.16, torso: -ptr.x * 0.03 } : null)
      })
      const h = jars[1].fig.hand(2)
      phone.position.set(h.x - 0.02, h.y + 0.12, h.z + 0.06)
      phone.rotation.z = -0.25
      pGlow.material.opacity = damp(pGlow.material.opacity, 0.35 + 0.18 * (Math.sin(t * 9) > 0 ? 1 : 0), 12, dt)

      // Arxadakılar yüngülcə yırğalanır
      if (!reduced)
        crowd.forEach(({ list, mesh }) => {
          list.forEach((c, i) => {
            const s = Math.sin(t * 1.3 + c.ph)
            o.position.set(c.x, c.y + 0.05, c.z)
            o.rotation.set(0, 0, s * 0.045)
            o.scale.set(1, 1 + Math.sin(t * 2 + c.ph) * 0.012, 1)
            o.updateMatrix()
            mesh.setMatrixAt(i, o.matrix)
          })
          o.scale.setScalar(1)
          mesh.instanceMatrix.needsUpdate = true
        })
    },
  }
}
