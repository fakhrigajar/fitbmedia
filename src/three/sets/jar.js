import * as THREE from 'three'
import { C, glass, toon, outline, textTexture, flat } from '../materials'

export const JAR_R = 1.18
export const JAR_H = 3.3

const v = (x, y) => new THREE.Vector2(x, y)
const arc = (cx, cy, r, a0, a1, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n
    return v(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  })

const glassShape = (n) => [
  v(0.001, 0.0),
  ...arc(JAR_R - 0.16, 0.16, 0.16, -Math.PI / 2, 0, n),
  v(JAR_R, 1.2),
  ...arc(JAR_R - 0.34, 2.5, 0.34, 0, Math.PI * 0.42, n),
  v(0.9, 2.95),
  v(0.88, 3.05),
  v(0.88, JAR_H - 0.05),
]
export const glassGeo = new THREE.LatheGeometry(glassShape(8), 56)
export const glassGeoFar = new THREE.LatheGeometry(glassShape(4), 30) // arxa rəflər

const lidShape = (g = 0) => [
  v(0.001, -g),
  v(0.94 + g, -g),
  ...arc(0.92 + g, 0.06, 0.06, -Math.PI / 2, 0, 4),
  ...arc(0.9 + g, 0.3 + g, 0.08, 0, Math.PI / 2, 5),
  v(0.001, 0.38 + g),
]
export const lidGeo = new THREE.LatheGeometry(lidShape(), 48)
export const lidGeoFar = new THREE.LatheGeometry(lidShape(), 24)
const lidOut = new THREE.LatheGeometry(lidShape(0.04), 48)

const plate = (r, h, arcLen) =>
  new THREE.CylinderGeometry(r, r, h, 24, 1, true, -arcLen / 2, arcLen)
export const labelGeo = plate(JAR_R + 0.025, 1.0, 1.95)

/* Möhür: qırmızı çərçivə, qırmızı mətn */
export const stampTexture = (lines, color = C.fear) =>
  textTexture(lines, { w: 1024, h: 444, color, bg: 'rgba(8,8,10,.9)', border: color, line: 16, pad: 74, radius: 30, lh: 0.94 })

export function makeJar({ stamp, color = C.fear, lid = C.sun, power = 1 } = {}) {
  const g = new THREE.Group()
  const body = new THREE.Group() // yırğalanma üçün
  g.add(body)

  const gl = new THREE.Mesh(glassGeo, glass(C.white, power))
  gl.renderOrder = 5
  body.add(gl)

  const lidG = new THREE.Group()
  lidG.position.y = JAR_H - 0.12
  const lidM = new THREE.Mesh(lidGeo, toon(lid))
  lidG.add(lidM, new THREE.Mesh(lidOut, outline()))
  for (let i = 0; i < 2; i++) {
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.985, 0.012, 6, 64), flat('#0a0a0c'))
    ridge.rotation.x = Math.PI / 2
    ridge.position.y = 0.12 + i * 0.1
    lidG.add(ridge)
  }
  body.add(lidG)

  const label = new THREE.Mesh(labelGeo, flat('#ffffff', { map: stampTexture(stamp, color), transparent: true }))
  label.position.y = 0.82
  label.rotation.z = 0.035
  label.renderOrder = 6
  body.add(label)

  g.userData = { body, lid: lidG, lidM, label, glass: gl }
  return g
}
