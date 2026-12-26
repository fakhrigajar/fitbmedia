import Scene from '../components/Scene'
import { Words } from '../components/Rich'
import { goTo, useStep } from '../lib/timeline'
import { STUDIO } from '../content'

const marks = STUDIO.steps.map((_, i) => i / 7).concat(6 / 7)

export default function Studio() {
  const step = Math.max(0, useStep('studio', marks, 2))
  const cur = STUDIO.steps[step]

  return (
    <Scene id="studio" h={620}>
      <div className="absolute inset-x-5 bottom-[8svh] sm:inset-x-10 wide:bottom-auto wide:top-1/2 wide:w-[44vw] wide:max-w-[40rem] wide:-translate-y-1/2">
        <h2 className="heavy text-xl leading-tight tracking-[-0.03em] sm:text-3xl">{STUDIO.title}</h2>

        {/* Geniş ekran: altı qat siyahı kimi, aktiv olan açılır */}
        <ol className="mt-8 hidden wide:block">
          {STUDIO.steps.map((s, i) => (
            <li key={s.name}>
              <button
                onClick={() => goTo('studio', (i + 0.5) / 7)}
                aria-current={i === step ? 'step' : undefined}
                className={`heavy pointer-events-auto block origin-left text-left leading-[1.02] tracking-[-0.045em] transition-all duration-300 ${
                  i === step ? 'text-[clamp(2.6rem,4.6vw,4.5rem)] text-sun' : 'text-[clamp(1.4rem,2.1vw,2rem)] text-paper/40 hover:text-paper'
                } ${step === 6 ? '!text-paper' : ''}`}
              >
                {s.name}
              </button>
              <div className={`grid transition-[grid-template-rows,opacity] duration-300 ${i === step ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <div className="overflow-hidden">
                  <Detail s={s} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        {step === 6 && <Done className="mt-6 hidden wide:block" />}

        {/* Telefon: yalnız aktiv qat */}
        <div className="mt-3 min-h-[12.5rem] short:min-h-[11.5rem] wide:hidden">
          {cur ? (
            <div key={cur.name}>
              <p className="heavy text-title text-sun">
                <Words>{cur.name}</Words>
              </p>
              <Detail s={cur} />
            </div>
          ) : (
            <Done />
          )}
        </div>
      </div>
    </Scene>
  )
}

function Detail({ s }) {
  return (
    <div className="pb-5 pt-1">
      <p className="max-w-[36ch] text-lead text-paper/90">{s.text}</p>
      <p className="mt-3 flex items-baseline gap-2">
        <span className="heavy text-4xl leading-none tracking-[-0.045em] sm:text-5xl">{s.fact}</span>
        <span className="text-lg text-paper/70">{s.unit}</span>
      </p>
    </div>
  )
}

function Done({ className = '' }) {
  return (
    <div className={className}>
      <p className="heavy text-title">
        <Words>{STUDIO.done}</Words>
      </p>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-lead text-paper/80">
        {STUDIO.spec.map((x) => (
          <span key={x} className="whitespace-nowrap">
            {x}
          </span>
        ))}
      </p>
    </div>
  )
}
