import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { timeline } from '../lib/timeline'
import { damp, lerp, smooth, inv, ramp } from '../lib/math'
import { play } from '../lib/sfx'
import { fog } from './materials'
import { SHOTS } from './shots'
import { Fx } from './fx'
import { createShelf } from './sets/shelf'
import { createBag } from './sets/bag'
import { createZero } from './sets/zero'
import { createStudio } from './sets/studio'
import { createSteps } from './sets/steps'
import { createToday } from './sets/today'
import { on } from '../lib/bus'
import { JARS, LABELS } from '../content'

const FOV = 30
const GLOW = 0.11
const isWide = matchMedia('(min-aspect-ratio: 5/4) and (min-width: 640px)') // = Tailwind "wide"
const PIXELS = 3.2e6 // kadr başına piksel büdcəsi
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
const NUM = ['x', 'y', 'z', 'ox', 'oy', 'yaw', 'pitch', 'roll', 'ld']

export async function createEngine(canvas) {
  // Banka möhürləri canvas-da çəkilir: şrift əvvəlcədən hazır olmalıdır
  await document.fonts.load('800 80px "League Spartan Variable"', JSON.stringify([LABELS, JARS]))

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  renderer.setClearColor(0x000000, 1)
  renderer.localClippingEnabled = true

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x000000, 10, 60)
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 400)
  const sun = new THREE.DirectionalLight(0xffffff, Math.PI * 0.62)
  sun.position.set(-0.6, 0.75, 1)
  scene.add(sun, new THREE.AmbientLight(0xffffff, Math.PI * 0.4))

  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, target)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), GLOW, 0.55, 0.45)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  const fx = new Fx(scene)
  let shake = 0
  const engine = {
    unitsPerPx: 0.01,
    shake: (v) => !reduced && (shake = Math.min(0.8, shake + v)),
    burst: (...a) => !reduced && fx.burst(...a),
    ring: (...a) => fx.ring(...a),
    sfx: play,
    pick(px, py, out) {
      // Paket səhnəsində kamera düz baxır: piksel → z=0 müstəvisi
      const W = window.innerWidth
      const H = window.innerHeight
      out.set((px / W) * 2 - 1, -(py / H) * 2 + 1, 0.5).unproject(camera).sub(camera.position)
      return out.multiplyScalar(-camera.position.z / out.z).add(camera.position)
    },
  }

  /* [set, haradan, haraya] : yalnız lazım olanda çəkilir */
  const sets = [
    [createShelf(engine), 'hook', -1, 'bag', 0],
    [createBag(engine), 'jars', 0.86, 'zero', -0.1],
    [createZero(engine), 'bag', 1, 'zero', 1],
    [createStudio(engine), 'zero', 1, 'pricing', -0.05],
    [createSteps(engine), 'pricing', -0.75, 'today', -0.05],
    [createToday(engine), 'pricing', 1.02, 'end', 2],
  ]
  sets.forEach(([s]) => scene.add(s.group))

  // Shader və teksturalar əvvəlcədən hazırlansın: səhnəyə ilk girişdə ilişmə olmasın
  renderer.setRenderTarget(target)
  renderer.compile(scene, camera)
  renderer.setRenderTarget(null)
  scene.traverse((o) => [].concat(o.material ?? []).forEach((m) => m.map && renderer.initTexture(m.map)))

  const vq = { wide: true, aspect: 1 }
  let keys = []
  let version = -1
  let dpr = 1

  const resolve = (s) => {
    const dh = (s.h ?? 5) / 2 / TAN
    const dw = (s.w ?? 0.1) / 2 / (TAN * vq.aspect)
    return {
      x: s.at[0], y: s.at[1], z: s.at[2],
      ox: s.ox ?? 0, oy: s.oy ?? 0, yaw: s.yaw ?? 0, pitch: s.pitch ?? 0, roll: s.roll ?? 0,
      ld: Math.log(s.cover ? Math.min(dh, dw) : Math.max(dh, dw)),
      cut: !!s.cut,
    }
  }
  const buildKeys = () => {
    keys = SHOTS.filter(([id]) => timeline.sections[id])
      .map(([id, q, wide, tall]) => ({ t: timeline.at(id, q), ...resolve(vq.wide ? wide : tall) }))
      .sort((a, b) => a.t - b.t)
    version = timeline.version
  }

  const size = () => {
    const W = window.innerWidth
    const H = window.innerHeight
    vq.aspect = W / H
    vq.wide = isWide.matches
    camera.aspect = vq.aspect
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(dpr)
    renderer.setSize(W, H, false)
    composer.setPixelRatio(dpr)
    composer.setSize(W, H)
    version = -1
  }
  dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(PIXELS / (window.innerWidth * window.innerHeight))))
  size()
  window.addEventListener('resize', size)

  const ptr = { x: 0, y: 0, tx: 0, ty: 0 }
  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    ptr.tx = (e.clientX / window.innerWidth) * 2 - 1
    ptr.ty = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  const offKnock = on('knock', () => sets[0][0].knock())

  const cur = {}
  const solveCamera = (dt, t) => {
    if (version !== timeline.version) buildKeys()
    if (!keys.length) return
    const y = timeline.sm
    let i = 0
    while (i < keys.length - 2 && y >= keys[i + 1].t) i++
    const a = keys[i]
    const b = keys[Math.min(i + 1, keys.length - 1)]
    const u = b.cut ? 0 : smooth(inv(y, a.t, b.t))
    const last = i === keys.length - 2 && y >= b.t
    NUM.forEach((n) => (cur[n] = last ? b[n] : lerp(a[n], b[n], u)))

    ptr.x = damp(ptr.x, ptr.tx, 4, dt)
    ptr.y = damp(ptr.y, ptr.ty, 4, dt)
    // Paket kartlarına bağlı səhnədə paralaks olmasın
    const p = timeline.q('pricing')
    const free = reduced ? 0 : 1 - ramp(p, -0.5, -0.3) * (1 - ramp(p, 1.05, 1.4))
    const yaw = cur.yaw + ptr.x * 0.07 * free + Math.sin(t * 0.45) * 0.012 * free
    const pitch = cur.pitch + ptr.y * 0.035 * free + Math.sin(t * 0.6) * 0.006 * free

    const d = Math.exp(cur.ld)
    const hh = d * TAN
    camera.rotation.set(-pitch, yaw, cur.roll, 'YXZ')
    camera.updateMatrixWorld()
    const e = camera.matrixWorld.elements
    const kx = -cur.ox * hh * vq.aspect
    const ky = -cur.oy * hh
    let sx = 0
    let sy = 0
    if (shake > 0.001) {
      const s = shake * shake * hh * 0.22
      sx = Math.sin(t * 71) * s
      sy = Math.sin(t * 83 + 1) * s
      shake *= Math.exp(-7 * dt)
    }
    camera.position.set(
      cur.x + e[8] * d + e[0] * (kx + sx) + e[4] * (ky + sy),
      cur.y + e[9] * d + e[1] * (kx + sx) + e[5] * (ky + sy),
      cur.z + e[10] * d + e[2] * (kx + sx) + e[6] * (ky + sy),
    )
    camera.updateMatrixWorld()
    fog.near.value = scene.fog.near = d * 1.02
    fog.far.value = scene.fog.far = d * 1.02 + 11.5
    engine.unitsPerPx = (hh * 2) / window.innerHeight
  }

  let t = 0
  let slow = 0
  let frames = 0
  const q = (id) => timeline.q(id)
  const tick = (dt) => {
    t += dt
    solveCamera(dt, t)
    const y = timeline.sm
    const ctx = { dt, t, q, vq, ptr, reduced }
    sets.forEach(([s, a, qa, b, qb]) => {
      const live = y >= timeline.at(a, qa) - 1 && y <= timeline.at(b, qb) + 1
      s.group.visible = live
      if (live) s.update(ctx)
    })
    fx.update(dt, camera)

    // Sarı kadrda parıltı rəngi yandırmasın
    const inSun = ramp(q('zero'), 0.72, 0.9) * (1 - ramp(q('reveal'), 1.35, 1.75))
    // Nəhəng ağ rəqəm və sarı kadr özü işıqdır, əlavə parıltı onları yandırır
    const big = ramp(q('zero'), -0.3, -0.05) * (1 - ramp(q('reveal'), 1.5, 1.9))
    bloom.strength = lerp(GLOW, 0.028, big) * (1 - inSun)
    composer.render(dt)

    // Zəif cihazda aydınlığı bir pillə azalt
    frames++
    if (frames > 90) slow = lerp(slow, dt, 0.04)
    if (frames > 210 && slow > 0.024 && dpr > 1) {
      dpr = Math.max(1, dpr - 0.35)
      size()
      frames = 0
      slow = 0
    }
  }
  timeline.listeners.add(tick)

  if (import.meta.env.DEV) window.__fitb = { engine, timeline, camera, renderer, scene, bloom, keys: () => keys, tick }

  return () => {
    timeline.listeners.delete(tick)
    window.removeEventListener('resize', size)
    window.removeEventListener('pointermove', onMove)
    offKnock()
    composer.dispose()
    renderer.dispose()
  }
}
