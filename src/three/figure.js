import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Spring } from '../lib/math'
import { C } from './materials'

/* Üzsüz çöp adam. 2D motion graphics kimi düz müstəvidə hərəkət edir,
   amma ətrafları həqiqi dərinlikdədir, ona görə kamera dönəndə yaşayır.

   Bucaqlar: 0 = aşağı (qol, ayaq) və ya yuxarı (gövdə). Müsbət = saat əqrəbinin əksinə.
   Sağa (+x) baxanda ayaq/qol irəli = müsbət, gövdə irəli = mənfi, diz qatlanması = mənfi. */

const LEN = { torso: 0.8, uarm: 0.38, farm: 0.38, thigh: 0.47, shin: 0.47 }
const RAD = { torso: 0.115, arm: 0.095, leg: 0.105, head: 0.35 }
const OUT = 0.036
export const FIG_H = 2.5

const JOINTS = ['torso', 'head', 'a1', 'b1', 'a2', 'b2', 'l1', 'k1', 'l2', 'k2', 'lift']

export const POSES = {
  stand: { torso: 0, head: 0, a1: -0.32, b1: -0.1, a2: 0.32, b2: 0.1, l1: -0.17, k1: 0, l2: 0.17, k2: 0, lift: 0 },
  proud: { torso: 0.06, head: 0.06, a1: -1.18, b1: 1.72, a2: 1.18, b2: -1.72, l1: -0.3, k1: 0, l2: 0.3, k2: 0, lift: 0 },
  cower: { torso: -0.42, head: -0.55, a1: 1.5, b1: 1.35, a2: 1.75, b2: 1.25, l1: 0.35, k1: -0.95, l2: 0.62, k2: -1.0, lift: 0 },
  shrug: { torso: 0.03, head: 0.22, a1: -0.62, b1: -1.35, a2: 0.62, b2: 1.35, l1: -0.17, k1: 0, l2: 0.17, k2: 0, lift: 0 },
  hug: { torso: -0.32, head: -0.62, a1: 1.05, b1: 0.75, a2: 1.2, b2: 0.7, l1: 2.25, k1: -2.05, l2: 2.4, k2: -2.1, lift: 0 },
  slump: { torso: 0.14, head: -0.5, a1: 0.35, b1: 0.35, a2: 0.55, b2: 0.3, l1: 1.55, k1: -0.12, l2: 1.72, k2: -0.35, lift: 0 },
  phone: { torso: -0.1, head: -0.5, a1: -0.18, b1: 0.25, a2: 0.55, b2: 1.75, l1: -0.14, k1: 0, l2: 0.14, k2: -0.05, lift: 0 },
  glass: { torso: -0.14, head: 0.04, a1: 1.2, b1: 0.45, a2: 1.62, b2: 0.4, l1: -0.42, k1: -0.05, l2: 0.12, k2: -0.12, lift: 0 },
  guard: { torso: -0.14, head: -0.08, a1: 0.45, b1: 2.0, a2: 0.75, b2: 1.8, l1: -0.42, k1: -0.2, l2: 0.42, k2: -0.38, lift: 0 },
  wind: { torso: 0.2, head: -0.1, a1: 0.7, b1: 1.9, a2: -0.75, b2: 1.95, l1: -0.6, k1: -0.35, l2: 0.3, k2: -0.25, lift: 0 },
  hitR: { torso: -0.36, head: 0.12, a1: -0.35, b1: 1.9, a2: 1.62, b2: 0.0, l1: -0.62, k1: -0.02, l2: 0.55, k2: -0.55, lift: 0 },
  hitL: { torso: -0.36, head: 0.12, a1: 1.62, b1: 0.0, a2: -0.2, b2: 1.9, l1: -0.62, k1: -0.02, l2: 0.55, k2: -0.55, lift: 0 },
  crouch: { torso: -0.5, head: 0.2, a1: -0.95, b1: -0.15, a2: -0.6, b2: 0.2, l1: 0.95, k1: -1.75, l2: 1.05, k2: -1.8, lift: 0 },
  air: { torso: 0, head: 0.08, a1: -2.1, b1: -0.35, a2: 2.1, b2: 0.35, l1: -0.5, k1: -0.35, l2: 0.55, k2: -0.75, lift: 0 },
  win: { torso: 0.02, head: 0.05, a1: -2.05, b1: -0.4, a2: 2.05, b2: 0.4, l1: -0.3, k1: 0, l2: 0.3, k2: 0, lift: 0 },
  push: { torso: -0.72, head: 0.28, a1: 1.42, b1: 0.12, a2: 1.6, b2: 0.05, l1: -0.95, k1: -0.08, l2: 0.35, k2: -0.95, lift: 0 },
  sit: { torso: 0.08, head: 0.05, a1: -0.55, b1: 0.1, a2: 0.45, b2: 0.45, l1: 1.35, k1: -1.3, l2: 1.5, k2: -1.35, lift: 0 },
  wave: { torso: 0.05, head: 0.1, a1: -0.3, b1: -0.1, a2: 2.35, b2: 0.55, l1: -0.18, k1: 0, l2: 0.18, k2: 0, lift: 0 },
  touch: { torso: -0.1, head: -0.18, a1: -0.25, b1: -0.05, a2: 1.25, b2: 0.35, l1: -0.2, k1: 0, l2: 0.16, k2: -0.05, lift: 0 },
}

