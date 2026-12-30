(() => {
  const tv = document.querySelector('.tv')
  const keys = [...document.querySelectorAll('.brands a, .brands button')]
  const pause = document.querySelector('[data-tv="Pause"]')
  const power = document.querySelector('#power')
  const skip = document.querySelector('#skip')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const title = tv.querySelector('h2')
  const logos = keys.map(key => key.querySelector('img')?.src ||
    new URL('brands/toopso.svg', document.currentScript.src).href)
  const monitor = tv.closest('.monitor')
  const channel = tv.querySelector('.channel')
  const wordmark = tv.querySelector('img')
  const copy = tv.querySelector('p')
  const link = tv.querySelector('a')
  const channels = [
    ['Sedani', '#8fe5ff', copy.textContent],
    ['PTENOTE', '#70edff', 'Practise PTE questions, take mock tests and book your exam.'],
    ['FinTax24', '#a8ef98', 'Send invoices, manage accounts and review financial reports.'],
    ['PlaceMeRight', '#ffba78', 'Compare rates, interview and hire developers in India.'],
    ['Toopso', '#d3afff', 'Build a personal website and share your bio and projects with one link.']
  ]
  const dots = channels.map(() => tv.querySelector('.stations').appendChild(document.createElement('i')))
  let current = 0
  let timer
  let paused = motion.matches
  let hovering = false
  let nearOpening = true
  let displayed = -1

  // Keep the six-second cadence offscreen without repainting the hidden TV.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      nearOpening = entry.isIntersecting
      if (nearOpening && current !== displayed) render()
    })
    observer.observe(document.querySelector('.opening-range'))
  }

  function schedule(delay = 6000) {
    clearTimeout(timer)
    const symbol = paused ? '▶' : 'Ⅱ'
    if (pause.textContent.trim() !== symbol) pause.textContent = symbol
    pause.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow')
    if (paused || hovering || document.hidden || power.checked || link.matches(':focus, :hover') ||
        keys.some(key => key.matches(':focus-visible'))) return
    timer = setTimeout(() => tune(current + 1, true), delay)
  }

  function tune(index, automatic = false) {
    power.checked = false
    current = (index + channels.length) % channels.length
    if (!automatic || nearOpening) {
      render()
      // Alternate identical keyframes to restart static without reading layout.
      tv.classList.toggle('retune')
    }
    schedule()
  }

  function render() {
    if (displayed === current) return
    displayed = current
    const [name, color, description] = channels[current]
    monitor.style.setProperty('--signal', color)
    channel.textContent = 'CH 0' + (current + 1)
    wordmark.hidden = current !== 0
    title.hidden = current === 0
    if (current) {
      title.setAttribute('aria-label', name)
      title.style.setProperty('--logo', `url("${logos[current - 1]}")`)
    }
    copy.textContent = description
    const url = keys[current - 1]?.href
    link.hidden = !url
    if (url) link.href = url
    else link.removeAttribute('href')
    dots.forEach((dot, i) => dot.classList.toggle('on', i === current))
    keys.forEach((key, i) => key.classList.toggle('on', i + 1 === current))
  }

  keys.forEach((key, i) => {
    key.style.setProperty('--signal', channels[i + 1][1])
    const select = () => tune(i + 1)
    key.onpointerenter = event => {
      if (event.pointerType !== 'mouse') return
      hovering = true
      select()
    }
    key.onpointerleave = () => { hovering = false; schedule() }
    key.onfocus = () => { if (key.matches(':focus-visible')) select() }
    key.onblur = () => schedule()
    key.onclick = event => {
      if (!key.href || event.pointerType === 'touch' || (event.detail && matchMedia('(hover:none)').matches)) {
        event.preventDefault()
        select()
      }
    }
  })
  for (const event of ['mouseenter', 'mouseleave', 'focus', 'blur']) {
    link.addEventListener(event, () => schedule())
  }
  document.querySelector('[data-tv="Previous"]').onclick = () => tune(current - 1)
  document.querySelector('[data-tv="Next"]').onclick = () => tune(current + 1)
  pause.onclick = () => { paused = !paused; schedule() }
  for (const element of [skip, power]) element.addEventListener('change', () => schedule())
  document.addEventListener('visibilitychange', () => schedule())
  // Hand off only the current tab's state. Direct visits keep their original intro.
  const themeLink = document.querySelector('.theme-switch')
  const galleryPause = document.getElementById('pause')
  const stateKey = 'sedani:theme-switch'
  themeLink.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    try {
      sessionStorage.setItem(stateKey, JSON.stringify({
        target: themeLink.href, time: Date.now(), y: scrollY, current, paused,
        team: power.checked, galleryPaused: galleryPause.checked
      }))
    } catch { /* The link also works when storage is blocked. */ }
  })

  let saved
  try {
    const state = JSON.parse(sessionStorage.getItem(stateKey))
    sessionStorage.removeItem(stateKey)
    if (state?.target === location.href && Date.now() - state.time < 30000) saved = state
  } catch { /* Use the normal opening. */ }

  if (saved) {
    skip.checked = true
    paused = saved.paused
    galleryPause.checked = saved.galleryPaused
    tune(saved.current)
    power.checked = saved.team
    schedule()
    const restore = () => window.scrollTo({top: saved.y, behavior: 'instant'})
    restore()
    document.fonts.ready.then(restore)
  } else {
    tune(0)
    schedule(skip.checked ? 6000 : 11000)
  }
})()

;(() => {
  const glass = document.querySelector('.crt-glass')
  const reflection = glass.querySelector('.crt-reflection')
  const enabled = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)')
  let frame = 0
  let x, y

  function move() {
    frame = 0
    const rect = glass.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const dx = ((x - rect.left) / rect.width - 0.5) * 76
    const dy = ((y - rect.top) / rect.height - 0.5) * 68
    reflection.style.transform = `translate3d(${dx}%, ${dy}%, 0)`
    reflection.classList.add('lit')
  }

  function fade() {
    cancelAnimationFrame(frame)
    frame = 0
    reflection.classList.remove('lit')
  }

  glass.addEventListener('pointermove', event => {
    if (!enabled.matches || event.pointerType !== 'mouse') return
    x = event.clientX
    y = event.clientY
    if (!frame) frame = requestAnimationFrame(move)
  })
  glass.addEventListener('pointerleave', fade)
  glass.addEventListener('pointercancel', fade)
  window.addEventListener('blur', fade)
  enabled.addEventListener('change', fade)
})()
