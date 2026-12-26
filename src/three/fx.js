import * as THREE from 'three'
import { C, flat } from './materials'

/* Zərbə qırıqları və dalğa halqaları: bütün səhnələr üçün ortaq hovuz */
export class Fx {
  constructor(scene) {
    this.n = 180
    this.mesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 0.35),
      flat('#ffffff', { fog: false }),
      this.n,
    )
    this.mesh.frustumCulled = false
    this.p = Array.from({ length: this.n }, () => ({ life: 0 }))
    this.i = 0
    this.o = new THREE.Object3D()
    const col = new THREE.Color(C.white)
    for (let i = 0; i < this.n; i++) {
      this.o.scale.setScalar(0)
      this.o.updateMatrix()
      this.mesh.setMatrixAt(i, this.o.matrix)
      this.mesh.setColorAt(i, col)
    }
    scene.add(this.mesh)

    this.rings = Array.from({ length: 6 }, () => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.93, 1, 72),
        flat(C.white, { transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide }),
      )
      m.visible = false
      m.userData.life = 0
      scene.add(m)
      return m
    })
    this.r = 0
  }

  burst(x, y, z, { n = 26, colors = [C.white], speed = 6, dir = [0, 0.4], spread = 1, size = 0.13, floor = -1e9 } = {}) {
    for (let k = 0; k < n; k++) {
      const i = this.i++ % this.n
      const a = Math.random() * Math.PI * 2
      const v = speed * (0.35 + Math.random() * 0.75)
      Object.assign(this.p[i], {
        life: 1, x, y, z,
        vx: Math.cos(a) * v * spread + dir[0] * speed,
        vy: Math.sin(a) * v * spread + dir[1] * speed,
        vz: (Math.random() - 0.35) * v * 0.7,
        r: Math.random() * 6, vr: (Math.random() - 0.5) * 18,
        s: size * (0.4 + Math.random()), k: 0.75 + Math.random() * 0.5, floor,
      })
      this.mesh.setColorAt(i, new THREE.Color(colors[k % colors.length]))
    }
    this.mesh.instanceColor.needsUpdate = true
  }

  ring(x, y, z, { color = C.white, size = 2, flatten = 1, face = true } = {}) {
    const m = this.rings[this.r++ % this.rings.length]
    m.position.set(x, y, z)
    m.material.color.set(color)
    m.userData = { life: 1, size, flatten, face }
    m.visible = true
  }

  update(dt, cam) {
    let live = false
    this.p.forEach((p, i) => {
      if (p.life <= 0) return
      live = true
      p.life -= dt * p.k * 1.5
      p.vy -= 17 * dt
      p.vx *= 1 - 1.4 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      if (p.y < p.floor && p.vy < 0) {
        p.y = p.floor
        p.vy *= -0.42
        p.vx *= 0.7
      }
      p.r += p.vr * dt
      const s = Math.max(0, p.s * Math.min(1, p.life * 2.2))
      this.o.position.set(p.x, p.y, p.z)
      this.o.rotation.set(p.r * 0.5, p.r * 0.7, p.r)
      this.o.scale.setScalar(s)
      this.o.updateMatrix()
      this.mesh.setMatrixAt(i, this.o.matrix)
    })
    if (live) this.mesh.instanceMatrix.needsUpdate = true
    this.rings.forEach((m) => {
      if (!m.visible) return
      const u = m.userData
      u.life -= dt * 2.4
      if (u.life <= 0) {
        m.visible = false
        return
      }
      const e = 1 - Math.pow(u.life, 3)
      if (u.face) m.quaternion.copy(cam.quaternion)
      else m.rotation.set(0, 0, 0)
      m.scale.set(u.size * (0.15 + e), u.size * (0.15 + e) * u.flatten, 1)
      m.material.opacity = u.life * u.life * 0.85
    })
  }
}
