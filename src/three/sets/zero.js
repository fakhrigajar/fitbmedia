import * as THREE from 'three'
import { Spring, inv, ramp, lerp, seeded, smooth } from '../../lib/math'
import { C, flat, toon, groundLine, glow } from '../materials'
import { Figure, POSES, walk, walkAway } from '../figure'
import { BAG_X } from './bag'

export const ZERO = { x: BAG_X, y: -40 }
const S = 9 / 1368 // şrift vahidi → səhnə vahidi: rəqəm 9 vahid hündürlükdə
export const DOOR = { w: 405 * S, h: 758 * S }

/* League Spartan ExtraBold "0" konturu, şriftin öz faylından */
const OUTER =
  '34 659 34 829 78 957 122 1086 200 1172 277 1258 376 1301 475 1344 585 1344 697 1344 796 1301 895 1258 972 1172 1048 1086 1092 957 1136 829 1136 659 1136 474 1092 344 1048 214 972 133 895 52 796 14 697 -24 585 -24 475 -24 376 14 277 52 200 133 122 214 78 344 34 474 34 659'
const INNER =
  '382 659 382 529 406 445 429 362 474 321 519 281 585 281 652 281 697 322 742 362 765 446 787 530 787 659 787 778 765 862 742 947 697 993 652 1039 585 1039 519 1039 474 993 429 947 406 862 382 777 382 659'
function trace(str, path) {
  const n = str.split(' ').map(Number)
  const X = (v) => (v - 585) * S
  const Y = (v) => (v - 281) * S // sıfır nöqtəsi: qapının astanası
  path.moveTo(X(n[0]), Y(n[1]))
  for (let i = 2; i < n.length; i += 4) path.quadraticCurveTo(X(n[i]), Y(n[i + 1]), X(n[i + 2]), Y(n[i + 3]))
  return path
}
const BASE = 305 * S // rəqəmin alt qalınlığı

