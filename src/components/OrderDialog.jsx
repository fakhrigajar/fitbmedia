import { useEffect, useRef, useState } from 'react'
import { CONTACT, CURRENCY, PACKAGES } from '../content'

// "@ad", "ad" və ya profil linki: hamısı işləyir
const insta = CONTACT.instagram.trim().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, '').replace(/^@|[/?].*$/g, '')

export default function OrderDialog({ id, setId, line, onClose }) {
  const ref = useRef(null)
  const msg = useRef(null)
  const [copied, setCopied] = useState(false)
  const pkg = PACKAGES.find((p) => p.id === id)

  useEffect(() => {
    const d = ref.current
    if (id && !d.open) d.showModal()
    if (!id && d.open) d.close()
    setCopied(false)
  }, [id])

  const text = pkg
    ? `Hi! I want the FITBMEDIA ${pkg.name} course (${CURRENCY}${pkg.price}).${line.trim() ? ` My first line: “${line.trim()}”` : ''}`
    : ''
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Instagram/TikTok daxili brauzerində clipboard bağlı ola bilər: mətni seçib köhnə üsulla kopyala
      getSelection().selectAllChildren(msg.current)
      if (!document.execCommand('copy')) return
    }
    setCopied(true)
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-labelledby="order-title"
      className="m-auto w-[min(34rem,calc(100vw-2rem))] bg-paper p-0 text-ink"
    >
      {pkg && (
        <div className="p-6 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <h2 id="order-title" className="heavy text-4xl leading-none tracking-[-0.045em] sm:text-5xl">
              {pkg.name}
            </h2>
            <button onClick={() => ref.current.close()} aria-label="Close" className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center">
              <svg viewBox="0 0 20 20" className="h-5 w-5" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true">
                <path d="M3 3l14 14M17 3L3 17" />
              </svg>
            </button>
          </div>
          <p className="heavy mt-1 text-2xl tracking-tight">
            {CURRENCY}
            {pkg.price}
          </p>

          <div className="mt-6 flex gap-1" role="group" aria-label="Course">
            {PACKAGES.map((p) => (
              <button
                key={p.id}
                onClick={() => setId(p.id)}
                aria-pressed={p.id === id}
                className={`heavy flex-1 px-1 pb-2 pt-3 text-sm tracking-tight transition-colors sm:text-base ${p.id === id ? 'bg-ink text-sun' : 'bg-ink/10 hover:bg-ink/20'}`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <p className="mt-6 text-lg leading-snug">
            {insta ? 'The button copies this message and opens a chat with me on Instagram. Paste it there and send.' : 'Your message is ready. Send it and we’ll sort out the rest in chat.'}
          </p>
          <p ref={msg} className="mt-3 border-l-4 border-sun bg-white px-4 pb-3 pt-4 text-lg leading-snug">{text}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            {CONTACT.whatsapp && (
              <a className="btn flex-1 whitespace-nowrap bg-ink text-sun hover:bg-coal" target="_blank" rel="noreferrer" href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`}>
                Message on WhatsApp
              </a>
            )}
            {insta && (
              <a className="btn flex-1 whitespace-nowrap bg-ink text-sun hover:bg-coal" target="_blank" rel="noreferrer" href={`https://ig.me/m/${insta}`} onClick={copy}>
                Message on Instagram
              </a>
            )}
            <button onClick={copy} className={`btn flex-1 whitespace-nowrap ${CONTACT.whatsapp || insta ? 'bg-ink/10' : 'bg-ink text-sun'}`}>
              {copied ? 'Copied' : 'Copy message'}
            </button>
          </div>
          <p role="status" className="sr-only">
            {copied ? 'Message copied' : ''}
          </p>
        </div>
      )}
    </dialog>
  )
}
