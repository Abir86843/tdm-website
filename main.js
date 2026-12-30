// TDM website — progressive enhancement only.
// Every piece of content and every link works with JavaScript disabled.
const doc = document.documentElement
doc.classList.add('js')

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

// ---------------------------------------------------------------------------
// Header: mobile navigation toggle
// ---------------------------------------------------------------------------
const header = document.getElementById('site-header')
const nav = document.getElementById('primary-nav')
const navToggle = header?.querySelector('.nav-toggle') ?? null

function setNavOpen(open, { restoreFocus = false } = {}) {
  if (!header || !navToggle) return
  header.classList.toggle('nav-open', open)
  navToggle.setAttribute('aria-expanded', String(open))
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  if (!open && restoreFocus) navToggle.focus()
}

if (header && nav && navToggle) {
  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true'
    setNavOpen(!isOpen)
  })

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setNavOpen(false)
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('nav-open')) {
      event.preventDefault()
      setNavOpen(false, { restoreFocus: true })
    }
  })

  document.addEventListener('click', (event) => {
    if (header.classList.contains('nav-open') && !header.contains(event.target)) {
      setNavOpen(false)
    }
  })

  const desktopQuery = window.matchMedia('(min-width: 920px)')
  const handleDesktopChange = (event) => {
    if (event.matches) setNavOpen(false)
  }
  if (typeof desktopQuery.addEventListener === 'function') {
    desktopQuery.addEventListener('change', handleDesktopChange)
  } else if (typeof desktopQuery.addListener === 'function') {
    desktopQuery.addListener(handleDesktopChange)
  }
}

// ---------------------------------------------------------------------------
// Header: condense after a few pixels of scroll (rAF-throttled)
// ---------------------------------------------------------------------------
if (header) {
  let scrollTicking = false
  const syncHeader = () => {
    scrollTicking = false
    header.classList.toggle('is-scrolled', window.scrollY > 8)
  }
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return
      scrollTicking = true
      window.requestAnimationFrame(syncHeader)
    },
    { passive: true }
  )
  syncHeader()
}

// ---------------------------------------------------------------------------
// Reveal on scroll
// ---------------------------------------------------------------------------
const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'))

function revealAll() {
  for (const node of revealNodes) node.classList.add('is-visible')
}

if (revealNodes.length > 0) {
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealAll()
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    )
    for (const node of revealNodes) revealObserver.observe(node)

    const handleReduceChange = (event) => {
      if (!event.matches) return
      revealObserver.disconnect()
      revealAll()
    }
    if (typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', handleReduceChange)
    } else if (typeof reduceMotion.addListener === 'function') {
      reduceMotion.addListener(handleReduceChange)
    }
  }
}
