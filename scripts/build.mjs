import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { hardware, cover } from './art.mjs'
const entries = JSON.parse(readFileSync('projects.json'))
const host = 'https://puneetrkrajput.github.io'
const git = 'https://github.com/PUNEETRKRAJPUT'
const email = 'puneetrkrajput@gmail.com'
const linked = 'https://www.linkedin.com/in/puneet-kumar-173111236/'
const esc = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const icon = (d, s = 20) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const arrow = icon('M5 12h14m-6-6 6 6-6 6')
const ext = icon('M6 18 18 6M6 6h12v12', 18)
const book = icon('M4 5q4-2 8 0 4-2 8 0v14q-4-2-8 0-4-2-8 0ZM12 5v14')
const gitIcon = `<svg aria-hidden="true" width="19" height="19" fill="currentColor" viewBox="0 0 24 24"><path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.57.1.78-.25.78-.55v-2.14c-3.2.69-3.87-1.36-3.87-1.36-.52-1.32-1.28-1.67-1.28-1.67-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.27-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.45.11-3.04 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.75.12 3.04a4.4 4.4 0 0 1 1.18 3.08c0 4.42-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.13c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z"/></svg>`
const display = icon('M3 4h18v13H3zM12 17v4M8 21h8')
const moon = icon('M20.5 14A9 9 0 0 1 10 3.5 8.6 8.6 0 1 0 20.5 14Z')
const sun = icon(
  'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.4 1.4m11.34 11.34 1.4 1.4M4.93 19.07l1.4-1.4m11.34-11.34 1.4-1.4',
)
const sound = icon('M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4')
const mute = icon('M3 10v4m4-8v12m5-9v6m4-5 5 5m0-5-5 5')
const down = icon('M12 4v16M6 14l6 6 6-6', 17)
const settings = `<div class="settings">
<button type="button" class="dial" id="sound" aria-label="Ambient music and interface sounds" aria-keyshortcuts="Alt+Shift+M" aria-pressed="false" title="Play ambient music and interface sounds (Alt+Shift+M)"><span class="off">${mute}</span><span class="on">${sound}</span></button>
<button type="button" class="dial" id="theme" aria-label="Choose appearance" aria-expanded="false" aria-controls="themes" title="Choose appearance">
<span class="Day">${sun}</span><span class="Night">${moon}</span><span class="Auto">${display}</span></button>
<div id="themes" role="group" aria-label="Appearance" hidden>${[
  ['system', 'System', display],
  ['light', 'Light', sun],
  ['dark', 'Dark', moon],
]
  .map(
    ([key, title, glyph]) =>
      `<button type="button" data-mode="${key}" aria-pressed="${key === 'system'}">${glyph}${title}</button>`,
  )
  .join('')}</div>
</div>`
const pages = []
function page(path, title, description, body) {
  const dest = path.endsWith('/') ? path + 'index.html' : path
  const url = host + path
  const active = path.startsWith('/projects/') ? '/projects/' : path
  const nav = [
    ['/projects/', 'Projects'],
    ['/library.html', 'Library'],
    ['/#experience', 'Experience'],
  ]
    .map(([url, label]) => `<a ${url === active ? 'aria-current="page"' : ''} href="${url}">${label}</a>`)
    .join('')
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}"><link rel="icon" href="/assets/icon.svg">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:image" content="${host}${path === '/projects/afterspan/' ? '/afterspan/preview.png' : '/assets/preview.png'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<script>
(function () {
  const root=document.documentElement
  let mode
  try { mode=localStorage.getItem('pk-theme') } catch {}
  root.dataset.mode=mode==='light'||mode==='dark'?mode:'system'
  root.dataset.scheme=root.dataset.mode==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):mode
})()
</script>
<link rel="stylesheet" href="/assets/main.css"><link rel="stylesheet" href="/assets/experience.css"><script src="/assets/main.js" defer></script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="wrap nav">
<a class="brand" href="/" aria-label="Puneet Kumar home"><img alt="" src="/assets/icon.svg" width="34" height="34">Puneet Kumar</a>
<nav id="links" aria-label="Main navigation">${nav}<a class="compact-talk" href="#contact">Let’s talk</a></nav>
${settings}
<a href="#contact" class="pill dark contact">Let’s talk ${ext}</a>
<button type="button" id="menu" aria-expanded="false" aria-label="Menu" aria-controls="links">${icon('M3 8h18M3 16h18')}</button>
</div><div class="reading" aria-hidden="true"></div></header>
<main id="main" class="wrap">${body}</main>
<footer id="contact"><div class="wrap">
<div class="row"><h2>Let’s talk<span>.</span></h2><a class="mail" href="mailto:${email}">${email} ${ext}</a></div>
<div class="foot row"><span>© 2026 Puneet Kumar · Gurugram, India</span><div><a href="${git}">GitHub ${ext}</a><a href="${linked}">LinkedIn ${ext}</a><a href="mailto:${email}?subject=R%C3%A9sum%C3%A9%20request">Request résumé ${ext}</a><a class="top-link" href="#main">Back to top ${down}</a></div></div>
</div></footer></body></html>`
  pages.push(url)
  mkdirSync('.' + dest.slice(0, dest.lastIndexOf('/')) + '/', { recursive: true })
  writeFileSync('.' + dest, html.replace(/[ \t]+$/gm, '') + '\n')
}
const link = (d) => '/projects/' + d.slug.toLowerCase() + '/'
const art = (n) =>
  `<div class="cover art${n}" aria-hidden="true"><div class="visual">${n === 1 || n === 2 ? cover(n) : `<img alt="" loading="lazy" width="400" height="236" src="/assets/cover${n}.svg">`}</div>${n === 0 ? '<span class="playhead"></span>' : ''}</div>`
const bySlug = (slug) => entries.find((d) => d.slug === slug)
const spotlight = ['afterspan', 'Redis-Quest', 'inside-the-engine'].map(bySlug)
const card = (d, i) =>
  `<a href="${link(d)}" class="card">${art(i)}<div class="row"><h3>${esc(d.title)}</h3>${arrow}</div><p>${esc(d.summary)}</p></a>`
const cards = `<div class="cards">${spotlight.map(card).join('')}</div>`
const all = `<a class="more" href="/projects/">All projects ${arrow}</a>`
for (let i = 0; i < 5; i++) writeFileSync(`assets/cover${i}.svg`, cover(i))
page(
  '/',
  'Puneet Kumar · Backend Engineer',
  'Backend engineer at Spyne in Gurugram. Explore my open-source tools, interactive learning projects and work on event-driven systems and production AI.',
  `<section class="hero" id="journey" aria-label="Introduction and request path">
