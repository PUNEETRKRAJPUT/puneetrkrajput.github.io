// Exploded server illustration. All coordinates live in a 640 × 560 viewBox.
// Front plates are local to each layer so gestures move a whole assembly.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const shade = (id, stops, axis = '') =>
  `<linearGradient id="${id}" ${axis}>${stops.map(([x, c]) => `<stop offset="${x}%" stop-color="${c}"/>`).join('')}</linearGradient>`
const diamond =
  'M-178 -9 L-19 -89 Q0 -98 19 -89 L178 -9 Q196 0 178 9 L19 89 Q0 98 -19 89 L-178 9 Q-196 0 -178 -9Z'
function side(h) {
  return `M-187 0 L-187 ${h} Q-187 ${h + 5} -178 ${h + 9} L-19 ${h + 89} Q0 ${h + 98} 19 ${h + 89} L178 ${h + 9} Q187 ${h + 5} 187 ${h} L187 0Z`
}
const screw = `<g stroke="#72726e" stroke-width=".8"><circle r="4" fill="#b7b7b2"/><path d="M-2 2 2 -2M-2 -2 2 2"/></g>`
const led = (x, y, c) =>
  `<circle cx="${x}" cy="${y}" r="6" fill="#131415"/><circle cx="${x}" cy="${y}" r="4" fill="${c}"/><circle cx="${x}" cy="${y}" r="5" filter="url(#glow)" fill="${c}"/>`
