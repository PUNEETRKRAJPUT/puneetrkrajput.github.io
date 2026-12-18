// The model is constructed from real surfaces in local coordinates. No downloads
// beyond the small Three.js runtime and no loop after the interaction settles.
import * as T from './vendor/three.js'

const half = Math.PI / 2
const clamp = (x) => Math.max(0, Math.min(1, x))
const smooth = (n) => {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}
function bitmap(w, h, paint) {
  const image = document.createElement('canvas')
  image.width = w
  image.height = h
  paint(image.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(image)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
const paint = (color, roughness = 0.45, metalness = 0.23) =>
  new T.MeshStandardMaterial({ color, roughness, metalness })
const flat = (color) => new T.MeshBasicMaterial({ color })
const decal = (map) => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
function part(parent, geo, material, x, y, z, rx = 0, ry = 0, rz = 0) {
  const object = new T.Mesh(geo, material)
  object.position.set(x, y, z)
  object.rotation.set(rx, ry, rz)
  parent.add(object)
  return object
}
function box(group, mat, x, y, z, w, h, d, r = 0) {
  const geometry = r ? new T.RoundedBoxGeometry(w, h, d, r > 0.1 ? 4 : 2, r) : new T.BoxGeometry(w, h, d)
  return part(group, geometry, mat, x, y, z)
}
function plate(parent, material, x, y, z, w, h, rx = 0, ry = 0) {
  return part(parent, new T.PlaneGeometry(w, h), material, x, y, z, rx, ry)
}
function textPanel(parent, text, x, y, z, w, h, color, ry = 0) {
  const texture = bitmap(512, 80, (ctx, cw, ch) => {
    ctx.font = '600 60px monospace'
    ctx.fillStyle = color
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 0, ch * 0.5, cw)
  })
  return plate(parent, decal(texture), x, y, z, w, h, 0, ry)
}
// Batch pins, vents and fasteners into one draw per finish per module.
function batch(group) {
  const groups = new Map()
  for (const mesh of group.children) {
    if (mesh.material.transparent) continue
    const list = groups.get(mesh.material) || []
    list.push(mesh)
    groups.set(mesh.material, list)
  }
  for (const [material, meshes] of groups) {
    if (meshes.length < 2) continue
    const buffers = meshes.map((mesh) => {
      mesh.updateMatrix()
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry
      return g.applyMatrix4(mesh.matrix)
    })
    const merged = T.mergeGeometries(buffers)
    group.remove(...meshes)
    part(group, merged, material, 0, 0, 0)
    for (const b of buffers) b.dispose()
  }
}
function shadow(strength = 0.6) {
  const tex = bitmap(256, 256, (ctx) => {
    ctx.fillStyle = '#000'
    ctx.filter = 'blur(15px)'
    ctx.beginPath()
    ctx.roundRect(33, 33, 190, 190, 28)
    ctx.fill()
  })
  const mat = decal(tex)
  mat.opacity = strength
  return mat
}

export function assembly(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' })
  if (!gl) throw Error('WebGL unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-4, 4, 3.5, -3.5, 0.1, 80)
  const frame = new T.Group()
  scene.add(frame)
  // Angular studio cards reflected by the chamfers of the enclosure.
  const studio = bitmap(512, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    for (const [t, c] of [
      [0, '#f3f5fa'],
      [0.29, '#aab1c4'],
      [0.47, '#454955'],
      [0.62, '#76737a'],
      [1, '#24212b'],
    ])
      grad.addColorStop(t, c)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'white'
    ctx.fillRect(8, 38, 62, 116)
    ctx.fillRect(209, 39, 78, 90)
    ctx.fillRect(335, 63, 17, 110)
    ctx.fillStyle = '#171a20'
    ctx.fillRect(299, 58, 29, 124)
    ctx.fillRect(79, 88, 35, 80)
  })
  studio.mapping = T.EquirectangularReflectionMapping
  scene.environment = studio
  scene.environmentIntensity = 0.96
  const key = new T.DirectionalLight('#fff4df', 1.87)
  key.position.set(-4, 7, 5)
  const rim = new T.DirectionalLight('#dce6ff', 1.36)
  rim.position.set(5, 2, -4)
  const bounce = new T.DirectionalLight('#ff7843', 0.75)
  bounce.position.set(-2, -1, 3)
  scene.add(key, rim, bounce, new T.HemisphereLight(0xfffcf4, 0x706b63, 0.54))
  const silver = paint(0xe4e2de, 0.32, 0.48),
    aluminum = paint(0x918e89, 0.33, 0.68)
  const dark = paint(0x353638, 0.44, 0.6),
    matte = paint(0x191a1d, 0.57, 0.3),
    hole = flat(0x100e10)
  const copper = paint(0xf77727, 0.32, 0.58),
    wire = paint(0xffbc6d, 0.42, 0.32)
  const orange = paint(0xff5310, 0.31, 0.21),
    punch = flat(0xf34b17)
  const screen = flat(0x181a1b),
    white = flat(0xfff1dc),
    gold = paint(0xd3984c, 0.34, 0.6)
  const green = flat(0xb0f47f),
    amber = flat(0xff741c)
  const modules = Array.from({ length: 3 }, () => new T.Group())
  const [top, bus, base] = modules
  frame.add(...modules)
  function lamp(group, x, y, z, mat) {
    part(group, new T.CylinderGeometry(0.058, 0.058, 0.02, 18), hole, x, y, z, half)
    part(group, new T.CylinderGeometry(0.037, 0.037, 0.026, 18), mat, x, y, z + 0.006, half)
  }
  function connector(group, x, y, z) {
    box(group, aluminum, x, y, z, 0.545, 0.39, 0.03, 0.015)
    box(group, hole, x, y + 0.035, z + 0.016, 0.462, 0.254, 0.018)
    box(group, hole, x, y - 0.095, z + 0.018, 0.225, 0.125, 0.018)
    for (let j = 0; j < 8; j++)
      box(group, gold, x - 0.166 + j * 0.047, y + 0.106, z + 0.027, 0.021, 0.098, 0.018)
  }
  function vents(group, x, y, w, n, material) {
    for (let i = 0; i < n; i++) {
      const z = (i - (n - 1) * 0.5) * w
      box(group, material, x, y, z, 0.015, 0.42, 0.067, 0.007)
    }
  }
  function bolt(group, x, y, z) {
    part(group, new T.CylinderGeometry(0.061, 0.061, 0.012, 18), aluminum, x, y, z)
    for (const turn of [-0.785, 0.785])
      box(group, dark, x, y + 0.007, z, 0.068, 0.004, 0.013).rotation.y = turn
  }
  // Enamel API chassis with a satin lid and a mechanically separate front panel.
  box(top, silver, 0, 0, 0, 4.24, 0.79, 3.66, 0.181)
  box(top, aluminum, 0, -0.309, 0, 4.18, 0.055, 3.6, 0.027)
  box(top, matte, 0, -0.398, 0, 3.88, 0.069, 3.28, 0.034)
  box(top, screen, -0.73, 0.008, 1.83, 1.94, 0.353, 0.065, 0.03)
  textPanel(top, 'API  /  01', -0.631, 0.008, 1.867, 1.59, 0.234, '#f5f5f0')
  for (const x of [-1.704, 1.704]) for (const z of [-1.427, 1.427]) bolt(top, x, 0.397, z)
  // Embossed command prompt, shared with the portfolio monogram.
  for (const sign of [1, -1])
    box(top, matte, -0.43, 0.416, sign * 0.19, 0.737, 0.055, 0.183, 0.025).rotation.y = sign * 0.665
  box(top, punch, 0.477, 0.416, 0.382, 0.948, 0.055, 0.183, 0.025)
  lamp(top, 0.58, 0, 1.836, amber)
  lamp(top, 0.787, 0, 1.836, green)
  for (const x of [-2.118, 2.118]) vents(top, x, 0, 0.118, 24, hole)
  for (let i = 0; i < 30; i++) box(top, hole, -1.71 + i * 0.118, 0, -1.831, 0.066, 0.39, 0.018, 0.008)

  // Queue card with dual signal traces, a pin header and a dark ceramic chip.
  box(bus, orange, 0, 0, 0, 4.27, 0.475, 3.68, 0.12)
  box(bus, copper, 0, 0.227, 0, 4.08, 0.06, 3.495, 0.029)
  box(bus, orange, 0, 0.256, 0, 3.99, 0.039, 3.4, 0.018)
  box(bus, matte, 0, 0.302, 0, 1.41, 0.105, 1.1, 0.051)
  for (let i = -7; i <= 7; i++) {
    for (const side of [-1, 1]) {
      box(bus, gold, i * 0.084, 0.298, side * 0.576, 0.045, 0.036, 0.13)
      box(bus, wire, i * 0.111, 0.277, side * 1.103, 0.021, 0.009, 0.68)
      box(bus, wire, side * 1.33, 0.277, i * 0.12, 0.62, 0.009, 0.02)
    }
  }
  for (let i = 0; i < 29; i++)
    box(bus, i < 19 ? white : copper, -1.74 + i * 0.123, 0, 1.846, 0.06, 0.214, 0.013)
  for (const sign of [-1, 1]) {
    const x = sign * 2.138
    box(bus, matte, x, 0, 0, 0.023, 0.288, 2.674, 0.011)
    textPanel(bus, 'KAFKA    /  02', sign * 2.153, 0, 0, 2.326, 0.226, '#ffd9a0', sign * half)
  }
  for (let i = 0; i < 24; i++) box(bus, gold, -1.615 + i * 0.14, 0, -1.844, 0.102, 0.211, 0.015)
  // Storage array, serviceable drive bays, rear Ethernet cluster and vent slots.
  box(base, dark, 0, 0, 0, 4.24, 0.86, 3.66, 0.166)
  box(base, matte, 0, 0.402, 0, 3.99, 0.084, 3.43, 0.042)
  for (let i = -7; i <= 7; i++) box(base, hole, 0, 0.446, i * 0.188, 3.35, 0.009, 0.116)
  for (const x of [-1.36, -0.635, 0.09]) connector(base, x, 0.01, 1.84)
  lamp(base, 0.807, 0.025, 1.836, amber)
  lamp(base, 1.02, 0.025, 1.836, green)
  for (const x of [-2.121, 2.121]) vents(base, x, 0, 0.134, 22, hole)
  for (const x of [-1.59, 1.59])
    for (const z of [-1.39, 1.39]) box(base, matte, x, -0.437, z, 0.54, 0.141, 0.49, 0.061)
  box(base, screen, 0, 0, -1.83, 3.56, 0.475, 0.041, 0.02)
  textPanel(base, '03 / POSTGRESQL', 0.413, 0, -1.86, 2.36, 0.219, '#e5ebef', Math.PI)
  for (let i = 0; i < 4; i++)
    box(base, i === 0 ? green : dark, -1.53 + i * 0.115, 0, -1.86, 0.039, 0.217, 0.02)
  const ambientShadows = modules.map((g, i) => {
    batch(g)
    const mat = shadow(0.44)
    plate(g, mat, 0, [0, 0.368, 0.46][i], 0, 5.46, 4.73, -half)
    return mat
  })
  // Front and rear marks ride the module, even as the camera circles the assembly.
  const ground = shadow(0.43)
  const shade = plate(frame, ground, 0, -1.615, 0, 6.38, 5.46, -half)
  ambientShadows[0].opacity = 0
  const rails = []
  for (const x of [-1.75, 1.75])
    for (const z of [-1.46, 1.46]) {
      const pin = part(frame, new T.CylinderGeometry(0.021, 0.021, 1, 10), aluminum, x, 0, z)
      rails.push(pin)
    }
  let size = 0
  return function draw({ phase, spread, x, y, night }) {
    const w = canvas.parentElement.clientWidth
    if (!w) return
    const pixels = Math.round(w * Math.min(Math.max(window.devicePixelRatio || 1, 1.4), 2))
    if (size !== pixels) {
      size = pixels
      renderer.setSize(pixels, Math.round(pixels * 0.875), false)
    }
    const a = smooth(phase),
      b = smooth(phase - 1),
      c = smooth(phase - 2)
    const first = a - b,
      middle = b - c
    const open = Math.max(-0.28, spread * (1 - 0.55 * a) + a * 0.79)
    const heading = -0.684 + 0.54 * a - 1.122 * b - 1.231 * c
    frame.rotation.y = heading + x * 0.165
    const elevation = 0.492 - 0.18 * a - 0.079 * b + 0.078 * c + y * 0.082
    camera.position.set(0, 12 * Math.sin(elevation), 12 * Math.cos(elevation))
    camera.lookAt(0, 0, 0)
    camera.zoom = 1.065 - 0.082 * open + 0.045 * b
    camera.updateProjectionMatrix()
    scene.environmentIntensity = night ? 0.76 : 0.95
    rim.intensity = night ? 2.05 : 1.35
    frame.position.y = 0.212 + 0.12 * c
    const gap = 0.51 * open
    top.position.set(-0.16 * middle, 0.983 + gap + first * 0.16, -0.09 * first)
    top.rotation.y = 0.22 * first + 0.31 * middle + 0.073 * c - 0.13 * spread * a
    bus.position.set(0.55 * middle, -0.08 * first - 0.025 + 0.15 * c, 0.19 * middle)
    bus.rotation.y = -0.13 * first - 0.19 * middle + 0.13 * spread * a
    base.position.set(-0.16 * middle, -1.018 - gap - 0.08 * c, -0.39 * c)
    base.rotation.y = -0.12 * middle - 0.36 * c
    shade.position.y = base.position.y - 0.5
    ambientShadows[1].opacity = 0.48 - 0.31 * open
    ambientShadows[2].opacity = 0.55 - 0.31 * open
    ground.opacity = night ? 0.78 : 0.49
    for (const pin of rails) {
      pin.scale.y = top.position.y - base.position.y
      pin.scale.x = pin.scale.z = 1 - smooth(phase * 3)
      pin.visible = phase < 0.35
    }
    renderer.render(scene, camera)
  }
}
