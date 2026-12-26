import { useCallback, useEffect, useState } from 'react'
import { PACKAGES } from './content'
import { timeline } from './lib/timeline'
import Stage from './components/Stage'
import Header from './components/Header'
import Playhead from './components/Playhead'
import OrderDialog from './components/OrderDialog'
import Hook from './sections/Hook'
import Jars from './sections/Jars'
import Bag from './sections/Bag'
import Zero from './sections/Zero'
import Reveal from './sections/Reveal'
import Studio from './sections/Studio'
import Pricing from './sections/Pricing'
import Today from './sections/Today'
import End from './sections/End'

export default function App() {
  const [line, setLine] = useState('')
  const [order, setOrder] = useState(null)
  const [pick, setPick] = useState(PACKAGES[0].id)

  useEffect(() => timeline.start(), [])

  const openOrder = useCallback((id) => {
    setPick(id)
    setOrder(id)
  }, [])

  return (
    <>
      <Stage />
      <Header />
      <main className="relative z-10">
        <Hook />
        <Jars />
        <Bag />
        <Zero />
        <Reveal />
        <Studio />
        <Pricing onPick={openOrder} />
        <Today line={line} setLine={setLine} onStart={() => openOrder(pick)} />
        <End onStart={() => openOrder(pick)} />
      </main>
      <Playhead />
      <OrderDialog id={order} setId={openOrder} line={line} onClose={() => setOrder(null)} />
    </>
  )
}
