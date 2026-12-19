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
// Set the theme before first paint in the generated header. Keep System live.
const root = document.documentElement
const darkPreference = matchMedia('(prefers-color-scheme: dark)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const theme = $('theme'),
  themes = $('themes'),
  sound = $('sound')
const save = (key, val) => {
  try {
    localStorage.setItem(key, val)
  } catch {}
}
let switchTimer
function appearance(mode, animate = false) {
  if (animate) {
    root.classList.add('switching')
    clearTimeout(switchTimer)
    switchTimer = setTimeout(() => root.classList.remove('switching'), 320)
  }
  root.dataset.mode = mode
  root.dataset.scheme = mode === 'system' ? (darkPreference.matches ? 'dark' : 'light') : mode
  for (const option of themes.children)
    option.setAttribute('aria-pressed', String(option.dataset.mode === mode))
  theme.setAttribute('aria-label', 'Choose appearance, currently ' + mode)
}
function showThemes(open) {
  theme.setAttribute('aria-expanded', String(open))
  themes.hidden = !open
  if (open) {
    toggle(false)
    themes.querySelector('[aria-pressed=true]').focus({ preventScroll: true })
  }
}
theme.onclick = () => showThemes(themes.hidden)
for (const b of themes.children)
  b.onclick = () => {
    appearance(b.dataset.mode, true)
    save('pk-theme', b.dataset.mode)
    showThemes(false)
    theme.focus({ preventScroll: true })
    schedule()
  }
appearance(root.dataset.mode || 'system')
darkPreference.addEventListener('change', () => {
  if (root.dataset.mode === 'system') {
    appearance('system', true)
    schedule()
  }
})
document.addEventListener('keydown', (e) => {
  if (themes.hidden) return
  if (e.key === 'Escape') {
    showThemes(false)
    theme.focus({ preventScroll: true })
  }
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    const buttons = [...themes.children]
    buttons[
      (buttons.indexOf(document.activeElement) + (e.key === 'ArrowUp' ? -1 : 1) + buttons.length) %
        buttons.length
    ].focus()
  }
})
for (const event of ['click', 'focusin'])
  document.addEventListener(event, (e) => {
    if (!themes.hidden && !themes.contains(e.target) && !theme.contains(e.target)) showThemes(false)
  })

// Stream the loop used on Piyush Gambhir's portfolio only when sound is enabled.
const trackUrl = 'https://www.piyushgambhir.com/audio/portfolio-atmosphere.mp3'
const masterLevel = 0.82
const trackLevel = 0.16
// The original score in D remains available when the stream is unreachable.
const chords = [
  [50, 57, 61, 66, 76],
  [43, 55, 62, 69, 78],
  [47, 54, 62, 64, 73],
  [45, 57, 62, 66, 71],
  [50, 57, 64, 66, 73],
  [43, 54, 62, 69, 71],
  [40, 55, 62, 66, 74],
  [45, 52, 61, 66, 71],
]
const soundKey = 'pk-ambient'
const positionKey = 'pk-ambient-time'
const lengths = [10, 12, 11, 13]
const cycle = chords.reduce((total, _, i) => total + lengths[i % lengths.length], 0)
let player,
  enabled = false