export function createZero(engine) {
  const g = new THREE.Group()
  g.position.set(ZERO.x, ZERO.y, 0)
  const clip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -ZERO.y)]

  const shape = trace(OUTER, new THREE.Shape())
  const hole = trace(INNER, new THREE.Path())
  shape.holes.push(hole)
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 20 })
  geo.translate(0, 0, -1.5)
  const num = new THREE.Group()
  const side = toon('#6f6f72', { clippingPlanes: clip })
  num.add(new THREE.Mesh(geo, [flat(C.white, { clippingPlanes: clip }), side]))

  const lit = new THREE.Color('#000')
  const portalMat = flat('#000', { clippingPlanes: clip, fog: false })
  const portal = new THREE.Mesh(new THREE.ShapeGeometry(trace(INNER, new THREE.Shape()), 20), portalMat)
  portal.scale.setScalar(1.03)
  portal.position.z = -1.52
  num.add(portal)
  g.add(num)

  g.add(groundLine(34, 0.75))
  const halo = glow(15, C.sun, 0)
  halo.position.set(0, 2.6, -2.4)
  g.add(halo)

  // Qapıdan yerə düşən işıq
  const spillG = new THREE.BufferGeometry()
  const w = DOOR.w / 2
  spillG.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w * 2.6, 0, 7, w * 2.6, 0, 7], 3))
  spillG.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2))
  spillG.setIndex([0, 2, 1, 1, 2, 3])
  const spill = new THREE.Mesh(
    spillG,
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { c: { value: new THREE.Color(C.sun) }, a: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float a; void main(){ gl_FragColor = vec4(c * a * pow(max(u.y, 0.), 1.6), 1.); }',
    }),
  )
  spill.position.y = 0.01
  g.add(spill)

  // Düşüş zamanı yanımızdan keçən xətlər
  const rnd = seeded(9)
  const streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 1, 0.035), flat(C.white, { transparent: true, opacity: 0.5 }), 90)
  streaks.frustumCulled = false
  const o = new THREE.Object3D()
  for (let i = 0; i < 90; i++) {
    o.position.set((rnd() - 0.5) * 30, 13 + rnd() * 22, -6 + rnd() * 8)
    o.scale.set(1, 1 + rnd() * 4, 1)
    o.updateMatrix()
    streaks.setMatrixAt(i, o.matrix)
  }
  g.add(streaks)

  const fig = new Figure()
  g.add(fig.root)
  const white = new THREE.Color(C.white)
  const black = new THREE.Color('#050505')
  const ink = new THREE.Color('#0a0a0c')
  const amber = new THREE.Color(C.sun)

  // up: hələ yuxarıda | stand: rəqəm kimi durur | door: yerə batıb qapı olub
  let state = 'up'
  let y = 26
  let tw = null
  const levels = { up: 26, stand: BASE, door: 0 }
  const wob = new Spring(0, 190, 0.2)
  const light = new Spring(0, 60, 0.6)
  let landed = false
  let ph = 0
  let lastX = 0

  return {
    group: g,
    update({ dt, t, q, vq }) {
      const z = q('zero')
      const want = z < -0.12 ? 'up' : z < 0.36 ? 'stand' : 'door'
      if (want !== state) {
        const down = levels[want] < levels[state]
        tw = { from: y, to: levels[want], t: 0, wind: want === 'door' && down ? 0.26 : 0, dur: down ? (want === 'door' ? 0.16 : 0.42) : 0.45, down, want }
        state = want
      }
      if (tw) {
        tw.t += dt
        const u = inv(tw.t, tw.wind, tw.wind + tw.dur)
        const lift = tw.wind ? 0.7 * smooth(inv(tw.t, 0, tw.wind)) : 0
        y = lerp(tw.from + lift, tw.to, tw.down ? u * u : smooth(u))
        if (u >= 1) {
          if (tw.down) {
            engine.shake(tw.want === 'door' ? 0.5 : 0.42)
            engine.sfx('thud')
            engine.ring(ZERO.x, ZERO.y + 0.1, 1, { size: 6, flatten: 0.14, face: false })
            engine.burst(ZERO.x - 3.4, ZERO.y + 0.15, 0.8, { n: 26, dir: [-0.4, 0.5], size: 0.14, colors: [C.white, '#8a8a90'], floor: ZERO.y + 0.04 })
            engine.burst(ZERO.x + 3.4, ZERO.y + 0.15, 0.8, { n: 26, dir: [0.4, 0.5], size: 0.14, colors: [C.white, '#8a8a90'], floor: ZERO.y + 0.04 })
            wob.v += 1.6
            fig.hop(3)
          }
          tw = null
        }
      }
      num.position.y = y
      const wv = wob.step(dt)
      num.scale.set(1 + wv * 0.05, 1 - wv * 0.06, 1)

      light.to = z > 0.42 ? 1 : 0
      const l = Math.max(0, light.step(dt))
      portalMat.color.set(C.sun).lerp(lit, 1 - Math.min(1, l))
      halo.material.opacity = 0.34 * l
      spill.material.uniforms.a.value = 0.55 * l

      // Fiqur: kamera ilə birgə düşür, yerə enir, qapıya gedir, içəri girir
      const fallQ = inv(z, -0.95, -0.15)
      const goX = ramp(z, 0.5, 0.66)
      const goZ = inv(z, 0.68, 0.9)
      const startX = vq.wide ? -5.4 : -4.1
      const x = lerp(startX, 0, goX)
      if (fallQ < 1) {
        const w2 = Math.sin(t * 13)
        fig.pose({ ...POSES.air, a1: -1.9 + w2 * 0.7, a2: 1.9 + w2 * 0.7, l1: -0.5 + w2 * 0.4, l2: 0.5 + w2 * 0.4, torso: 0.25 + 0.15 * w2 }, 300, 0.6)
        landed = false
        const camY = lerp(42.4, 4.4, smooth(inv(z, -1, -0.12)))
        fig.root.position.set(lerp(-0.5, startX, fallQ), Math.max(0, camY + lerp(7, -4.4, fallQ)), 1.3)
      } else {
        if (!landed) {
          landed = true
          fig.snap(POSES.crouch)
          fig.stretch.x = -0.3
        }
        const zz = lerp(1.3, -2.3, goZ)
        const moved = Math.abs(x - lastX) + Math.abs(zz - fig.root.position.z)
        ph += moved * 3.1
        if (moved > 0.002 && goZ > 0) fig.pose(walkAway(ph), 420, 0.8)
        else if (moved > 0.002) fig.pose(walk(ph), 420, 0.8)
        else if (goX >= 1) fig.pose(POSES.stand, 140, 0.5)
        else fig.pose(state === 'door' ? { ...POSES.stand, head: -0.12, torso: -0.05 } : { ...POSES.shrug, head: 0.3 }, 130, 0.45)
        fig.root.position.set(x, 0, zz)
      }
      lastX = x
      // Arxadan işıq: silueti qaralır
      const shade = smooth(inv(z, 0.58, 0.66)) * Math.min(1, l)
      fig.mat.color.copy(white).lerp(black, shade)
      fig.out.color.copy(ink).lerp(amber, shade)
      fig.update(dt, t)
      streaks.visible = z < -0.1
    },
  }
}
