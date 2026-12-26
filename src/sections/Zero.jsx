import Scene from '../components/Scene'
import Captions from '../components/Captions'
import { TRUTH } from '../content'

export default function Zero() {
  return (
    <Scene id="zero" h={380}>
      <Captions id="zero" lines={TRUTH} marks={[0, 0.17, 0.4, 0.6]} until={0.75} />
    </Scene>
  )
}
