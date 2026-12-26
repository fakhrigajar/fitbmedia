/* Taymlaynın bir bölməsi. h: ekran hündürlüyünün faizi ilə uzunluq (nə qədər uzun, o qədər yavaş) */
export default function Scene({ id, h = 200, children, className = '' }) {
  return (
    <section data-scene={id} id={id} className="pointer-events-none relative" style={{ height: `${h}svh` }}>
      <div className={`sticky top-0 h-[100svh] overflow-hidden ${className}`}>{children}</div>
    </section>
  )
}
