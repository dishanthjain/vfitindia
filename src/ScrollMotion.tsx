import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const targets = '.section-heading, .intro-copy, .product-card, .journal-card'

export default function ScrollMotion() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const main = document.querySelector('main')
    if (!main) return

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('vfit-in-view')
          observer.unobserve(entry.target)
        }
      }
    }, { threshold: 0.06 })

    function observeTargets() {
      main?.querySelectorAll(targets).forEach(el => {
        if (!el.classList.contains('vfit-in-view')) observer.observe(el)
      })
    }
    observeTargets()
    const changes = new MutationObserver(observeTargets)
    changes.observe(main, { childList: true, subtree: true })
    return () => {
      changes.disconnect()
      observer.disconnect()
    }
  }, [pathname])
  return null
}
