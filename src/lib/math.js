export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const inv = (v, a, b) => clamp((v - a) / (b - a))
export const smooth = (t) => t * t * (3 - 2 * t)
export const ramp = (v, a, b) => smooth(inv(v, a, b))
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt))

/* Yay: hədəfi azca ötüb qayıdır. Saytdakı "overshoot" buradan gəlir. */
export class Spring {
  constructor(x = 0, k = 170, z = 0.5) {
    this.x = x
    this.to = x
    this.v = 0
    this.k = k
    this.z = z
  }
  step(dt) {
    const n = Math.max(1, Math.ceil(dt * 120))
    const h = dt / n
    const c = 2 * this.z * Math.sqrt(this.k)
    for (let i = 0; i < n; i++) {
      this.v += (this.k * (this.to - this.x) - c * this.v) * h
      this.x += this.v * h
    }
    return this.x
  }
  snap(x) {
    this.x = this.to = x
    this.v = 0
  }
}

/* Sabit "təsadüf": hər açılışda eyni kompozisiya */
export const seeded = (seed = 1) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
