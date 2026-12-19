import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
const read = (p) => readFileSync(p, 'utf8')
const data = JSON.parse(read('projects.json'))
const names = new Set()
for (const d of data) {
  assert.ok(/^[a-z0-9._-]+$/i.test(d.slug))
  assert(!names.has(d.slug.toLowerCase()), d.slug)
  names.add(d.slug.toLowerCase())
  assert.equal(d.repo, 'https://github.com/PUNEETRKRAJPUT/' + d.slug)
  for (const key of ['title', 'summary', 'category', 'language']) assert(d[key].trim())
  for (const link of [d.demo, d.docs, d.extra].filter(Boolean)) {
    const url = new URL(link)
    assert.equal(url.protocol, 'https:')
    assert.notEqual(url.hostname, 'puneetrkrajput.github.io', link)
  }
  assert.equal(typeof d.fork, 'boolean')
  if (d.notes) assert.ok(d.stack && d.action && (d.demo || d.docs))
}
const paths = [
  '/',
  '/projects/',
  '/library.html',
  ...data.filter((d) => d.notes).map((d) => '/projects/' + d.slug.toLowerCase() + '/'),
]
const file = (path) => '.' + path + (path.endsWith('/') ? 'index.html' : '')
for (const asset of [
  'machine.js',
  'vendor/three.js',
  'vendor/three-LICENSE.txt',
  'vendor/skill-icons-LICENSE.txt',
  'Puneet-Kumar-Resume.pdf',
  'career.css',
]) {
  assert.ok(existsSync('assets/' + asset), asset)
}
const root = 'https://puneetkumar.in'
assert.equal(read('CNAME').trim(), new URL(root).hostname)
assert.equal(read('robots.txt').trim(), 'Sitemap: ' + root + '/sitemap.xml')
const locations = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
assert.deepEqual(locations.sort(), [...paths, '/backend-zero-to-hero/'].map((p) => root + p).sort())
for (const path of paths) {
  const html = read(file(path))
  assert(html.includes('rel="canonical" href="' + root + path + '"'))
  assert(html.includes('property="og:url" content="' + root + path + '"'))
  assert(html.includes('property="og:image" content="' + root + '/'))
  assert.equal(html.match(/<h1>/g)?.length, 1)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const control of ['theme', 'sound']) assert.ok(ids.includes(control), path + ' ' + control)
  assert.equal(html.match(/download="Puneet-Kumar-Resume.pdf"/g)?.length, path === '/' ? 3 : 1)
  assert.equal(html.match(/href="tel:\+\d{12}"/g)?.length ?? 0, path === '/' ? 1 : 0)
  if (path === '/') {
    for (const section of ['device', 'ingress', 'queue', 'storage', 'work', 'experience', 'skills'])
      assert.ok(ids.includes(section), section)
    assert.equal(html.match(/class="skill-group"/g)?.length, 9)
    assert.equal(html.match(/class="role-detail"/g)?.length, 2)
    assert(!html.split('<div class="intro">')[1].split('<div class="machine">')[0].includes('Spyne'))
    const skills = html.split('<section id="skills"')[1].split('</section>')[0]
    assert(!/<span>(?:Go|Gin|Golang|C|C\+\+|Redux|React Query)<\/span>/.test(skills))
    for (const name of ['Next.js', 'React.js', 'TypeScript', 'LiveKit', 'Vapi', 'HTML5', 'CSS3'])
      assert(skills.includes('>' + name + '<'))
  }
  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(href, root + path)
    if (url.origin !== root) continue
    const local = file(url.pathname)
    if (!existsSync(local)) {
      assert(
        data.some((d) =>
          [d.demo, d.docs, d.extra].some(
            (dest) =>
              dest &&
              new URL(dest).origin === root &&
              new URL(dest).pathname !== '/' &&
              url.pathname.startsWith(new URL(dest).pathname),
          ),
        ),
        href,
      )
    } else if (url.hash) assert.ok(read(local).includes('id="' + url.hash.slice(1) + '"'), href)
  }
}
assert.equal((read(file('/projects/')).match(/class="entry"/g) || []).length, data.length)
console.log('Checked', paths.length, 'pages and', data.length, 'public projects.')

if (process.argv.includes('--public')) {
  // Query only the anonymous public endpoint. No account credentials or write access.
  const publicNames = new Set()
  for (let page = 1; ; page++) {
    const result = await fetch(
      'https://api.github.com/users/PUNEETRKRAJPUT/repos?type=owner&per_page=100&page=' + page,
      { signal: AbortSignal.timeout(15000) },
    )
    if (!result.ok) throw Error('GitHub inventory check failed with HTTP ' + result.status)
    const list = await result.json()
    for (const d of list) if (!d.private) publicNames.add(d.name.toLowerCase())
    if (list.length < 100) break
  }
  for (const name of publicNames) if (!names.has(name)) console.error('New public repository to review', name)
  if ([...names].some((name) => !publicNames.has(name)))
    console.error('A listed project was renamed, removed or made private. Review the directory.')
  assert.deepEqual(publicNames, names, 'Review projects.json against the public profile')
  const urls = new Set(
    data.flatMap((d) => [d.demo, d.docs, d.extra]).filter((u) => u && new URL(u).origin === root),
  )
  for (const url of urls) {
    const r = await fetch(url, { signal: AbortSignal.timeout(15000) })
    assert.equal(r.status, 200, url)
    if (!new URL(url).hash) await r.body?.cancel()
    else assert.ok((await r.text()).includes('id="' + new URL(url).hash.slice(1) + '"'), url)
  }
  console.log('Public inventory and linked GitHub Pages destinations verified.')
}
