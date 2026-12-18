import { useEffect, useRef, useState } from 'react'
import './jars.css'

export const jars = [
  { id: 'smooth-natural', name: 'Smooth Natural Peanut Butter' },
  { id: 'crunchy-natural', name: 'Crunchy Natural Peanut Butter' },
  { id: 'smooth-chocolate', name: 'Smooth Chocolate Peanut Butter' },
  { id: 'crunchy-chocolate', name: 'Crunchy Chocolate Peanut Butter' },
  { id: 'smooth-jaggery', name: 'Smooth Chocolate Peanut Butter with Jaggery' },
  { id: 'crunchy-jaggery', name: 'Crunchy Chocolate Peanut Butter with Jaggery' },
]
type Jar = typeof jars[number]
export const jarPhoto = (jar: Jar) => `/images/jars/${jar.id}.webp`
const jarLabel = (jar: Jar) => `/images/jars/${jar.id}-label.webp`

export function JarViewer({ jar, onClose }: { jar: Jar; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const [angle, setAngle] = useState(0)
  const [panel, setPanel] = useState<'front' | 'ingredients' | 'storage'>('front')
  useEffect(() => {
    const element = dialog.current!
    if (!element.open) element.showModal()
  }, [])

  const turn = (amount: number) => setAngle(((Math.round(amount) + 180) % 360 + 360) % 360 - 180)
  return <dialog ref={dialog} className="jar-dialog" aria-labelledby="jar-title" onClose={onClose}>
    <div className="jar-dialog-heading">
      <h2 id="jar-title">{jar.name}</h2>
      <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close product viewer">×</button>
    </div>
    <div className="jar-view-grid">
      <div>
        <div className={`jar-stage ${jar.id.includes('natural') ? 'jar-natural' : ''}`} aria-hidden="true"
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = { x: event.clientX, angle }
          }}
          onPointerMove={event => {
            if (drag.current && event.isPrimary) {
              const next = drag.current.angle + (event.clientX - drag.current.x) * 1.4
              if (Math.abs(event.clientX - drag.current.x) > 2) {
                turn(next)
                setPanel(next > 0 ? 'ingredients' : 'storage')
              }
            }
          }}
          onLostPointerCapture={() => { drag.current = null }}>
          <div className="jar-shadow" />
          <div className="jar-cylinder" style={{ transform: `rotateX(13deg) rotateY(${angle}deg)` }}>
            {Array.from({ length: 48 }, (_, index) => <span key={index} className="jar-strip"
              style={{ transform: `rotateY(${index * 7.5}deg) translateZ(var(--jar-radius))` }}>
              <span style={{ backgroundImage: `url("${jarLabel(jar)}")`, backgroundPositionX: `${((index + 24) % 48) * 100 / 47}%` }} />
            </span>)}
            <span className="jar-lid" />
          </div>
          {angle === 0 && <img className="jar-front-photo" src={jarPhoto(jar)} alt="" draggable={false} />}
        </div>
        <label className="jar-range">Rotate jar
          <input type="range" min="-180" max="179" value={angle} onChange={event => {
            const next = Number(event.target.value)
            setAngle(next)
            setPanel(next === 0 ? 'front' : next > 0 ? 'ingredients' : 'storage')
          }} />
        </label>
        <div className="jar-views">
          <button type="button" aria-pressed={panel === 'front'} onClick={() => { setAngle(0); setPanel('front') }}>Front</button>
          <button type="button" aria-pressed={panel === 'ingredients'} onClick={() => { setAngle(151); setPanel('ingredients') }}>Ingredients &amp; nutrition</button>
          <button type="button" aria-pressed={panel === 'storage'} onClick={() => { setAngle(-145); setPanel('storage') }}>Storage &amp; manufacturer</button>
        </div>
      </div>
      <section className="jar-label-panel" aria-label="Package label">
        <h3>{panel === 'ingredients' ? 'Ingredients, allergens & nutrition' : panel === 'storage' ? 'Storage & manufacturer' : 'Package label'}</h3>
        {panel === 'front' ? <>
          <p>Drag the jar to turn it, or choose a label panel below the jar.</p>
          <img className="jar-label-overview" src={jarLabel(jar)} alt={`Full ${jar.name} package label`} />
        </> : <img className="jar-label-detail" src={`/images/jars/${jar.id}-${panel}.webp`}
          alt={panel === 'ingredients' ? `Ingredients, allergens and nutrition on the ${jar.name} label` : `Storage and manufacturer details on the ${jar.name} label`} />}
        <a href={jarLabel(jar)} target="_blank" rel="noopener">Open full-size label</a>
      </section>
    </div>
  </dialog>
}
