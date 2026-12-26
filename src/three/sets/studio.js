import * as THREE from 'three'
import { Spring, inv, ramp, lerp, smooth, clamp } from '../../lib/math'
import { C, flat, toon, textTexture } from '../materials'
import { Figure, POSES, walk, run } from '../figure'
import { LABELS } from '../../content'

export const STUDIO_Y = -100
export const FW = 4.5
export const FH = 8

const rounded = (w, h, r) => {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  return s
}
const frameLine = (w, h, r, t, mat) => {
  const s = rounded(w + t * 2, h + t * 2, r + t)
  s.holes.push(rounded(w, h, r))
  return new THREE.Mesh(new THREE.ShapeGeometry(s, 12), mat)
}
const plate = (lines, w, h, opts) => {
  const tex = textTexture(lines, { w: Math.round(w * 220), h: Math.round(h * 220), ...opts })
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), flat('#fff', { map: tex, transparent: true, depthWrite: false, fog: false }))
}

/* Yoxuş: blok yuxarı itələnir */
const A = { x: -2.6, y: -1.95 }
const B = { x: 1.2, y: -0.55 }
const ANG = Math.atan2(B.y - A.y, B.x - A.x)
const slopeY = (x) => A.y + ((x - A.x) * (B.y - A.y)) / (B.x - A.x)
const LOOP = 7.2
const DROP = 5.15 // zərbə anı: musiqi, blok və açar söz eyni saniyədə