<div class="intro">
<h1>Puneet<br>Kumar<span>.</span></h1>
<p>I’m a backend engineer at <strong><a href="#work">Spyne</a></strong>. I build event-driven systems, AI workflows and tools for learning how software works.</p>
<div class="actions"><a class="pill dark" href="/projects/">View projects ${arrow}</a><a class="pill light" href="${git}">${gitIcon} GitHub ${ext}</a></div>
<a href="#request" class="follow">${down} Follow an order</a>
</div>
<div class="machine">
<button id="device" type="button" aria-describedby="stack-description" aria-pressed="false">${hardware()}<canvas hidden aria-hidden="true" id="assembly"></canvas>
<span id="device-caption">${icon('M8 4 4 8l4 4M4 8h16m-4 4 4 4-4 4M4 16h16', 16)} <span>Explore the stack</span></span></button>
<span hidden id="stack-description">Node.js, Kafka and PostgreSQL</span><div class="labels" aria-hidden="true"><span>Node.js</span><span>Kafka</span><span>PostgreSQL</span></div>
</div>
<div id="request" aria-label="How an order reaches the warehouse">
<article class="stage" id="ingress"><div class="station"><span>01</span> Node.js API</div>
<h2>An order comes in<span>.</span></h2>
<p>Imagine a customer buys a camera. The API saves the order and an event in one transaction. If the write fails, both roll back.</p>
<code>POST /orders <b>201</b></code>
</article>
<article class="stage" id="queue"><div class="station"><span>02</span> Kafka</div>
<h2>The event travels<span>.</span></h2>
<p>A relay reads the outbox and publishes the event. A retry can deliver it twice, so the event keeps the same ID on every attempt.</p>
<code>order.created <b>evt_742</b></code>
</article>
<article class="stage" id="storage"><div class="station"><span>03</span> PostgreSQL</div>
<h2>One order, one row<span>.</span></h2>
<p>The warehouse consumer uses that ID to ignore repeats. If the order never shows up, where did the trail stop?</p>
<a class="more" href="/afterspan/">Investigate with Afterspan ${ext}</a>
</article></div>
</section>
<section id="code" class="section">
<div class="row head"><h2>Selected projects</h2>${all}</div>${cards}
</section>
<section id="work" class="section two"><div><h2>At work</h2><p class="note">Production systems at Spyne</p></div>
<div class="cases">
<article><div class="metric">9h <span>→</span> 1h</div><div class="runtime chart" aria-hidden="true"><div><span>Before</span><i></i><span>9h</span></div><div><span>After</span><i></i><span>1h</span></div></div><h3>Automotive image processing</h3><p>During my assignment at Spyne through Antino, I worked on image scoring and asynchronous processing for over 50,000 vehicles a day. We cut the pipeline’s runtime from nine hours to one.</p></article>
<article><div class="metric">300<span>+</span></div><div class="samples chart" aria-hidden="true"><svg viewBox="0 0 600 115" width="600" height="115"><defs><pattern id="tests" width="20" height="11.5" patternUnits="userSpaceOnUse"><rect x="2" y="1.75" width="16" height="8" rx="2" fill="currentColor"/></pattern></defs><rect width="600" height="115" fill="url(#tests)"/></svg></div><h3>Testing AI agents</h3><p>I built an evaluation suite with more than 300 scenarios to catch regressions in AI workflows. For dealership review replies, the agent drafts a response and a person approves it before it goes out.</p></article></div>
</section>
<section id="experience" class="section two"><div><h2>Experience</h2></div><div class="history">
<div class="job"><div class="row"><h3>Spyne</h3><span>Jan 2026 – Present</span></div><p>Software Development Engineer I · Backend</p></div>
<div class="job"><div class="row"><h3>Antino</h3><span>Feb 2024 – Dec 2025</span></div><p>Trainee, then Associate Software Developer</p></div>
<div class="job"><div class="row"><h3>GLA University</h3><span>2020 – 2024</span></div><p>B.Tech in Computer Science and Engineering</p></div>
<div class="job"><h3>Toolkit</h3><p>TypeScript, Node.js, NestJS, PostgreSQL, MongoDB, Redis, Kafka, AWS, Docker, Jest and Braintrust.</p></div>
</div></section>
<section class="section two" id="reading-list"><div><h2>Learning library</h2><p class="note">Guides and hands-on practice</p></div>
<div><div class="bookmarks" aria-hidden="true">${Array.from({ length: 44 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><h3>Backend Zero to Hero</h3><p>Work through 130 interview questions in English and Hinglish. Start with the basics, then follow the diagrams into production systems.</p><div class="actions"><a href="/backend-zero-to-hero/" class="pill light">${book} Open guide</a><a href="/library.html" class="more">Browse library ${arrow}</a></div></div></section>`,
)
const categories = ['All', ...new Set(entries.map((d) => d.category))]
const row = (
  d,
) => `<article id="${d.slug}" class="entry" data-category="${d.category}" data-title="${esc(d.title)}" data-name="${esc([d.slug, d.title, d.category, d.language, d.stack, d.summary].join(' ').toLowerCase())}">
<div><h3><a href="${d.notes ? link(d) : d.repo}">${esc(d.title)} ${d.notes ? arrow : ext}</a></h3><span class="meta">${d.fork ? 'Fork · ' : ''}${d.language} · ${d.year}</span></div>
<p>${esc(d.summary)}</p>
<div class="entrylinks">${d.demo ? `<a href="${d.demo}">Open ${ext}</a>` : ''}${d.docs ? `<a href="${d.docs}">Docs ${ext}</a>` : ''}<a href="${d.repo}">Source ${ext}</a></div>
</article>`
page(
  '/projects/',
  'Projects · Puneet Kumar',
  'Find public repositories, working demos, tools, source code and learning projects by Puneet Kumar.',
  `<div class="pageheading"><h1>Projects<span>.</span></h1><p>My public repositories, from the tools I use today to my first experiments on the web.</p></div>
<div class="search"><label>${icon('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6')}<input id="query" type="search" placeholder="Search projects or technologies" aria-label="Search projects or technologies"><kbd>/</kbd></label>
<div id="categories">${categories.map((c, i) => `<button aria-pressed="${i === 0}" data-value="${c}">${c} <small>${entries.filter((d) => i === 0 || d.category === c).length}</small></button>`).join('')}</div></div>
<section id="selected"><h2>Selected projects</h2>${cards}</section>
<section id="directory"><div class="archive-index"><div class="row head"><h2>Repository index</h2><span class="meta" id="results" role="status">${entries.length} projects</span></div>
<div class="disk-stage" aria-hidden="true" hidden>
<div id="disk" class="disk">
  <div class="shutter"><i></i></div><div class="disk-tabs"></div>
  <div class="disk-label"><span id="disk-category"></span><strong id="disk-name"></strong><div><span id="disk-meta"></span><span id="disk-count"></span></div></div>
</div></div></div><div class="entries">
${entries.map(row).join('')}<div id="empty" hidden><p>No projects match those filters.</p><button class="pill light">Clear filters</button></div></div>
</section>`,
)
for (const d of entries) {
  const i = spotlight.includes(d) ? spotlight.indexOf(d) : d.slug === 'DDIA-REEL-ENGINE' ? 3 : 4
  if (!d.notes) continue
  page(
    link(d),
    d.title + ' · Puneet Kumar',
    d.summary,
    `<div class="case"><a class="more" href="/projects/">← All projects</a>
 <div class="caseintro"><div><div class="meta">${d.label}</div><h1>${esc(d.title)}<span>.</span></h1><p>${esc(d.summary)}</p>
 <div class="actions"><a class="pill dark" href="${d.demo || d.docs}">${d.action} ${ext}</a><a class="pill light" href="${d.repo}">${gitIcon} Source ${ext}</a></div></div>
 ${i >= 0 ? art(i) : ''}</div>
 <div class="section two"><div><h2>How it works</h2><p class="note">${esc(d.stack)}</p></div><div>${d.notes.map(([h, p]) => `<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')}
 ${d.extra ? `<a class="more" href="${d.extra}">${d.extraLabel} ${arrow}</a>` : ''}
 </div></div></div>`,
  )
}
const [after, redis, js] = spotlight
const reels = bySlug('DDIA-REEL-ENGINE'),
  dock = bySlug('dock-and-roll')
const shelf = [
  [
    'Backend Zero to Hero',
    'Interview guide',
    '130 questions in English and Hinglish, with diagrams and progress tracking.',
    '/backend-zero-to-hero/',
  ],
  [after.title, 'Event reconciliation', after.summary, after.demo],
  [
    'Afterspan drills',
    'Incident drills',
    'Practice an on-call decision with a checkout incident, trace evidence and a recovery replay.',
    host + '/afterspan/?drill=cold-start#studio',
  ],
  [redis.title, 'Local game', redis.summary, redis.docs],
  [
    'Redis command index',
    'Reference',
    'Look up a Redis command and jump to the levels that teach it.',
    redis.docs + 'commands.html',
  ],
  [js.title, 'Browser game', js.summary, js.demo],
  [reels.title, 'Studio guide', reels.summary, reels.docs],
  [dock.title, 'In development', dock.summary, dock.docs],
  [
    'Earlier projects',
    'Archive',
    'Browse the earlier portfolio and web experiments in the repository index.',
    '/projects/?category=Portfolio',
  ],
]
page(
  '/library.html',
  'Learning library · Puneet Kumar',
  'Backend guides, interactive lessons, incident drills and command references by Puneet Kumar.',
  `<div class="pageheading"><h1>Library<span>.</span></h1><p>Guides, games and references for learning backend engineering.</p></div><section class="shelf" aria-label="Learning resources">${shelf.map(([name, kind, description, url]) => `<a href="${url}"><span class="meta">${esc(kind)}</span><div><h2>${esc(name)}</h2><p>${esc(description)}</p></div>${arrow}</a>`).join('')}</section>`,
)
writeFileSync(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages, host + '/backend-zero-to-hero/'].map((url) => '<url><loc>' + url + '</loc></url>').join('\n')}\n</urlset>\n`,
)
