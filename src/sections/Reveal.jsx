import Scene from '../components/Scene'
import { useStep } from '../lib/timeline'
import { REVEAL } from '../content'

export default function Reveal() {
  const n = useStep('reveal', [0.08, 0.26, 0.44, 0.62, 0.8], 3)
  return (
    <Scene id="reveal" h={210} className="text-ink">
      <div className="absolute inset-x-5 top-[13svh] sm:inset-x-10 sm:top-[17svh]">
        <h2 className="heavy text-title">
          {REVEAL.title.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </h2>
        <p className="mt-5 max-w-[34ch] text-lead sm:mt-7">{REVEAL.lead}</p>
        <ol className="mt-6 max-w-[15rem] sm:mt-9">
          {REVEAL.beats.map((b, i) => (
            <li key={b} className={`heavy flex items-center gap-3 text-2xl leading-[1.22] tracking-[-0.035em] transition-opacity duration-200 sm:text-3xl ${i <= n ? '' : 'opacity-40'}`}>
              <svg viewBox="0 0 24 24" className="h-6 w-6 -translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path
                  d="M4 13l5.5 6L20 6"
                  strokeDasharray="30"
                  strokeDashoffset={i <= n ? 0 : 30}
                  className="transition-[stroke-dashoffset] duration-300"
                />
                {i > n && <path d="M12 12h.01" />}
              </svg>
              {b}
            </li>
          ))}
        </ol>
      </div>
    </Scene>
  )
}
