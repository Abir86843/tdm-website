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

// ---------------------------------------------------------------------------
// Screenshot lightbox (native <dialog>)
// ---------------------------------------------------------------------------
const lightbox = document.getElementById('lightbox')

if (lightbox && typeof lightbox.showModal === 'function') {
  const lightboxImg = lightbox.querySelector('#lightbox-img')
  const lightboxCaption = lightbox.querySelector('#lightbox-caption')
  const lightboxClose = lightbox.querySelector('.lightbox-close')
  let lastShotTrigger = null

  const openLightbox = (trigger) => {
    const shot = trigger.getAttribute('data-shot')
    if (!shot || !lightboxImg) return
    const sourceImg = trigger.querySelector('img')
    lastShotTrigger = trigger
    lightboxImg.src = shot
    lightboxImg.alt = (sourceImg && sourceImg.alt) || trigger.getAttribute('data-caption') || 'TDM screenshot'
    if (lightboxCaption) lightboxCaption.textContent = trigger.getAttribute('data-caption') || ''
    document.documentElement.classList.add('lightbox-open')
    lightbox.showModal()
  }

  for (const trigger of document.querySelectorAll('.shot-trigger')) {
    trigger.addEventListener('click', () => openLightbox(trigger))
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => lightbox.close())
  }

  // A click on the ::backdrop is dispatched to the <dialog> element itself.
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close()
  })

  // Fires for the close button, backdrop clicks and native Escape handling.
  lightbox.addEventListener('close', () => {
    document.documentElement.classList.remove('lightbox-open')
    if (lastShotTrigger) lastShotTrigger.focus()
  })
}

// ---------------------------------------------------------------------------
// Checksum copy buttons
// ---------------------------------------------------------------------------
const copyStatus = document.getElementById('copy-status')
const copyTimers = new Map()
const COPY_RESET_MS = 1800

function announceCopy(message) {
  if (copyStatus) copyStatus.textContent = message
}

function selectElementText(element) {
  if (!element) return
  try {
    const range = document.createRange()
    range.selectNodeContents(element)
    const selection = window.getSelection()
    if (!selection) return
    selection.removeAllRanges()
    selection.addRange(range)
  } catch {
    // Selecting the hash is a convenience only; the status still guides the user.
  }
}

async function writeClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Permission denied, unfocused document or a blocked API: guide the user
      // to the selection-based Ctrl+C fallback instead of pretending success.
      return false
    }
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.setAttribute('aria-hidden', 'true')
    area.style.position = 'fixed'
    area.style.top = '0'
    area.style.left = '-9999px'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const copied = document.execCommand('copy')
    area.remove()
    return copied
  } catch {
    return false
  }
}

function setCopyFeedback(button, { copied, name, hashElement }) {
  const previousTimer = copyTimers.get(button)
  if (previousTimer) window.clearTimeout(previousTimer)

  const label = button.querySelector('.copy-label')
  button.classList.toggle('is-copied', copied)
  button.classList.toggle('is-fallback', !copied)
  if (label) label.textContent = copied ? 'Copied' : 'Press Ctrl+C'

  const timer = window.setTimeout(
    () => {
      copyTimers.delete(button)
      button.classList.remove('is-copied', 'is-fallback')
      const currentLabel = button.querySelector('.copy-label')
      if (currentLabel) currentLabel.textContent = 'Copy'
    },
    copied ? COPY_RESET_MS : COPY_RESET_MS + 600
  )
  copyTimers.set(button, timer)

  if (copied) {
    announceCopy(`Copied ${name} checksum`)
  } else {
    selectElementText(hashElement)
    announceCopy('Press Ctrl+C to copy the hash')
  }
}

for (const button of document.querySelectorAll('button[data-copy]')) {
  button.addEventListener('click', async () => {
    const hash = button.getAttribute('data-copy') || ''
    const name = button.getAttribute('data-name') || 'SHA-256'
    const hashElement = button.closest('.hash-row')?.querySelector('.hash-value') || null
    const copied = hash ? await writeClipboard(hash) : false
    setCopyFeedback(button, { copied, name, hashElement })
  })
}

// ---------------------------------------------------------------------------
// Footer year (the HTML keeps a static 2026 fallback for no-JS readers)
// ---------------------------------------------------------------------------
const yearNode = document.getElementById('year')
if (yearNode) yearNode.textContent = String(new Date().getFullYear())