/* Yeriş: faza verilir, poza qayıdır */
export function walk(ph, { stride = 0.52, lean = -0.08, arm = 0.55 } = {}) {
  const s = Math.sin(ph)
  const c = Math.cos(ph)
  return {
    torso: lean, head: 0.02 + 0.04 * Math.sin(ph * 2),
    l1: stride * s, k1: -(0.1 + 0.85 * Math.max(0, c)),
    l2: -stride * s, k2: -(0.1 + 0.85 * Math.max(0, -c)),
    a1: -arm * s, b1: 0.45 + 0.2 * s, a2: arm * s, b2: 0.45 - 0.2 * s,
    lift: 0,
  }
}
export function run(ph) {
  const s = Math.sin(ph)
  const c = Math.cos(ph)
  return {
    torso: -0.26, head: 0.1 + 0.05 * Math.sin(ph * 2),
    l1: 0.12 + 0.88 * s, k1: -(0.25 + 1.35 * Math.max(0, c)),
    l2: 0.12 - 0.88 * s, k2: -(0.25 + 1.35 * Math.max(0, -c)),
    a1: -0.95 * s, b1: 1.35, a2: 0.95 * s, b2: 1.35,
    lift: 0.12 * Math.abs(c),
  }
}
/* Bizdən uzağa yeriş (arxadan görünüş) */
export function walkAway(ph) {
  const s = Math.sin(ph)
  return {
    torso: 0.05 * s, head: 0, a1: -0.28 - 0.1 * s, b1: -0.1, a2: 0.28 - 0.1 * s, b2: 0.1,
    l1: -0.13 - 0.25 * Math.max(0, s), k1: 0.45 * Math.max(0, s),
    l2: 0.13 + 0.25 * Math.max(0, -s), k2: -0.45 * Math.max(0, -s),
    lift: 0,
  }
}

const capsule = (r, len, cap = 10, radial = 24) => new THREE.CapsuleGeometry(r, len, cap, radial).translate(0, -len / 2, 0)

function solve(j, out) {
  const { torso, head, a1, b1, a2, b2, l1, k1, l2, k2 } = j
  const tx = -Math.sin(torso)
  const ty = Math.cos(torso)
  const arm = (a) => [Math.sin(a), -Math.cos(a)]
  out.hip = [0, 0]
  out.chest = [tx * LEN.torso, ty * LEN.torso]
  const sx = tx * LEN.torso * 0.9
  const sy = ty * LEN.torso * 0.9
  const h = torso + head
  const hr = RAD.head * 1.08
  out.head = [out.chest[0] - Math.sin(h) * hr, out.chest[1] + Math.cos(h) * hr]
  const limb = (x, y, a, b, u, v) => {
    const [ux, uy] = arm(a)
    const [vx, vy] = arm(a + b)
    const mid = [x + ux * u, y + uy * u]
    return [mid, [mid[0] + vx * v, mid[1] + vy * v]]
  }
  ;[out.elb1, out.hand1] = limb(sx, sy, a1, b1, LEN.uarm, LEN.farm)
  ;[out.elb2, out.hand2] = limb(sx, sy, a2, b2, LEN.uarm, LEN.farm)
  out.hip1 = [-0.05, 0]
  out.hip2 = [0.05, 0]
  ;[out.kne1, out.foot1] = limb(-0.05, 0, l1, k1, LEN.thigh, LEN.shin)
  ;[out.kne2, out.foot2] = limb(0.05, 0, l2, k2, LEN.thigh, LEN.shin)
  out.sh = [sx, sy]
  // Ən aşağı nöqtə yerə dəysin: ayaq heç vaxt sürüşmür
  out.ground =
    -Math.min(0, out.kne1[1], out.kne2[1], out.foot1[1], out.foot2[1], out.head[1]) + RAD.leg
  return out
}

