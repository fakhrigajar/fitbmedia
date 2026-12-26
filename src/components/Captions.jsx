import { useStep } from '../lib/timeline'
import { Words, plain } from './Rich'

/* Kadrın aşağısında videodakı kimi subtitr. Altında solğun FITBMEDIA. */
export default function Captions({ id, lines, marks, until }) {
  const i = useStep(id, marks, until)
  return (
    <>
      <p className="sr-only">{lines.map(plain).join(' ')}</p>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[11svh] flex flex-col items-center px-5 text-center">
        <p className="heavy flex min-h-[2em] max-w-[13ch] items-end justify-center text-caption [text-shadow:0_0_28px_#000,0_2px_10px_#000] sm:max-w-[17ch]">
          {i >= 0 && (
            <span key={i} className="text-balance">
              <Words>{lines[i]}</Words>
            </span>
          )}
        </p>
        <span className={`heavy mt-3 text-sm tracking-tight transition-opacity duration-300 ${i >= 0 ? 'opacity-40' : 'opacity-0'}`}>FITBMEDIA</span>
      </div>
    </>
  )
}
