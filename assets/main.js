const $ = (id) => document.getElementById(id)
const menu = $('menu')
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  $('links').classList.toggle('open', open)
}
menu.onclick = (e) => {
  const opening = !$('links').classList.contains('open')
  toggle(opening)
  if (opening && e.detail === 0) $('links').querySelector('a').focus({ preventScroll: true })
}
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggle(false)
})
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('header')) toggle(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('links').classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
  if (e.key === '/' && $('query') && !e.metaKey && !e.ctrlKey && document.activeElement !== $('query')) {
    e.preventDefault()
    $('query').focus()
  }
})
const device = $('device')
if (device) {
  const layers = [...device.querySelectorAll('[data-z]')]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let value = 0,
    velocity = 0,
    target = 0,
    frame,
    last,
    drag,
    ignoreClick = false
  const caption = $('device-caption').querySelector('span')
  function draw() {
    for (const layer of layers)
      layer.setAttribute('transform', `translate(0 ${value * Number(layer.dataset.z)})`)
  }
  function tick(time) {
    const dt = Math.min(0.032, (time - last) / 1000)
    last = time
    const steps = Math.max(1, Math.ceil(dt / 0.006))
    for (let i = 0; i < steps; i++) {
      velocity += (((target - value) * 346 - 36 * velocity) * dt) / steps
      value += (velocity * dt) / steps
    }
    if (Math.abs(value - target) + Math.abs(velocity) < 0.065) {
      value = target
      velocity = 0
      draw()
      return
    }
    draw()
    frame = requestAnimationFrame(tick)
  }
  function settle(open) {
    cancelAnimationFrame(frame)
    target = open ? 39 : 0
    device.setAttribute('aria-pressed', String(open))
    caption.textContent = open ? 'Collapse layers' : 'Explore the stack'
    if (reduced.matches) {
      value = target
      velocity = 0
      draw()
      return
    }
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
  device.onclick = (e) => {
    if (e.detail && ignoreClick) {
      ignoreClick = false
      return
    }
    settle(!target)
  }
  device.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    ignoreClick = false
    if (reduced.matches) return
    cancelAnimationFrame(frame)
    device.setPointerCapture(e.pointerId)
    drag = {
      x: e.clientX,
      y: e.clientY,
      base: value,
      time: e.timeStamp,
      dir: e.pointerType === 'mouse' ? 'y' : 'x',
    }
  }
  device.onpointermove = (e) => {
    if (!drag || !device.hasPointerCapture(e.pointerId)) return
    const delta = drag.dir === 'y' ? drag.y - e.clientY : e.clientX - drag.x
    if (!ignoreClick && Math.abs(delta) < 6) return
    ignoreClick = true
    const v = drag.base + ((delta * 640) / device.clientWidth) * 0.55
    const next = v < 0 ? -8 * (1 - Math.exp(v / 15)) : v > 39 ? 39 + 7 * (1 - Math.exp((39 - v) / 15)) : v
    velocity = 0.55 * velocity + (0.45 * (next - value) * 1000) / Math.max(8, e.timeStamp - drag.time)
    drag.time = e.timeStamp
    value = next
    draw()
  }
  device.onpointerup = () => {
    if (drag && ignoreClick) {
      velocity = Math.max(-360, Math.min(360, velocity))
      settle(value + velocity * 0.12 > 19)
    } else if (drag) settle(!!target)
    drag = null
  }
  device.onpointercancel = device.onlostpointercapture = () => {
    if (drag) {
      drag = null
      settle(!!target)
    }
  }
  if (!reduced.matches) {
    value = -21
    draw()
    settle(false)
  }
}
if ($('query')) {
  const query = $('query')
  const params = new URLSearchParams(location.search)
  const buttons = [...document.querySelectorAll('#categories button')]
  const rows = [...document.querySelectorAll('.entry')]
  let category = buttons.find((b) => b.dataset.value === params.get('category'))?.dataset.value || 'All'
  query.value = params.get('q') || ''
  function update() {
    const value = query.value.trim().toLowerCase()
    let count = 0
    for (const row of rows) {
      row.hidden =
        !(category === 'All' || category === row.dataset.category) ||
        !value.split(/\s+/).every((word) => row.dataset.name.includes(word))
      if (!row.hidden) count++
    }
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === category)))
    $('selected').hidden = !!value || category !== 'All'
    $('empty').hidden = !!count
    $('results').textContent = count + (count === 1 ? ' project' : ' projects')
    const url = new URL(location.href)
    for (const [key, val] of [
      ['q', query.value],
      ['category', category === 'All' ? '' : category],
    ])
      val ? url.searchParams.set(key, val) : url.searchParams.delete(key)
    history.replaceState(null, '', url)
  }
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        category = b.dataset.value
        update()
      }),
  )
  $('empty').querySelector('button').onclick = () => {
    query.value = ''
    category = 'All'
    update()
    query.focus()
  }
  query.oninput = update
  update()
}

// Start from already readable content. Intersection only adds a small, one-time entrance.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const enter = new IntersectionObserver(
    (items) => {
      for (const { target, isIntersecting } of items) {
        if (!isIntersecting) continue
        enter.unobserve(target)
        if (target.getBoundingClientRect().top < innerHeight * 0.48) continue
        const order = target.classList.contains('card') ? [...target.parentElement.children].indexOf(target) : 0
        target.animate(
          [
            { transform: 'translateY(13px)', opacity: 0.65 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: 430, delay: order * 55, easing: 'cubic-bezier(.19,.7,.18,1)', fill: 'backwards' },
        )
      }
    },
    { threshold: 0.12 },
  )
  document.querySelectorAll('.card,.cases article,.job').forEach((item) => enter.observe(item))
}