function readPreference() {
  try {
    enabled = localStorage.getItem(soundKey) === 'on'
  } catch {
    try {
      enabled = sessionStorage.getItem(soundKey) === 'on'
    } catch {}
  }
}
function remember(value) {
  enabled = value
  save(soundKey, value ? 'on' : 'off')
  try {
    sessionStorage.setItem(soundKey, value ? 'on' : 'off')
    if (!value) sessionStorage.removeItem(positionKey)
  } catch {}
}
// Each document gets a new AudioContext. Carry only the playhead in this tab.
function playhead() {
  try {
    const elapsed = Number(sessionStorage.getItem(positionKey))
    if (Number.isFinite(elapsed) && elapsed > 0) return elapsed
  } catch {}
  return 0
}
function ambient(ctx, output, elapsed) {
  // Keep one previous cycle to reconstruct tails overlapping the first chord.
  if (elapsed >= cycle) elapsed = cycle + (elapsed % cycle)
  let bar = 0
  let start = ctx.currentTime + 0.04 - elapsed
  function voice(note, strength, pan, time, attack, duration, detune) {
    const onset = Math.max(time, ctx.currentTime)
    const age = onset - time
    if (age >= duration) return
    const osc = ctx.createOscillator()
    const volume = ctx.createGain()
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12)
    osc.detune.setValueAtTime(detune * (1 - (1.45 * age) / duration), onset)
    osc.detune.linearRampToValueAtTime(-detune * 0.45, time + duration)
    const envelope = volume.gain
    const release = duration * 0.61
    const sustain = strength * 0.74
    // Resume in the current attack, decay or release segment after navigation.
    const level =
      age < attack
        ? (strength * age) / attack
        : age < release
          ? strength + ((sustain - strength) * (age - attack)) / (release - attack)
          : sustain * (0.00002 / sustain) ** ((age - release) / (duration - release))
    envelope.setValueAtTime(level, onset)
    if (age < attack) envelope.linearRampToValueAtTime(strength, time + attack)
    if (age < release) envelope.linearRampToValueAtTime(sustain, time + release)
    envelope.exponentialRampToValueAtTime(0.00002, time + duration)
    osc.connect(volume).connect(stereo).connect(output)
    osc.start(onset)
    osc.stop(time + duration + 0.02)
    osc.onended = () => {
      osc.disconnect()
      volume.disconnect()
      stereo.disconnect()
    }
  }
  function compose() {
    if (ctx.state !== 'running' && bar) return
    const now = ctx.currentTime
    if (bar && start < now - 1) start = now
    while (start < now + 4) {
      const length = lengths[bar % lengths.length]
      chords[bar % chords.length].forEach((note, i) => {
        const time = start + [0, 0.38, 1.24, 2.1, 4.6][i]
        const strength = [0.02, 0.015, 0.011, 0.007, 0.004][i]
        const pan = [0, -0.39, 0.43, -0.18, 0.55][i] * (bar % 2 ? -1 : 1)
        const duration = i === 4 ? 6.9 : length + 5 - 0.7 * i
        voice(note, strength, pan, time, i === 4 ? 1.2 : 3.2 + 0.36 * i, duration, i % 2 ? -2 : 2)
        // A quieter octave on the opposite side keeps the bass audible on phones.
        if (i < 3) voice(note + 12, strength * 0.28, -pan, time + 0.25, 3.8, duration, -3.5)
      })
      start += length
      bar++
    }
  }
  compose()
  return setInterval(compose, 1600)
}
function releaseTrack(current) {
  clearTimeout(current.timeout)
  const { track } = current
  if (!track) return
  current.track = null
  track.onerror = track.onplaying = track.onwaiting = track.onloadedmetadata = null
  track.pause()
  track.removeAttribute('src')
  track.load()
}
function fallback(current) {
  if (player !== current || current.timer) return
  const { ctx, output, track } = current
  current.elapsed = track?.currentTime || current.elapsed
  current.fallbackStart = ctx.currentTime
  releaseTrack(current)
  current.timer = ambient(ctx, output, current.elapsed)
}
function watchStream(current) {
  clearTimeout(current.timeout)
  current.timeout = setTimeout(() => {
    if (!document.hidden && !current.blocked) fallback(current)
  }, 8000)
}
function stream(current) {
  const { ctx, output, elapsed } = current
  const track = new Audio()
  current.track = track
  track.crossOrigin = 'anonymous'
  track.loop = true
  const level = ctx.createGain()
  level.gain.value = 0
  ctx.createMediaElementSource(track).connect(level).connect(output)
  track.onloadedmetadata = () => {
    if (elapsed && track.duration > 0) track.currentTime = elapsed % track.duration
  }
  track.onplaying = () => {
    clearTimeout(current.timeout)
    // Fade in over the first second. Web Audio also controls gain on mobile.
    level.gain.setTargetAtTime(trackLevel / masterLevel, ctx.currentTime, 0.28)
  }
  track.onwaiting = () => watchStream(current)
  track.onerror = () => fallback(current)
  track.src = trackUrl
}
function playingSound() {
  return player?.ctx.state === 'running' && !player.blocked
}
function showSound() {
  const playing = playingSound()
  sound.setAttribute('aria-pressed', String(playing))
  sound.title =
    (playing ? 'Mute' : enabled ? 'Resume' : 'Play') + ' ambient music and interface sounds (Alt+Shift+M)'
  if (enabled && !playing) sound.setAttribute('aria-description', 'Waiting for interaction to resume sound.')
  else sound.removeAttribute('aria-description')
}
function mute(immediate = false) {
  if (!player) return
  const current = player
  const { ctx, output, timer, pause } = current
  player = null
  ctx.onstatechange = null
  showSound()
  clearInterval(timer)
  clearTimeout(pause)
  const close = () => {
    releaseTrack(current)
    ctx.close().catch(() => {})
  }
  if (immediate || ctx.state !== 'running') return close()
  output.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
  setTimeout(close, 96)
}
function resume(current) {
  const { ctx } = current
  if (ctx.state !== 'running')
    ctx.resume().catch(() => {
      if (player === current) mute(true)
    })
  if (current.timer || (ctx.state !== 'running' && !navigator.userActivation?.isActive)) return
  try {
    if (!current.track) stream(current)
    const { track } = current
    if (!track.paused) return
    current.blocked = false
    watchStream(current)
    track.play().catch((error) => {
      if (player !== current || current.track !== track || error.name === 'AbortError') return
      if (error.name === 'NotAllowedError') {
        clearTimeout(current.timeout)
        current.blocked = true
        showSound()
      } else fallback(current)
    })
    showSound()
  } catch {
    fallback(current)
  }
}
function chime(kind = 'button') {
  if (!playingSound() || document.hidden) return
  const { ctx: audio, output } = player
  try {
    const freqs =
      kind === 'on'
        ? [493.88, 739.99]
        : kind === 'open'
          ? [392, 587.33]
          : kind === 'close'
            ? [493.88, 329.63]
            : [554.37]
    for (const [i, hz] of freqs.entries()) {
      const t = audio.currentTime + i * 0.047
      const osc = audio.createOscillator(),
        amp = audio.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(hz, t)
      amp.gain.setValueAtTime(0, t)
      amp.gain.linearRampToValueAtTime(kind === 'button' ? 0.022 : 0.036, t + 0.006)
      amp.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'button' ? 0.083 : 0.174))
      osc.connect(amp).connect(output)
      osc.start(t)
      osc.stop(t + 0.2)
      osc.onended = () => {
        osc.disconnect()
        amp.disconnect()
      }
    }
  } catch {
    mute(true)
  }
}
if (!window.AudioContext) sound.hidden = true
function play(explicit = false) {
  if (!enabled || document.hidden || sound.hidden) return
  if (player) {
    if (!playingSound()) resume(player)
    return
  }
  try {
    const ctx = new AudioContext({ latencyHint: 'playback' })
    const output = ctx.createGain()
    const elapsed = playhead()
    output.gain.value = explicit ? masterLevel : 0
    if (!explicit) output.gain.setTargetAtTime(masterLevel, ctx.currentTime, 0.08)
    output.connect(ctx.destination)
    player = { ctx, output, elapsed }
    ctx.onstatechange = () => {
      if (ctx.state === 'running' && !document.hidden && player?.ctx === ctx && !player.blocked)
        resume(player)
      showSound()
    }
    resume(player)
    showSound()
    if (explicit) chime('on')
  } catch {
    mute(true)
  }
}
sound.onclick = () => {
  if (document.hidden || sound.hidden) return
  if (playingSound()) {
    remember(false)
    return mute()
  }
  remember(true)
  play(true)
}
document.addEventListener('keydown', (event) => {
  if (!event.altKey || !event.shiftKey || event.metaKey || event.ctrlKey || event.code !== 'KeyM') return
  if (event.repeat || event.defaultPrevented || sound.hidden) return
  event.preventDefault()
  sound.click()
})
// Some browsers keep an opted-in context suspended until the next gesture.
// Avoid handling the sound button twice or accumulating pending resume calls.
for (const event of ['click', 'keydown']) {
  document.addEventListener(event, (e) => {
    if (!enabled || playingSound() || !e.isTrusted || sound.contains(e.target)) return
    if (e.repeat || e.altKey || e.metaKey || e.ctrlKey || e.key === 'Escape') return
    play()
  })
}
document.addEventListener('visibilitychange', () => {
  if (!player) return play()
  const { ctx, output } = player
  clearTimeout(player.pause)
  if (document.hidden) {
    output.gain.setTargetAtTime(0, ctx.currentTime, 0.018)
    player.pause = setTimeout(() => {
      if (document.hidden && player?.ctx === ctx) {
        player.track?.pause()
        ctx.suspend().catch(() => {})
      }
    }, 120)
  } else {
    resume(player)
    output.gain.setTargetAtTime(masterLevel, ctx.currentTime, 0.25)
  }
})
addEventListener('pagehide', () => {
  if (player && enabled) {
    try {
      const time = player.timer
        ? player.elapsed + player.ctx.currentTime - player.fallbackStart
        : player.track?.currentTime || player.elapsed
      sessionStorage.setItem(positionKey, String(time))
    } catch {}
  }
  mute(true)
})
addEventListener('pageshow', () => {
  readPreference()
  showSound()
  play()
})
addEventListener('storage', (e) => {
  if (e.key !== soundKey && e.key !== null) return
  readPreference()
  if (!enabled) {
    try {
      sessionStorage.removeItem(positionKey)
    } catch {}
    mute()
  }
  showSound()
})
document.addEventListener('click', (event) => {
  const control = event.target.closest('a,button')
  if (!control || control === sound || control.id === 'device' || !event.isTrusted) return
  chime(
    control.hasAttribute('aria-expanded')
      ? control.getAttribute('aria-expanded') === 'true'
        ? 'open'
        : 'close'
      : 'button',
  )
})

