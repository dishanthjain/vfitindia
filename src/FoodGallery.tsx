import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

const photos = [
  { id: 5, title: 'Unsweetened Soy Milk', image: '/images/soy-pour-hero.jpg', alt: 'Soy milk pouring into a glass' },
  { id: 4, title: 'Fresh Tofu', image: '/images/fresh-tofu.jpg', alt: 'Fresh tofu cut into pieces' },
  { id: 7, title: 'Varanasi Vegan Thandai', image: '/images/thandai.jpg', alt: 'Thandai topped with saffron and pistachios' },
]

export default function FoodGallery({ openProduct }: { openProduct: (id: number) => void }) {
  const gallery = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const stage = gallery.current!
    const scene = stage.closest<HTMLElement>('.food-scene')!
    const mobile = matchMedia('(max-width: 700px), (max-height: 570px)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    function draw() {
      frame = 0
      const track = mobile.matches ? stage : scene
      const distance = track.offsetHeight - (mobile.matches ? stage.firstElementChild!.clientHeight : scene.firstElementChild!.clientHeight)
      const start = mobile.matches ? 82 : 0
      const progress = reduced.matches || distance <= 0 ? 0 : Math.max(0, Math.min(1, (start - track.getBoundingClientRect().top) / distance))
      const first = Math.max(0, Math.min(1, (progress - .08) / .38))
      const second = Math.max(0, Math.min(1, (progress - .54) / .38))
      stage.style.setProperty('--tofu', String(first))
      stage.style.setProperty('--thandai', String(second))
      setActive(second >= .55 ? 2 : first >= .55 ? 1 : 0)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw) }
    draw()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    reduced.addEventListener('change', schedule)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reduced.removeEventListener('change', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  return <div className="food-track" ref={gallery}>
    <div className="food-stage">
      <div className="food-frames">{photos.map((photo, i) =>
        <div className="food-print" key={photo.id} aria-hidden={i !== active}>
          <img src={photo.image} alt={photo.alt} decoding="async"/>
        </div>
      )}</div>
      <button className="food-caption glass" onClick={() => openProduct(photos[active].id)}>
        <span className="food-index" aria-hidden="true">0{active + 1} / 03</span>
        <strong>{photos[active].title}</strong><ArrowUpRight size={17}/>
      </button>
      <div className="food-meter" aria-hidden="true"><i/><i/><i/></div>
    </div>
  </div>
}
