import * as THREE from 'three'

export const C = {
  white: '#F7F7F5',
  sun: '#FFC929',
  fear: '#FF453D',
  grow: '#3DD16B',
  sky: '#80B3FF',
  coal: '#17171a',
  steel: '#3a3a40',
}

/* Duman bütün materiallar üçün ortaqdır; kamera uzaqlaşanda mühərrik yeniləyir */
export const fog = { near: { value: 10 }, far: { value: 60 } }

const steps = new THREE.DataTexture(new Uint8Array([90, 175, 255]), 3, 1, THREE.RedFormat)
steps.minFilter = steps.magFilter = THREE.NearestFilter
steps.needsUpdate = true

/* Kəskin kölgəli "çizgi" materialı */
export const toon = (color, opts = {}) => new THREE.MeshToonMaterial({ color, gradientMap: steps, ...opts })
export const flat = (color, opts = {}) => new THREE.MeshBasicMaterial({ color, ...opts })
export const outline = (opts = {}) => flat('#0a0a0c', { side: THREE.BackSide, ...opts })

export const glass = (tint = C.white, power = 1) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTint: { value: new THREE.Color(tint) },
      uPower: { value: power },
      uNear: fog.near,
      uFar: fog.far,
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vY; varying float vD;
      void main() {
        vec4 p = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
          n = mat3(instanceMatrix) * n;
        #endif
        vec4 mv = modelViewMatrix * p;
        vN = normalize(normalMatrix * n);
        vV = normalize(-mv.xyz);
        vY = position.y;
        vD = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTint; uniform float uPower; uniform float uNear; uniform float uFar;
      varying vec3 vN; varying vec3 vV; varying float vY; varying float vD;
      float band(float x, float a, float b, float s) { return smoothstep(a - s, a, x) * (1.0 - smoothstep(b, b + s, x)); }
      void main() {
        vec3 n = normalize(vN);
        float rim = pow(max(0.0, 1.0 - abs(dot(n, normalize(vV)))), 2.6);
        float front = gl_FrontFacing ? 1.0 : 0.45;
        float shine = 0.0;
        if (gl_FrontFacing) {
          shine += 0.2 * band(n.x, -0.80, -0.66, 0.012) * band(vY, 0.42, 2.55, 0.03);
          shine += 0.13 * band(n.x, -0.60, -0.56, 0.012) * band(vY, 0.9, 2.3, 0.03);
          shine += 0.1 * band(n.x, 0.74, 0.80, 0.012) * band(vY, 0.5, 2.0, 0.03);
        }
        vec3 c = uTint * (rim * 0.5 * front + 0.012) + vec3(shine);
        float f = 1.0 - smoothstep(uNear, uFar, vD);
        gl_FragColor = vec4(c * f * uPower, 1.0);
      }`,
  })

const FONT = '"League Spartan Variable", system-ui, sans-serif'

/* Mətn → tekstura. lines: ['SƏTİR', ['SƏTİR', rəng]] */
export function textTexture(lines, opts = {}) {
  const { w = 1024, h = 512, color = C.white, bg = null, border = null, pad = 60, align = 'center', max = 900, weight = 800, lh = 0.98 } = opts
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')
  if (bg) {
    x.fillStyle = bg
    x.beginPath()
    x.roundRect(border ? 10 : 0, border ? 10 : 0, w - (border ? 20 : 0), h - (border ? 20 : 0), opts.radius ?? 36)
    x.fill()
  }
  if (border) {
    x.strokeStyle = border
    x.lineWidth = opts.line ?? 18
    x.beginPath()
    x.roundRect(24, 24, w - 48, h - 48, opts.radius ?? 36)
    x.stroke()
  }
  const rows = lines.map((l) => (Array.isArray(l) ? l : [l, color]))
  let size = Math.min(max, (h - pad * 2) / (rows.length * lh))
  const set = () => {
    x.font = `${weight} ${size}px ${FONT}`
    x.letterSpacing = `${-size * 0.035}px`
  }
  set()
  const widest = Math.max(...rows.map(([s]) => x.measureText(s).width))
  if (widest > w - pad * 2) {
    size *= (w - pad * 2) / widest
    set()
  }
  x.textAlign = align
  x.textBaseline = 'alphabetic'
  const cap = size * 0.66
  const top = h / 2 - ((rows.length - 1) * size * lh + cap) / 2 + cap
  rows.forEach(([s, col], i) => {
    x.fillStyle = col
    x.fillText(s, align === 'center' ? w / 2 : pad, top + i * size * lh)
  })
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.userData = { size }
  return tex
}

/* Uclara doğru sönən yer xətti */
let lineTex
export function groundLine(width, opacity = 0.7, color = C.white) {
  if (!lineTex) {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 4
    const x = c.getContext('2d')
    const g = x.createLinearGradient(0, 0, 512, 0)
    g.addColorStop(0, 'rgba(255,255,255,0)')
    g.addColorStop(0.3, 'rgba(255,255,255,1)')
    g.addColorStop(0.7, 'rgba(255,255,255,1)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = g
    x.fillRect(0, 0, 512, 4)
    lineTex = new THREE.CanvasTexture(c)
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, 0.045),
    flat(color, { map: lineTex, transparent: true, opacity, depthWrite: false }),
  )
  m.position.y = -0.03
  return m
}

/* Yumşaq işıq ləkəsi */
let glowTex
export function glow(size, color = C.white, opacity = 0.3) {
  if (!glowTex) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128)
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, 2.4)})`)
    x.fillStyle = g
    x.fillRect(0, 0, 256, 256)
    glowTex = new THREE.CanvasTexture(c)
  }
  return new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    flat(color, { map: glowTex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }),
  )
}
