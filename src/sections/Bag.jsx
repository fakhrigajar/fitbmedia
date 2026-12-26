import { useEffect, useState } from 'react'
import Scene from '../components/Scene'
import { Rich, Words } from '../components/Rich'
import { BAG } from '../content'
import { emit, on } from '../lib/bus'

export default function Bag() {
  const [hits, setHits] = useState(0)
  useEffect(() => on('bag:hits', setHits), [])
  const total = BAG.excuses.length
  const done = hits >= total
  const punch = () => emit('bag:punch')

  return (
    <Scene id="bag" h={190}>
      <button
        tabIndex={-1}
        aria-hidden="true"
        onClick={punch}
        className="pointer-events-auto absolute inset-x-[10%] top-[8%] h-[40%] cursor-pointer wide:left-[52%] wide:right-[4%] wide:h-[78%]"
      />
      <div className="absolute inset-x-5 bottom-[8svh] short:bottom-[6.5svh] sm:inset-x-10 wide:bottom-auto wide:top-1/2 wide:max-w-[34rem] wide:-translate-y-1/2">
        <h2 className="heavy text-title">
          {done ? (
            <span key="done">
              <Words>{BAG.done}</Words>
            </span>
          ) : (
            BAG.title.map((l) => (
              <span key={l} className="block">
                <Rich>{l}</Rich>
              </span>
            ))
          )}
        </h2>

        <ol className="mt-4 space-y-0.5 short:mt-2 short:space-y-0 sm:mt-7 sm:space-y-1.5">
          {BAG.excuses.map(([q], i) => (
            <li
              key={q}
              className={`heavy text-xl leading-tight tracking-[-0.03em] transition-colors duration-300 sm:text-[1.7rem] ${
                i < hits ? 'text-paper/35' : i === hits ? 'text-fear' : 'text-fear/55'
              }`}
            >
              <span className="strike" data-on={i < hits}>
                {q}
              </span>
            </li>
          ))}
        </ol>

        <p aria-live="polite" className="mt-4 min-h-[4.2em] max-w-[34ch] text-lead sm:mt-6 short:mt-2 short:min-h-[3.6em] short:text-base short:leading-tight">
          <span key={hits} className={hits ? 'word !whitespace-normal' : 'text-paper/85'} style={{ '--i': 0 }}>
            {hits ? BAG.excuses[hits - 1][1] : BAG.lead}
          </span>
        </p>

        {done ? (
          <button className="btn btn-line" onClick={() => emit('bag:reset')}>
            {BAG.again}
          </button>
        ) : (
          <button className="btn bg-fear !px-10 !text-2xl text-ink hover:bg-paper" onClick={punch}>
            {BAG.punch}
          </button>
        )}
      </div>
    </Scene>
  )
}