/* [oynaq, bucaq funksiyası, uzunluq, radius, z] */
const PARTS = [
  ['sh', (j) => j.a1, LEN.uarm, RAD.arm, -0.26],
  ['elb1', (j) => j.a1 + j.b1, LEN.farm, RAD.arm, -0.26],
  ['hip1', (j) => j.l1, LEN.thigh, RAD.leg, -0.13],
  ['kne1', (j) => j.l1 + j.k1, LEN.shin, RAD.leg, -0.13],
  ['hip', (j) => j.torso + Math.PI, LEN.torso, RAD.torso, 0],
  ['hip2', (j) => j.l2, LEN.thigh, RAD.leg, 0.13],
  ['kne2', (j) => j.l2 + j.k2, LEN.shin, RAD.leg, 0.13],
  ['sh', (j) => j.a2, LEN.uarm, RAD.arm, 0.28],
  ['elb2', (j) => j.a2 + j.b2, LEN.farm, RAD.arm, 0.28],
]

const geo = {}
const partGeo = (r, len) => (geo[`${r.toFixed(3)}_${len}`] ??= capsule(r, len))
const headGeo = (r) => (geo[`h${r}`] ??= new THREE.SphereGeometry(r, 40, 28).scale(1, 1, 0.5))

export class Figure {
  /* z: hissələrin öz dərinliyi (PARTS sırası ilə), verilməyəndə PARTS-dakı işləyir */
  constructor({ color = C.white, clip = null, z = [] } = {}) {
    this.z = PARTS.map((p, i) => z[i] ?? p[4])
    this.root = new THREE.Group()
    this.body = new THREE.Group()
    this.root.add(this.body)
    this.mat = new THREE.MeshBasicMaterial({ color, clippingPlanes: clip })
    this.out = new THREE.MeshBasicMaterial({ color: '#0a0a0c', side: THREE.BackSide, clippingPlanes: clip })
    this.parts = PARTS.map(([, , len, r]) => {
      const m = new THREE.Mesh(partGeo(r, len), this.mat)
      const o = new THREE.Mesh(partGeo(r + OUT, len), this.out)
      m.add(o)
      this.body.add(m)
      return m
    })
    this.headMesh = new THREE.Mesh(headGeo(RAD.head), this.mat)
    this.headMesh.add(new THREE.Mesh(headGeo(RAD.head + OUT), this.out))
    this.body.add(this.headMesh)

    this.s = {}
    JOINTS.forEach((n) => (this.s[n] = new Spring(POSES.stand[n], 150, 0.52)))
    this.stretch = new Spring(0, 260, 0.36)
    this.j = {}
    this.p = {}
    this.breath = 1
    this.seed = Math.random() * 10
    this.update(0, 0)
  }

  pose(target, stiff = 150, z = 0.52) {
    for (const n of JOINTS) {
      const s = this.s[n]
      if (target[n] !== undefined) s.to = target[n]
      s.k = stiff
      s.z = z
    }
    return this
  }
  snap(target) {
    for (const n of JOINTS) if (target[n] !== undefined) this.s[n].snap(target[n])
    return this
  }
  hop(v = 3) {
    this.stretch.v += v
  }

  /* extra: poza üstünə gələn canlı əlavələr (nəfəs, baxış) */
  update(dt, t, extra) {
    const j = this.j
    for (const n of JOINTS) j[n] = this.s[n].step(dt)
    const b = Math.sin(t * 2.1 + this.seed) * this.breath
    j.torso += b * 0.012
    j.head += b * 0.02
    j.a1 -= b * 0.03
    j.a2 += b * 0.03
    if (extra) for (const n in extra) j[n] += extra[n]
    const p = solve(j, this.p)
    PARTS.forEach(([at, ang], i) => {
      const m = this.parts[i]
      m.position.set(p[at][0], p[at][1], this.z[i])
      m.rotation.z = ang(j)
    })
    this.headMesh.position.set(p.head[0], p.head[1], 0)
    this.body.position.y = p.ground + j.lift
    const s = this.stretch.step(dt) + b * 0.008
    this.body.scale.set(1 - s * 0.55, 1 + s, 1)
    this.body.position.y *= 1 + s
  }

  /* Əlin kök qrup daxilindəki yeri */
  hand(n, v = new THREE.Vector3()) {
    const h = this.p[`hand${n}`]
    return v.set(h[0], h[1] + this.body.position.y, n === 1 ? -0.26 : 0.28)
  }
}

/* Arxa plandakı bankalar üçün: bir pozanı yüngül, tək mesh-ə çevirir */
export function bake(pose) {
  const j = { ...POSES.stand, ...pose }
  const p = solve(j, {})
  const list = PARTS.map(([at, ang, len, r, z]) =>
    capsule(r, len, 3, 10).rotateZ(ang(j)).translate(p[at][0], p[at][1], z),
  )
  list.push(new THREE.SphereGeometry(RAD.head, 24, 12).scale(1, 1, 0.5).translate(p.head[0], p.head[1], 0))
  return mergeGeometries(list).translate(0, p.ground, 0)
}
