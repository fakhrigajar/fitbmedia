/* "BU *SÖZ* SARIDIR" → açar söz sarı */
const parse = (text) => {
  const out = []
  text.split(/(\*[^*]+\*)/).forEach((part) => {
    const hot = part.startsWith('*')
    part.replace(/\*/g, '').split(' ').filter(Boolean).forEach((w) => out.push({ w, hot }))
  })
  return out
}

export const plain = (text) => text.replace(/\*/g, '')

export function Rich({ children }) {
  return parse(children).map(({ w, hot }, i) => (
    <span key={i} className={hot ? 'text-sun' : undefined}>
      {i > 0 && ' '}
      {w}
    </span>
  ))
}

/* Sözlər bir-bir, səslə gəlirmiş kimi */
export function Words({ children, delay = 0 }) {
  return parse(children).map(({ w, hot }, i) => (
    <span key={i}>
      {i > 0 && ' '}
      <span className={`word ${hot ? 'text-sun' : ''}`} style={{ '--i': i + delay }}>
        {w}
      </span>
    </span>
  ))
}
