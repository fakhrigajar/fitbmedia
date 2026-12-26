import { useEffect, useState } from 'react'
import { Rich } from '../components/Rich'
import { CURRENCY, PACKAGES, PRICING } from '../content'
import { emit, on } from '../lib/bus'

/* Başlıq yerdədir, kurslar pillə-pillə qalxır: çöp adam seçdiyin kartın üstünə tullanır */
const SKIN = [
  { card: 'bg-coal text-paper lg:min-h-[31rem]', btn: 'bg-paper text-ink hover:bg-sun', soft: 'text-paper/75', tick: '#FFC929' },
  { card: 'bg-sun text-ink lg:min-h-[41rem]', btn: 'bg-ink text-sun hover:bg-coal', soft: 'text-ink/80', tick: '#000' },
]

export default function Pricing({ onPick }) {
  const [active, setActive] = useState(0)
  useEffect(() => on('perched', setActive), [])
  const perch = (i) => () => emit('perch', i)

  return (
    <section data-scene="pricing" id="pricing" className="relative px-5 pb-28 pt-28 sm:px-10 sm:pb-36 lg:pt-40">
      <div className="mx-auto max-w-[88rem] lg:grid lg:grid-cols-[1fr_2.15fr] lg:gap-x-10">
        <div>
          <h2 className="heavy text-title">
            {PRICING.title.map((l) => (
              <span key={l} className="block">
                <Rich>{l}</Rich>
              </span>
            ))}
          </h2>
          <p className="mt-5 max-w-[26ch] text-lead text-paper/85">{PRICING.lead}</p>
        </div>

        <ol className="mt-36 grid items-end gap-x-2 gap-y-36 lg:mt-0 lg:grid-cols-2">
          {PACKAGES.map((p, i) => {
            const s = SKIN[i % SKIN.length]
            return (
              <li
                key={p.id}
                data-perch
                onPointerEnter={perch(i)}
                onFocus={perch(i)}
                className={`relative flex flex-col p-6 transition-transform duration-500 ease-pop sm:p-9 ${s.card} ${active === i ? '' : 'lg:translate-y-2'}`}
              >
                <h3 className="heavy text-[clamp(2.4rem,4vw,3.9rem)] leading-none tracking-[-0.05em]">{p.name}</h3>
                <p className={`mt-1 text-lg leading-snug ${s.soft}`}>{p.line}</p>
                <p className="heavy mt-6 flex items-start text-[clamp(5.5rem,10vw,10rem)] leading-[0.8] tracking-[-0.065em]">
                  <span className="mr-[0.06em] mt-[0.02em] text-[0.46em] leading-[0.8]">{CURRENCY}</span>
                  {p.price}
                </p>
                <ul className="mb-9 mt-8 space-y-2.5 text-lg leading-snug">
                  {p.items.map((x) => (
                    <li key={x} className="flex gap-3">
                      <svg viewBox="0 0 20 20" className="mt-[0.1rem] h-5 w-5 shrink-0" fill="none" stroke={s.tick} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 11l4.5 5L17 5" />
                      </svg>
                      {x}
                    </li>
                  ))}
                </ul>
                <button className={`btn mt-auto w-full ${s.btn}`} onClick={() => onPick(p.id)} aria-label={`${PRICING.cta}: ${p.name}, ${CURRENCY}${p.price}`}>
                  {PRICING.cta}
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
