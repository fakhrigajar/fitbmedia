/* Səs effektləri fayl deyil, WebAudio ilə yerində yaranır. Susmuş halda başlayır. */
let ctx = null
let out = null
let noise = null
export let enabled = false

export function setSound(v) {
  enabled = v
  if (!v) return
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    const comp = ctx.createDynamicsCompressor()
    out = ctx.createGain()
    out.gain.value = 0.55
    out.connect(comp).connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  ctx.resume()
  play('pop')
}

const env = (peak, at, dec) => {
  const g = ctx.createGain()
  const t = ctx.currentTime
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + at)
  g.gain.exponentialRampToValueAtTime(0.0001, t + at + dec)
  g.connect(out)
  return g
}
const tone = (f0, f1, dec, peak = 0.8, type = 'sine', at = 0.004) => {
  const o = ctx.createOscillator()
  const t = ctx.currentTime
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + dec)
  o.connect(env(peak, at, dec))
  o.start(t)
  o.stop(t + dec + 0.1)
}
const hiss = (type, f0, f1, dec, peak = 0.4, at = 0.004, Q = 1) => {
  const s = ctx.createBufferSource()
  const f = ctx.createBiquadFilter()
  const t = ctx.currentTime
  s.buffer = noise
  f.type = type
  f.Q.value = Q
  f.frequency.setValueAtTime(f0, t)
  f.frequency.exponentialRampToValueAtTime(f1, t + at + dec)
  s.connect(f).connect(env(peak, at, dec))
  s.start(t, Math.random() * 0.4)
  s.stop(t + at + dec + 0.1)
}

const bank = {
  punch: () => (tone(170, 46, 0.24, 1), hiss('lowpass', 2600, 300, 0.12, 0.6)),
  thud: () => (tone(110, 30, 0.7, 1), hiss('lowpass', 900, 90, 0.35, 0.7)),
  drop: () => (tone(82, 34, 1.1, 1), hiss('lowpass', 1800, 120, 0.3, 0.5)),
  snap: () => (hiss('highpass', 3200, 6000, 0.09, 0.5), tone(2300, 900, 0.12, 0.2, 'triangle')),
  glass: () => (tone(1850, 1790, 0.32, 0.14), tone(2960, 2900, 0.2, 0.07)),
  whoosh: () => hiss('bandpass', 420, 1700, 0.2, 0.42, 0.14, 1.4),
  step: () => (tone(210, 90, 0.09, 0.5), hiss('lowpass', 1400, 400, 0.05, 0.25)),
  pop: () => tone(380, 820, 0.09, 0.35),
}
export function play(name) {
  if (enabled && ctx?.state === 'running') bank[name]?.()
}