const device = $('device')
// Native scroll drives the story and all charts. The renderer goes idle between
// frames. Geometry is imported only on home, after the SVG fallback is visible.
let renderScene = null,
  sceneFailed = false
let pointerX = 0,
  pointerY = 0,
  aimX = 0,
  aimY = 0,
  phase = 0,
  spread = 0,
  viewRequest = 0
if (device) {
  const layers = [...device.querySelectorAll('[data-z]')]

  let value = 0,
    velocity = 0,
    target = 0,
    frame,
    last,
    drag,
    ignoreClick = false
  const caption = $('device-caption').querySelector('span')
  function draw() {
    spread = value / 39
    if (renderScene) schedule()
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
    chime(target ? 'close' : 'open')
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
      const next = value + velocity * 0.12 > 19
      if (Boolean(target) !== next) chime(next ? 'open' : 'close')
      settle(next)
    } else if (drag) settle(!!target)
    drag = null
  }
  device.onpointercancel = device.onlostpointercapture = () => {
    if (drag) {
      drag = null
      settle(!!target)
    }
  }
  reduced.addEventListener('change', () => {
    drag = null
    settle(!!target)
  })
  if (!reduced.matches) {
    value = -21
    draw()
    settle(false)
  }
}
let updateIndex
if ($('query')) {
  const query = $('query')
  const params = new URLSearchParams(location.search)
  const buttons = [...document.querySelectorAll('#categories button')]
  const rows = [...document.querySelectorAll('.entry')]
  let focused = null,
    hovered = null,
    filtered = [],
    recent = null,
    animation
  const disk = $('disk'),
    stage = disk.parentElement
  const finishes = {
    Tools: '#ff845a',
    Systems: '#90c7ae',
    Web: '#ffcd77',
    Practice: '#b8aff5',
    Portfolio: '#a1cffc',
  }
  // The label follows the current row. Keyboard focus takes priority over hover.
  updateIndex = () => {
    if (!filtered.length) return
    const centre = innerHeight * 0.51
    let closest = filtered[0],
      distance = Infinity
    if (!focused && !hovered) {
      for (const row of filtered) {
        const box = row.getBoundingClientRect()
        const gap = Math.abs(box.top + box.height / 2 - centre)
        if (gap < distance) {
          closest = row
          distance = gap
        }
      }
    }
    const next = focused || hovered || closest
    if (next === recent) return
    recent?.classList.remove('active-file')
    recent = next
    next.classList.add('active-file')
    disk.style.setProperty('--tape', finishes[next.dataset.category] || '#f9b85b')
    $('disk-category').textContent = next.dataset.category
    $('disk-name').textContent = next.dataset.title
    $('disk-meta').textContent = next.querySelector('.meta').textContent
    $('disk-count').textContent =
      String(filtered.indexOf(next) + 1).padStart(2, '0') + ' / ' + String(filtered.length).padStart(2, '0')
    if (!reduced.matches && stage.offsetWidth) {
      animation?.cancel()
      animation = disk.animate(
        [{ transform: 'translateY(7px) rotate(-3deg)' }, { transform: 'translateY(0) rotate(-7deg)' }],
        { duration: 350, easing: 'cubic-bezier(.19,.76,.23,1)' },
      )
    }
  }
  for (const row of rows) {
    row.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') {
        hovered = row
        schedule()
      }
    }
    row.onpointerleave = () => {
      if (hovered === row) {
        hovered = null
        schedule()
      }
    }
    row.addEventListener('focusin', () => {
      focused = row
      schedule()
    })
    row.addEventListener('focusout', () => {
      focused = null
      schedule()
    })
  }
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
    focused = hovered = null
    recent?.classList.remove('active-file')
    recent = null
    filtered = rows.filter((row) => !row.hidden)
    stage.hidden = filtered.length < 3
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
    schedule()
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

