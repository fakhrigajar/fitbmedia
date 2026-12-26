import { useEffect, useMemo, useState } from 'react'
import Scene from '../components/Scene'
import { Rich, Words } from '../components/Rich'
import { TODAY } from '../content'
import { emit } from '../lib/bus'

/* Yazılan cümləni videodakı kimi 2–3 sözlük subtitrlərə bölür, ən uzun söz açar söz olur */
const upper = (s) => s.toLocaleUpperCase('en')
const chunk = (text) => {
  const words = upper(text).replace(/[“”"«»*]/g, '').split(/\s+/).filter(Boolean)
  const out = []
  for (let i = 0; i < words.length; i += 3) out.push(words.slice(i, i + 3))
  if (out.length > 1 && out.at(-1).length === 1) out.at(-1).unshift(out.at(-2).pop())
  return out.map((c) => {
    const key = c.reduce((a, b) => (b.length > a.length ? b : a))
    return c.map((w) => (w === key ? `*${w}*` : w)).join(' ')
  })
}

export default function Today({ line, setLine, onStart }) {
  const chunks = useMemo(() => chunk(line || TODAY.placeholder), [line])
  const [i, setI] = useState(0)

  useEffect(() => {
    if (line) return setI(chunks.length - 1) // yazarkən son hissə görünsün
    const t = setInterval(() => setI((n) => n + 1), 1300)
    return () => clearInterval(t)
  }, [chunks, line])
  useEffect(() => {
    if (!line) return
    const t = setTimeout(() => setI(0), 900)
    const loop = setInterval(() => setI((n) => n + 1), 1300)
    return () => {
      clearTimeout(t)
      clearInterval(loop)
    }
  }, [line])

  const shown = chunks[i % chunks.length]
  const submit = (e) => {
    e.preventDefault()
    emit('hook:done')
    setTimeout(onStart, 900)
  }

  return (
    <Scene id="today" h={150}>
      <form onSubmit={submit} className="absolute inset-x-5 bottom-[7svh] sm:inset-x-10 wide:bottom-auto wide:top-1/2 wide:w-[46vw] wide:max-w-[42rem] wide:-translate-y-1/2">
        <h2 className="heavy text-title">
          {TODAY.title.map((l) => (
            <span key={l} className="block">
              <Rich>{l}</Rich>
            </span>
          ))}
        </h2>
        <p className="mt-3 max-w-[34ch] text-lead text-paper/85 short:hidden sm:mt-5">{TODAY.lead}</p>

        <label className="mt-5 block short:mt-2 sm:mt-8">
          <span className="text-base text-paper/70">{TODAY.label}</span>
          <input
            value={line}
            maxLength={60}
            autoComplete="off"
            enterKeyHint="done"
            placeholder={TODAY.placeholder}
            onChange={(e) => {
              setLine(e.target.value)
              emit('hook:len', e.target.value.length)
            }}
            className="pointer-events-auto mt-1 block w-full rounded-none border-b-[3px] border-paper/50 bg-transparent pb-2 pt-2 text-xl font-semibold tracking-tight text-paper caret-sun outline-none transition-colors placeholder:text-paper/45 focus:border-sun sm:text-2xl"
          />
        </label>

        <p aria-hidden="true" className="heavy mt-5 flex min-h-[2em] short:mt-3 short:min-h-[1.5em] items-start text-[clamp(1.7rem,3.3vw,3.1rem)] leading-none tracking-[-0.04em] sm:mt-7">
          <span key={shown}>
            <Words>{shown}</Words>
          </span>
        </p>

        <button className="btn btn-sun mt-1 sm:mt-3">{TODAY.cta}</button>
      </form>
    </Scene>
  )
}