const logo = `<path d="M-54 -39 -12 0 -54 39" fill="none" stroke="#272725" stroke-width="19" stroke-linejoin="round"/><path d="M7 34 H62" stroke="#ff521e" stroke-width="18"/>`
function face(type, h, content, front, right) {
  return `<path d="${side(h)}" fill="url(#${type}wall)"/>
<path d="${diamond}" fill="url(#${type}top)" stroke="${type === 'base' ? '#787a78' : type === 'hot' ? '#ffac63' : '#fff'}" stroke-width="1.6"/>
<path d="${diamond}" fill="url(#grain)" opacity=".22"/>
${content}
<g transform="matrix(1 .503 0 1 -178 9)">${front}</g>
<g transform="matrix(1 -.503 0 1 19 89)">${right}</g>`
}
const wires = repeat(
  4,
  (i) =>
    `<path d="M-146 ${i * 8 - 45}h70l25 25h100l34 -34h32M-111 ${i * 8 + 20}h52l25 25h77l19 -19h65" stroke="#f6ede3" stroke-width="1.3" fill="none" opacity=".8"/>`,
)
const base = face(
  'base',
  49,
  `<path d="${diamond}" transform="scale(.88)" fill="#232421" stroke="#81847e"/><path d="${diamond}" transform="scale(.8)" fill="url(#holes)"/>`,
  `${repeat(3, (i) => `<g transform="translate(${18 + i * 32} 12)"><rect width="24" height="23" rx="3" fill="#818380"/><path d="M2 2h20v15h-5v4H7v-4H2z" fill="#101112"/>${repeat(6, (j) => `<rect x="${5 + j * 2.6}" y="2" width="1.4" height="5" fill="#dfbe87"/>`)}</g>`)}
${led(129, 23, '#fc5c1d')}${led(147, 23, '#b6fa92')}`,
  `${repeat(23, (i) => `<rect x="${11 + i * 6.3}" y="10" width="3.5" height="27" rx="1.7" fill="#080909" stroke="#474946" stroke-width=".6"/>`)}`,
)
const hot = face(
  'hot',
  32,
  `<path d="${diamond}" transform="scale(.9)" fill="#ff671f" stroke="#ffbc87" stroke-width="2"/>${wires}<path d="${diamond}" transform="scale(.67)" fill="#ff7938" stroke="#ffd19f" stroke-width="1.5"/>`,
  `<path d="M4 27H162" stroke="#ffab78" stroke-width="1.5"/>${repeat(20, (i) => `<rect x="${9 + i * 7.4}" y="6" width="3.2" height="14" rx="1.5" fill="${i < 14 ? '#fff4cf' : '#bd3508'}" opacity=".9"/>`)}`,
  `<path d="M-3 27H160" stroke="#ffb97b" stroke-width="1.5"/><text x="17" y="19" fill="#fff6d4" font-family="Plex,monospace" font-size="11" letter-spacing="2">QUEUE / 02</text>${led(136, 13, '#ffd896')}`,
)
const lid = face(
  'lid',
  48,
  `<path d="${diamond}" transform="scale(.93)" fill="none" stroke="#c4c3bd" stroke-width="1.4"/>
<g transform="matrix(.95 .48 -.95 .48 0 0)">
${[
  [73, 73],
  [73, -73],
  [-73, 73],
  [-73, -73],
]
  .map(([x, y]) => `<g transform="translate(${x} ${y})">${screw}</g>`)
  .join('')}
<g transform="scale(.95)">${logo}</g></g>`,
  `<rect x="13" y="11" width="93" height="24" rx="6" fill="#f6f6f3" stroke="#b6b5b0"/><rect x="14" y="11" width="92" height="22" rx="5" fill="#21221f"/>
<text x="25" y="26" fill="#efefeb" font-size="11.5" font-family="Plex,monospace" letter-spacing="1.5">API / 01</text>
${led(131, 22, '#fd621e')}<circle cx="148" cy="22" r="4.7" fill="#858681"/>`,
  `<rect x="10" y="9" width="135" height="27" rx="5" fill="url(#vents)"/>`,
)
const cable = `<g stroke="#858581" stroke-width="1" fill="none" stroke-dasharray="4 6">
<path d="M134 116v241M506 116v241M320 222v224M320 38v225"/>
<path d="M42 291 320 430 600 290M42 355 320 494 600 354M86 270 320 153 554 270"/>
</g>`
export function hardware() {
  return `<svg viewBox="0 0 640 560" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<defs>
${shade(
  'lidtop',
  [
    [0, '#fafaf7'],
    [43, '#fcfcfa'],
    [80, '#dbdbd6'],
    [100, '#c0c0bb'],
  ],
  'x2="80%" y2="100%"',
)}
${shade('lidwall', [
  [0, '#c7c7c1'],
  [2, '#e1e0dc'],
  [41, '#eaeae7'],
  [48, '#d9d9d5'],
  [52, '#adada9'],
  [94, '#b7b8b3'],
  [100, '#969793'],
])}
${shade('hottop', [
  [0, '#ffac63'],
  [65, '#fe5816'],
  [100, '#ff7d3e'],
])}
${shade('hotwall', [
  [0, '#ef3b08'],
  [3, '#ff651e'],
  [44, '#fc4e0b'],
  [50, '#ff7a42'],
  [55, '#e83500'],
  [97, '#e94b0a'],
  [100, '#bc2a00'],
])}
${shade('basetop', [
  [0, '#757773'],
  [65, '#363735'],
  [100, '#444543'],
])}
${shade('basewall', [
  [0, '#222321'],
  [4, '#444542'],
  [40, '#363734'],
  [48, '#494a47'],
  [53, '#222320'],
  [90, '#2e302c'],
  [100, '#151614'],
])}
<pattern id="grain" width="3" height="3" patternUnits="userSpaceOnUse"><circle r=".6" fill="#413f3a" cx="1.5" cy="1.5"/></pattern>
<pattern id="holes" width="7" height="4" patternUnits="userSpaceOnUse"><ellipse rx="2" ry="1.2" fill="#676763" cx="3.5" cy="2"/></pattern>
<pattern id="vents" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.85" fill="#484a45"/></pattern>
<filter id="cast" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<g class="draft">${cable}${[
    [84, 153],
    [555, 153],
    [84, 412],
    [555, 412],
  ]
    .map(([x, y]) => `<path d="M${x - 6} ${y}h12m-6 -6v12" stroke="currentColor"/>`)
    .join('')}</g>
<g transform="translate(320 405)"><path d="${diamond}" opacity=".18" filter="url(#cast)"/></g>
<g id="rack">
<g data-z="1"><g transform="translate(320 324)">${base}<path d="${diamond}" fill="#ff4d00" filter="url(#cast)" opacity=".23"/></g></g>
<g data-z="0"><g transform="translate(320 243)"><path d="${diamond}" fill="#ff530c" opacity=".26" filter="url(#cast)" transform="translate(0 39)"/>${hot}</g></g>
<g data-z="-1"><g transform="translate(320 142)"><path d="${diamond}" opacity=".25" filter="url(#cast)" transform="translate(0 62)"/>${lid}</g></g>
</g>
</svg>`
}
export function cover(n) {
  const wrap = (inner) =>
    `<svg viewBox="0 0 400 236" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`
  if (n === 3)
    return wrap(`
    <g transform="translate(200 118) rotate(-8)">
      <rect x="-118" y="-72" width="248" height="160" rx="12" fill="#896326" stroke="#603818"/>
      <rect x="-126" y="-81" width="248" height="160" rx="12" fill="#242121" stroke="#473111"/>
      ${repeat(18, (i) => `<rect x="${-117 + i * 13}" y="-73" rx="2" width="8" height="8" fill="#f9db9e"/><rect x="${-117 + i * 13}" y="63" rx="2" width="8" height="8" fill="#f9db9e"/>`)}
      <rect x="-117" y="-58" width="231" height="87" rx="3" fill="#f8eac2"/>
      <g stroke="#5f491d" stroke-width="1.5"><path d="M-74 -14H-40L-17-38M-40-14 -17 9M5-38H29L50-14M5 9H29L50-14H80" fill="none"/>
      ${[
        [-84, -14, '#d68544'],
        [-8, -38, '#ffc34d'],
        [-8, 9, '#ffc34d'],
        [87, -14, '#d68544'],
      ]
        .map(([x, y, c]) => `<rect x="${x - 13}" y="${y - 9}" width="26" height="18" rx="3" fill="${c}"/>`)
        .join('')}</g>
      ${repeat(75, (i) => `<path d="M${-112 + i * 3} ${45 - 9 * Math.sin(i * 0.22) * Math.cos(i * 2.35)}V${45 + 9 * Math.sin(i * 0.22) * Math.cos(i * 2.35)}" stroke="#ffb865" stroke-width="1.5"/>`)}
      <circle cx="92" cy="29" r="36" fill="#ff6743" stroke="#452816" stroke-width="2"/>
      <path d="M84 14 106 29 84 44Z" fill="#fff6da"/>
    </g>`)
  if (n === 4)
    return wrap(`
    <path d="M0 100 265 232M0 50 372 236M378 30 35 204M383 81 78 236" stroke="#134879" opacity=".38" stroke-dasharray="4 5"/>
${[
      [204, 59, '#1460ca', '#0d3b89', '#478af1'],
      [111, 86, '#2985de', '#2350a1', '#68bbff'],
      [244, 112, '#fff3df', '#dac3ac', '#fffdf0'],
    ]
      .map(
        ([x, y, front, side, roof]) => `
     <g transform="translate(${x} ${y})">
     <path d="M-91 0 19-55 92-19 -18 36z" fill="${roof}" stroke="#133e77"/>
     <path d="M-91 0 -18 36v52l-73-36z" fill="${side}" stroke="#133e77"/>
     <path d="M-18 36 92-19V33L-18 88z" fill="${front}" stroke="#133e77"/>
     <g transform="matrix(1,-.5,0,1,-14,39)" stroke="#133e77" stroke-width="2" opacity=".65">${repeat(13, (i) => `<path d="M${i * 8} 1v40"/>`)}</g>
     <path d="M-85 12 -23 43v35l-62-31zM-53 30v34" fill="none" stroke="#102955" stroke-width="2"/>
     </g>`,
      )
      .join('')}`)
  if (n === 0)
    return wrap(
      `<defs><pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#32403a"/></pattern></defs><rect width="400" height="236" fill="url(#dots)"/>${repeat(
        29,
        (i) => {
          const t = i / 29
          const points = repeat(180, (j) => {
            const x = j * 2.4 - 10,
              y =
                117 +
                t * 82 -
                70 * Math.exp(-(((x - 180 - 26 * Math.sin(t * 4)) / 36) ** 2)) * (1.44 - 0.5 * t) -
                42 * Math.exp(-(((x - 280) / 26) ** 2)) +
                Math.sin(x / 28 + t * 5) * 10
            return ` ${x.toFixed(1)},${y.toFixed(1)}`
          })
          return `<polyline fill="none" stroke="hsl(${150 - 72 * t},95%,70%)" stroke-opacity="${0.47 + t * 0.5}" points="${points}"/>`
        },
      )}<path d="M200 20V212" stroke="#eeffbc" opacity=".6" stroke-dasharray="3 4"/><circle cx="200" cy="71" r="4" fill="#c0ff79"/>`,
    )
  if (n === 1)
    return wrap(`<defs>${shade('red', [
      [0, '#ba1611'],
      [49, '#c9230c'],
      [50, '#981900'],
      [100, '#b11b04'],
    ])}${shade('ruby', [
      [0, '#ff623a'],
      [100, '#f21e0e'],
    ])}</defs>
<path d="M0 195 400 2M0 235 400 42M0 0 400 193M0 40 400 233" stroke="#bc5a3c" opacity=".25" stroke-dasharray="4 4"/>
<g transform="translate(200 87) scale(.52)">${[116, 58, 0].map((y) => `<g transform="translate(0 ${y})"><g class="redis-slab"><path d="${side(36)}" fill="url(#red)"/><path d="${diamond}" fill="url(#ruby)"/></g></g>`).join('')}
<g class="top-slab"><g fill="#fff2db"><ellipse cx="-65" rx="34" ry="17"/><path d="M5 -70 20 -52 54 -52 28 -41 42 -23 5 -34 -28 -23 -17 -40 -44 -52 -10 -52Z"/><path d="m-24 30 72 -12 -15 43Z"/></g><path d="M50 -4 96 -27 137 -5 91 17z" fill="#8d1d0b"/><path d="M96 -27V14L137 -5Z" fill="#e39168"/></g></g>`)
  return wrap(
    `<g transform="translate(200 121) rotate(-9)"><rect x="-100" y="-49" width="243" height="143" fill="#8471dd" stroke="#43396a" stroke-width="1.5" rx="13"/><rect x="-112" y="-64" width="243" height="143" fill="#aa97ff" stroke="#43396a" stroke-width="1.5" rx="13"/><rect x="-125" y="-80" width="243" height="143" fill="#fffbf2" stroke="#43396a" stroke-width="1.5" rx="13"/><path d="M-125 -52H118" stroke="#43396a"/>${repeat(3, (i) => `<circle cx="${-109 + i * 11}" cy="-66" r="3.2" fill="#43396a"/>`)}<path d="M-100 -25h58m-40 19h89m-89 19h55m-73 19h80" stroke="#9980ec" stroke-width="8" stroke-linecap="round"/><g class="js-badge"><rect x="34" y="-17" width="95" height="95" rx="11" stroke="#43396a" fill="#fce35c" stroke-width="1.6" transform="rotate(16 80 30)"/><text font-family="Inter,sans-serif" font-weight="700" font-size="48" x="62" y="61" fill="#27252a" transform="rotate(16 80 30)">JS</text></g></g>`,
  )
}