/* 9:16 kadr altı qata ayrılır, sonda yenidən bir videoya yığılır */
export function createStudio(engine) {
  const g = new THREE.Group()
  g.position.y = STUDIO_Y
  const clip = [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), FW / 2),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), FW / 2),
    new THREE.Plane(new THREE.Vector3(0, 1, 0), FH / 2 - STUDIO_Y),
    new THREE.Plane(new THREE.Vector3(0, -1, 0), FH / 2 + STUDIO_Y),
  ]

  const screen = new THREE.Mesh(new THREE.ShapeGeometry(rounded(FW, FH, 0.22), 12), flat(C.sun, { fog: false }))
  screen.position.z = -0.02
  g.add(screen)
  const border = frameLine(FW, FH, 0.22, 0.05, flat(C.white, { fog: false }))
  g.add(border)

  // Təhlükəsiz sahə: 1080×1920 üzərində x 152–927, y 271–1648
  const sx = FW / 1080
  const safe = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(775 * sx, 1377 * sx)),
    new THREE.LineDashedMaterial({ color: C.sky, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0, fog: false }),
  )
  safe.computeLineDistances()
  safe.position.set((539.5 - 540) * sx, (960 - 959.5) * sx, 0.01)
  g.add(safe)

  // Qatların "boş kağızları": kənardan baxanda dərinlik görünsün
  const layer = (z) => {
    const l = new THREE.Group()
    l.userData.z = z
    const edge = frameLine(FW, FH, 0.22, 0.022, flat(C.white, { transparent: true, opacity: 0, fog: false, depthWrite: false }))
    l.userData.edge = edge
    l.add(edge)
    g.add(l)
    return l
  }
  const Ls = [0.35, 2.0, 1.15, 2.0, 2.9, 3.6].map(layer)

  // 1. Ssenari
  const script = LABELS.script.map(([tag, line], i, all) => {
    const col = i === 0 || i === all.length - 1 ? C.sun : C.white
    const row = new THREE.Group()
    const a = plate([tag], 3.7, 0.3, { color: C.sky, align: 'left', pad: 0, h: 60, w: 740, max: 46 })
    const b = plate([line], 3.7, 0.52, { color: col, align: 'left', pad: 0, w: 1110, h: 156, max: 104 })
    a.position.y = 0.32
    row.add(a, b)
    row.position.set(0, 2.55 - i * 1.18, 0)
    Ls[0].add(row)
    return { row, s: new Spring(0, 190, 0.5), mats: [a.material, b.material] }
  })

  // 3. Səhnə
  const hill = new THREE.Shape()
  hill.moveTo(A.x - 1, -FH)
  hill.lineTo(A.x - 1, slopeY(A.x - 1))
  hill.lineTo(B.x, B.y)
  hill.lineTo(B.x, -FH)
  const scene = new THREE.Group()
  Ls[2].add(scene)
  const hillM = new THREE.Mesh(new THREE.ShapeGeometry(hill), flat('#1d1d21', { clippingPlanes: clip, fog: false }))
  const len = Math.hypot(B.x - A.x + 1, B.y - slopeY(A.x - 1))
  const edgeM = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.07), flat(C.white, { clippingPlanes: clip, fog: false }))
  edgeM.position.set((A.x - 1 + B.x) / 2, (slopeY(A.x - 1) + B.y) / 2, 0.01)
  edgeM.rotation.z = ANG
  const cliff = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 8), flat(C.white, { clippingPlanes: clip, fog: false }))
  cliff.position.set(B.x - 0.03, B.y - 4, 0.01)
  scene.add(hillM, edgeM, cliff)
  const bs = 1.72
  const block = new THREE.Group()
  block.add(
    new THREE.Mesh(new THREE.BoxGeometry(bs, bs, 0.6), toon(C.fear, { clippingPlanes: clip, fog: false })),
    new THREE.Mesh(new THREE.BoxGeometry(bs + 0.08, bs + 0.08, 0.62), flat('#0a0a0c', { side: THREE.BackSide, clippingPlanes: clip, fog: false })),
  )
  const bl = plate([LABELS.block], bs * 0.94, bs * 0.5, { color: '#0a0a0c', pad: 14, w: 512, h: 270 })
  bl.material.clippingPlanes = clip
  bl.position.z = 0.32
  block.add(bl)
  scene.add(block)
  const sceneS = new Spring(0, 170, 0.45)

  // 2/4. Personaj və hərəkət
  const fig = new Figure({ clip })
  fig.mat.fog = fig.out.fog = false
  Ls[1].add(fig.root)
  const figS = new Spring(0, 200, 0.42)

  // Sarı kadrın içində qaçan qara siluet
  // Siluetdə omba bütöv görünsün: uzaq qol və ayaq dərinə, yaxın ayağın konturu gövdənin arxasına
  const runner = new Figure({ color: '#050505', z: [-0.55, -0.55, -0.4, -0.4] })
  ;[5, 6].forEach((i) => (runner.parts[i].children[0].position.z = -0.15))
  runner.mat.fog = runner.out.fog = false
  runner.out.color.set(C.sun)
  g.add(runner.root)

  // 5. Subtitrlər
  const caps = [
    { at: 0.5, end: 2.5 },
    { at: 2.5, end: 4.55 },
    { at: DROP, end: 6.9 },
  ].map((c, i) => {
    const [top, key] = LABELS.captions[i]
    c.tex = [...(top ? [[top, C.white]] : []), [key, C.sun]]
    const m = plate(c.tex, 3.9, 1.5, { w: 1170, h: 450, pad: 26, max: 230 })
    m.material.map = textTexture(c.tex, { w: 1170, h: 450, pad: 20, max: 235, lh: 0.92 })
    m.position.y = -2.62
    m.renderOrder = 9
    Ls[4].add(m)
    return { ...c, m, s: new Spring(0, 330, 0.42) }
  })
  const mark = plate(['FITBMEDIA'], 1.3, 0.2, { color: 'rgba(247,247,245,.45)', w: 420, h: 64, pad: 0, max: 60 })
  mark.position.y = -3.52
  Ls[4].add(mark)

  // 6. Səs dalğası
  const N = 34
  const bars = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 1), flat(C.sun, { fog: false }), N)
  bars.frustumCulled = false
  bars.position.y = -4.62
  Ls[5].add(bars)
  const o = new THREE.Object3D()
  const amp = new Float32Array(N)
  const soundS = new Spring(0, 120, 0.6)

  let loop = 0
  let blk = null
  let explode = 1

  return {
    group: g,
    update({ dt, t, q, vq, reduced }) {
      const rq = q('reveal')
      const sq = q('studio')
      const step = sq < -0.12 ? -1 : Math.min(6, Math.floor(clamp(sq, 0, 0.9999) * 7))
      const alive = step >= 3

      // Sarı ekran sönüb qara kadra çevrilir
      const off = ramp(rq, 1.4, 1.82)
      screen.material.color.set(C.sun).lerp(new THREE.Color('#070708'), off)
      border.visible = off > 0.02

      runner.root.visible = off < 0.9
      if (runner.root.visible) {
        runner.pose(run(t * (reduced ? 0 : 10.5)), 900, 1)
        const w = vq.wide
        runner.root.scale.setScalar((w ? 0.62 : 0.72) * (1 - smooth(inv(off, 0.2, 0.9))))
        runner.root.position.set(w ? 1.22 + Math.sin(t * 0.8) * 0.06 : 0.3 + Math.sin(t * 0.8) * 0.1, w ? -0.86 : -2.9, 0.4)
        runner.update(dt, t)
      }

      safe.material.opacity = 0.55 * off * (step >= 6 ? 0 : 1)

      // Qatların aralanması
      const target = step >= 6 ? 0.1 : step < 0 ? 0.25 : 1
      explode = lerp(explode, target, 1 - Math.exp(-5 * dt))
      Ls.forEach((l, i) => {
        l.position.z = l.userData.z * explode + 0.02 * i
        const on = step === i || (i === 3 && step === 3)
        const e = l.userData.edge.material
        e.opacity = lerp(e.opacity, on ? 0.9 : step > i && step < 6 ? 0.14 : 0, 1 - Math.exp(-8 * dt))
        e.color.set(on ? C.sun : C.white)
      })

      // Ssenari
      const showScript = step >= 0 ? 1 : 0
      const local = clamp(sq, 0, 1) * 7
      script.forEach((r, i) => {
        r.s.to = showScript && (step > 0 || local > 0.05 + i * 0.13) ? 1 : 0
        const s = Math.max(0, r.s.step(dt))
        r.row.scale.setScalar(0.6 + 0.4 * s)
        r.row.position.x = (1 - s) * -0.6
        const dim = step <= 0 ? 1 : step === 1 ? 0.1 : 0
        r.mats.forEach((m) => (m.opacity = lerp(m.opacity, Math.min(1, s) * dim, 1 - Math.exp(-9 * dt))))
      })

      // Səhnə
      sceneS.to = step >= 2 ? 1 : 0
      const ss = sceneS.step(dt)
      scene.visible = ss > 0.01
      scene.position.y = (1 - ss) * -4.5

      // Dövr: itələ, güc yığ, vur, qalib gəl
      const was = loop
      if (alive && !reduced) loop = (loop + dt) % LOOP
      else loop = 2.2
      if (loop < was) {
        blk = null
        fig.snap(POSES.push)
        figS.x = 0.2
      }
      const u = inv(loop, 0.35, 4.5)
      const slip = 0.05 * Math.sin(u * Math.PI * 7) * (1 - u)
      const xb = lerp(-0.7, 0.52, clamp(u + slip))
      const wind = ramp(loop, 4.5, 5.0)
      const xf0 = xb - 1.24

      if (loop < DROP) {
        const n = bs / 2
        block.position.set(xb - Math.sin(ANG) * n, slopeY(xb) + Math.cos(ANG) * n, 0)
        block.rotation.z = ANG
        block.scale.setScalar(alive ? Math.min(1, 0.3 + inv(loop, 0, 0.18) * 0.7) : 1)
      } else {
        if (!blk) {
          blk = { vx: 3.4, vy: 2.4, vr: -2.4 }
          if (step >= 3 && step <= 6 && sq < 1.1) {
            if (step >= 5) {
              engine.shake(0.22)
              engine.sfx('drop')
            }
          }
          fig.hop(3)
        }
        blk.vy -= 15 * dt
        block.position.x += blk.vx * dt
        block.position.y += blk.vy * dt
        block.rotation.z += blk.vr * dt
      }

      // Fiqur
      figS.to = step >= 1 ? 1 : 0
      const fs = Math.max(0.0001, figS.step(dt))
      fig.root.visible = fs > 0.01
      if (step <= 1) {
        // Üz yoxdur: qorxu, çiyin çəkmə, qürur yalnız bədənlə
        const moods = [POSES.cower, POSES.shrug, POSES.proud]
        const m = reduced ? 2 : Math.floor((t * 0.62) % 3)
        const shiver = m === 0 ? Math.sin(t * 42) * 0.018 : 0
        fig.breath = 1
        fig.pose(moods[m], 170, 0.4)
        fig.root.position.set(shiver, -1.75, 0)
        fig.root.scale.setScalar(1.45 * fs)
      } else {
        const sc = 1.02
        let x = xf0
        if (!alive) {
          fig.breath = 0
          fig.pose(POSES.push, 170, 0.6)
        } else {
          fig.breath = 1
          if (loop < 4.5) {
            const ph = u * 26
            const w = walk(ph, { stride: 0.42 })
            fig.pose({ ...w, torso: -0.62 + 0.05 * Math.sin(ph * 2), head: 0.2, l1: w.l1 - 0.3, l2: w.l2 - 0.3, a1: 1.35, b1: 0.15, a2: 1.5, b2: 0.05 }, 420, 0.8)
          } else if (loop < DROP - 0.04) {
            x -= 0.3 * wind
            fig.pose({ ...POSES.crouch, a1: 0.9, b1: 1.3, a2: 1.0, b2: 1.3 }, 220, 0.6)
          } else if (loop < DROP + 0.32) {
            x += 0.3
            fig.pose({ ...POSES.push, a1: 1.6, a2: 1.75 }, 900, 0.5)
          } else {
            x += 0.24
            fig.pose(POSES.win, 180, 0.34)
          }
        }
        fig.root.position.x = lerp(fig.root.position.x, x, 1 - Math.exp(-14 * dt))
        fig.root.position.y = slopeY(fig.root.position.x) + 0.02
        const cur = lerp(fig.root.scale.x, sc * Math.min(fs, 1.15), 1 - Math.exp(-12 * dt))
        fig.root.scale.setScalar(cur)
      }
      fig.update(dt, t)

      // Subtitrlər
      caps.forEach((c) => {
        c.s.to = step >= 4 && ((loop >= c.at && loop < c.end) || (reduced && c.at < 1)) ? 1 : 0
        if (!c.s.to) c.s.snap(0)
        const s = c.s.step(dt)
        c.m.visible = s > 0.01
        c.m.scale.setScalar(Math.max(0.001, 0.55 + 0.45 * s))
        c.m.material.opacity = Math.min(1, s * 2)
      })
      mark.visible = step >= 4

      // Səs: açar cümlədən əvvəl sükut, sonra zərbə
      soundS.to = step >= 5 ? 1 : 0
      const sv = Math.max(0, soundS.step(dt))
      bars.visible = sv > 0.01
      const beat = Math.pow(1 - ((loop * 2.3) % 1), 2.2)
      const env = loop > 4.45 && loop < DROP ? 0.03 : loop >= DROP ? 1.35 * Math.exp(-(loop - DROP) * 0.7) + 0.35 * beat : 0.3 + 0.5 * beat
      for (let i = 0; i < N; i++) {
        const m = 1 - Math.abs(i / (N - 1) - 0.5) * 1.5
        const n = 0.55 + 0.45 * Math.sin(i * 1.9 + t * 13) * Math.sin(i * 0.7 - t * 8)
        amp[i] = lerp(amp[i], Math.max(0.05, env * m * n * 1.15), 1 - Math.exp(-22 * dt))
        o.position.set((i / (N - 1) - 0.5) * (FW - 0.1), 0, 0)
        o.scale.set(1, amp[i] * sv + 0.001, 1)
        o.updateMatrix()
        bars.setMatrixAt(i, o.matrix)
      }
      bars.instanceMatrix.needsUpdate = true
    },
  }
}
