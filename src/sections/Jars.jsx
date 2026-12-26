import Scene from '../components/Scene'
import Captions from '../components/Captions'
import { JARS } from '../content'

const lines = JARS.flatMap((j) => j.lines)
const marks = JARS.flatMap((_, i) => [i * 0.26 + 0.01, i * 0.26 + 0.12])

export default function Jars() {
  return (
    <Scene id="jars" h={420}>
      <Captions id="jars" lines={lines} marks={marks} until={1.25} />
    </Scene>
  )
}
