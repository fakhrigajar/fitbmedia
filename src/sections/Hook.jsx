import Scene from '../components/Scene'
import Arrow from '../components/Arrow'
import { Words, plain } from '../components/Rich'
import { HOOK } from '../content'
import { goTo } from '../lib/timeline'
import { emit } from '../lib/bus'

export default function Hook() {
  return (
    <Scene id="hook" h={150}>
      {/* Bankanı döyəcləmək olar */}
      <button
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => emit('knock')}
        className="pointer-events-auto absolute left-[18%] right-[18%] top-[12%] h-[44%] cursor-pointer wide:left-[56%] wide:right-[10%] wide:h-[74%]"
      />
      {/* Mətnin altında rəflər sakitləşsin */}
      <div className="absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-ink via-ink/90 to-transparent wide:inset-y-0 wide:right-auto wide:h-full wide:w-[52%] wide:bg-gradient-to-r wide:via-ink/85" />
      <div className="absolute inset-x-5 bottom-[10svh] short:bottom-[8svh] sm:inset-x-10 wide:bottom-[13svh]">
        <h1 className="heavy text-title" aria-label={HOOK.title.map(plain).join(' ')}>
          {HOOK.title.map((l, i) => (
            <span key={l} aria-hidden="true" className="block">
              <Words delay={2 + i * 2.4}>{l}</Words>
            </span>
          ))}
        </h1>
        <p className="mt-4 max-w-[33ch] text-lead text-paper/85 short:mt-2 short:text-base short:leading-snug sm:mt-6">{HOOK.lead}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3 short:mt-3 short:gap-2 sm:mt-8">
          <button className="btn btn-sun" onClick={() => goTo('pricing')}>
            {HOOK.cta}
          </button>
          <button className="btn btn-line" onClick={() => goTo('jars', 0.06)}>
            {HOOK.alt}
            <Arrow className="h-4 w-4 -translate-y-0.5" />
          </button>
        </div>
      </div>
    </Scene>
  )
}
