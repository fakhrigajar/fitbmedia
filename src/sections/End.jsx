import { Rich } from '../components/Rich'
import { END } from '../content'

export default function End({ onStart }) {
  return (
    <section data-scene="end" id="end" className="pointer-events-none relative flex min-h-[100svh] flex-col justify-end overflow-hidden px-5 pb-6 pt-[46svh] sm:px-10 wide:pt-24">
      <h2 className="heavy text-title">
        {END.question.map((l) => (
          <span key={l} className="block">
            <Rich>{l}</Rich>
          </span>
        ))}
      </h2>
      <div className="mt-6 sm:mt-8">
        <button className="btn btn-sun" onClick={onStart}>
          {END.cta}
        </button>
      </div>
      {/* Son kart: böyük FITBMEDIA */}
      <p className="heavy -mb-[0.06em] mt-10 whitespace-nowrap text-[20.6vw] leading-[0.86] tracking-[-0.06em] sm:mt-12 sm:text-[21.7vw]">
        <span className="text-sun">FITB</span>MEDIA
      </p>
    </section>
  )
}