const stages = [...document.querySelectorAll('.stage')]
const jobs = [...document.querySelectorAll('.history .job')]
const cards = [...document.querySelectorAll('.cover,.chart,.bookmarks')]
const machine = device?.parentElement
const experienceLink = document.querySelector('nav [href="/#experience"]')
const skillsLink = document.querySelector('nav [href="/#skills"]')
const clamp = (n) => Math.max(0, Math.min(n, 1))
function schedule() {
  if (!viewRequest) viewRequest = requestAnimationFrame(paintFrame)
}
function render() {
  if (!renderScene || sceneFailed) return
  try {
    renderScene({ phase, spread, x: pointerX, y: pointerY, night: root.dataset.scheme === 'dark' })
    device.classList.add('ready')
  } catch {
    sceneFailed = true
    device.classList.remove('ready')
  }
}
function paintFrame() {
  viewRequest = 0
  updateIndex?.()
  const h = window.innerHeight
  const max = document.documentElement.scrollHeight - h
  const small = innerWidth <= 780
  const machineBox = machine?.getBoundingClientRect()
  const mark =
    machineBox && small ? 74 + machineBox.height + Math.max(65, (h - 74 - machineBox.height) * 0.46) : h * 0.5
  const centers = stages.map((el) => {
    const b = el.getBoundingClientRect()
    return b.top + b.height * 0.5
  })
  const jobCenters = jobs.map((el) => {
    const b = el.getBoundingClientRect()
    return Math.abs(b.top + b.height * 0.5 - h * 0.49)
  })
  const exp = $('experience')?.getBoundingClientRect()
  const skillArea = $('skills')?.getBoundingClientRect()
  const rects = cards.map((el) => el.getBoundingClientRect())
  root.style.setProperty('--read', String(max > 0 ? clamp(scrollY / max) : 0))
  if (centers.length) {
    let next = clamp(1 + (mark - centers[0]) / (small ? h * 0.38 : h * 0.61))
    for (let i = 1; i < centers.length; i++)
      next += clamp((mark - centers[i - 1]) / Math.max(1, centers[i] - centers[i - 1]))
    phase = reduced.matches ? 0 : next
    const active = next > 0.5 ? Math.round(next) : 0
    machine.dataset.active = String(active)
    stages.forEach((stage, i) => stage.classList.toggle('current', i + 1 === active))
    jobs.forEach((job, i) =>
      job.classList.toggle('current', i === jobCenters.indexOf(Math.min(...jobCenters))),
    )
    experienceLink?.classList.toggle('current', exp && exp.top < h * 0.5 && exp.bottom > h * 0.5)
    skillsLink?.classList.toggle(
      'current',
      skillArea && skillArea.top < h * 0.5 && skillArea.bottom > h * 0.5,
    )
    if (machineBox.top < h && machineBox.bottom > 0) {
      pointerX = reduced.matches ? 0 : pointerX + (aimX - pointerX) * 0.17
      pointerY = reduced.matches ? 0 : pointerY + (aimY - pointerY) * 0.17
      render()
      if (!reduced.matches && Math.abs(pointerX - aimX) + Math.abs(pointerY - aimY) > 0.002) schedule()
    }
  }
  cards.forEach((el, i) => {
    const rect = rects[i]
    if (!rect.height || rect.top > h || rect.bottom < 0) return
    const progress = reduced.matches ? 1 : clamp((h - rect.top) / Math.min(h * 0.43, rect.height + 120))
    el.style.setProperty('--progress', progress.toFixed(3))
    if (el.classList.contains('art0'))
      el.style.setProperty(
        '--scan',
        (reduced.matches ? 50 : 12 + clamp((h - rect.top) / (h + rect.height)) * 76) + '%',
      )
    if (el.classList.contains('bookmarks'))
      [...el.children].forEach((bar, n) => {
        const d = clamp(progress * 1.75 - n * 0.017)
        bar.style.transform = 'scaleY(' + (0.25 + 0.75 * d) + ') rotate(' + (1 - d) * 16 + 'deg)'
      })
  })
}
if (device) {
  const canvas = $('assembly')
  const fail = () => {
    sceneFailed = true
    device.classList.remove('ready')
  }
  canvas.addEventListener('webglcontextlost', fail)
  device.addEventListener('pointermove', (e) => {
    if (reduced.matches || e.pointerType !== 'mouse' || e.buttons) return
    const r = device.getBoundingClientRect()
    aimX = (2 * (e.clientX - r.x)) / r.width - 1
    aimY = (2 * (e.clientY - r.y)) / r.height - 1
    schedule()
  })
  device.addEventListener('pointerleave', () => {
    aimX = 0
    aimY = 0
    schedule()
  })
  if (!navigator.connection?.saveData) {
    import('./machine.js')
      .then(({ assembly }) => {
        renderScene = assembly(canvas)
        canvas.hidden = false
        schedule()
      })
      .catch(fail)
  }
}
addEventListener('scroll', schedule, { passive: true })
addEventListener('resize', schedule)
document.querySelectorAll('.role-detail').forEach((detail) => detail.addEventListener('toggle', schedule))
addEventListener('pageshow', schedule)
reduced.addEventListener('change', schedule)
document.fonts.ready.then(schedule)
schedule()

// Opacity stays above the text contrast threshold even during the entrance.
if ('IntersectionObserver' in window) {
  const enter = new IntersectionObserver(
    (items) => {
      for (const { target, isIntersecting } of items) {
        if (!isIntersecting) continue
        enter.unobserve(target)
        if (reduced.matches || target.getBoundingClientRect().top < innerHeight * 0.38) continue
        const i = target.matches('.card,.skill-group')
          ? [...target.parentElement.children].indexOf(target) % 3
          : 0
        target.animate(
          [
            { transform: 'translateY(23px)', opacity: 0.9 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 535, delay: i * 60, easing: 'cubic-bezier(.19,.78,.2,1)', fill: 'backwards' },
        )
      }
    },
    { threshold: 0.09 },
  )
  document
    .querySelectorAll(
      '.card,.cases article,.job,.skill-group,.entry,.shelf a,.case article,.stage,.head,.pageheading,footer .row',
    )
    .forEach((item) => enter.observe(item))
}
