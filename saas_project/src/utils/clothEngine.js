/**
 * The living cloth behind the "vitrine" storefront: a sheet of satin drawn in
 * WebGL that never quite settles, takes a wave from every touch, and is flooded
 * by a new colour from a point outwards.
 *
 * One cloth at a time, started by ClothBackground. Everything else calls the
 * exported functions, which do nothing while no cloth is hanging — so shared
 * code (flyToCart, the checkout) can use them under any storefront design.
 *
 * Kept cheap: a cloth is soft, so it is drawn at a fraction of the screen's
 * resolution, at half rate while nothing touches it, not at all while the tab
 * is hidden, and smaller still on a device that can't keep up.
 */
const MAX_RINGS = 8
const RING_LIFE = 2.6
const FLOOD_SECONDS = 1.5
const UNIT = 420 // CSS px per unit of cloth, so folds are one size on any screen

const VERTEX = 'attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }'

const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 size;      // of the screen, in cloth units
uniform vec2 pixels;    // of the canvas
uniform float time;
uniform float scroll;
uniform vec4 rings[${MAX_RINGS}]; // x, y, age in seconds, strength
uniform vec3 fromDeep, fromBase, fromLight, toDeep, toBase, toLight;
uniform vec3 flood;     // x, y, radius

float height(vec2 p) {
  vec2 c = p + vec2(0., scroll);
  vec2 q = c + .27 * vec2(
    sin(c.y * 1.7 + time * .42) + .5 * sin(c.y * 3.1 - time * .31 + c.x),
    sin(c.x * 1.5 - time * .36) + .4 * sin(c.x * 2.9 + time * .27));
  float h = .50 * sin(q.x * 3.3 + q.y * 1.9 + time * .34);
  h += .23 * sin(q.x * 6.1 - q.y * 2.7 + 1.4 * sin(q.y * 2.1 + time * .23) - time * .45);
  h += .07 * sin(q.x * 11.3 + q.y * 5.2 + 1.8 * sin(q.x * 1.9 - time * .3));
  for (int i = 0; i < ${MAX_RINGS}; i++) {
    vec4 r = rings[i];
    float x = distance(p, r.xy) - r.z * 1.9;
    h += r.w * exp(-x * x * 16.) * cos(x * 10.) * exp(-r.z * 1.7);
  }
  return h;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, pixels.y - gl_FragCoord.y) / pixels * size;
  float e = .012;
  float h = height(p);
  vec3 n = normalize(vec3((h - height(p + vec2(e, 0.))) / e * .42, (h - height(p + vec2(0., e))) / e * .42, 1.));
  float lit = clamp(dot(n, normalize(vec3(-.45, -.6, .8))), 0., 1.);
  float shine = pow(clamp(dot(n, normalize(vec3(-.3, -.42, 1.))), 0., 1.), 26.);

  float edge = distance(p, flood.xy) - flood.z + .16 * h;
  float inside = smoothstep(.10, -.10, edge);
  float crest = exp(-edge * edge * 26.) * step(.001, flood.z);

  vec3 deep = mix(fromDeep, toDeep, inside);
  vec3 base = mix(fromBase, toBase, inside);
  vec3 light = mix(fromLight, toLight, inside);
  vec3 color = mix(deep, base, smoothstep(.12, .74, lit));
  color = mix(color, light, clamp(smoothstep(.72, 1., lit) * .45 + shine * .75 + crest * .6, 0., 1.));
  // Breaks up the banding a slow gradient shows on phone screens.
  color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.;
  gl_FragColor = vec4(color, 1.);
}`

let cloth = null
const mirrors = new Set()

function compile(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(program, 'at')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const uniforms = {}
  for (const name of ['size', 'pixels', 'time', 'scroll', 'rings', 'flood', 'fromDeep', 'fromBase', 'fromLight', 'toDeep', 'toBase', 'toLight']) {
    uniforms[name] = gl.getUniformLocation(program, name)
  }
  return uniforms
}

const blend = (from, to, amount) =>
  Object.fromEntries(
    ['deep', 'base', 'light'].map((tone) => [tone, from[tone].map((value, i) => value + (to[tone][i] - value) * amount)]),
  )

/**
 * Hang the cloth on a canvas. Returns a function that takes it down, or null
 * where WebGL is missing and the page keeps its plain coloured background.
 */
export function hangCloth(canvas, { palette, still = false }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  let uniforms = gl && compile(gl)
  if (!uniforms) return null

  const self = { rings: [], from: palette, to: palette, flood: null, busyUntil: 0, still, wake: () => {}, width: 1, height: 1 }
  const ringData = new Float32Array(MAX_RINGS * 4)
  let detail = 0.55
  let frame = 0
  let drawnAt = 0
  let tickedAt = 0
  let slow = 0

  const resize = () => {
    self.width = canvas.clientWidth || window.innerWidth
    self.height = canvas.clientHeight || window.innerHeight
    // Huge monitors get the same number of pixels as a laptop.
    const scale = Math.min(detail, 760 / self.width)
    canvas.width = Math.max(1, Math.round(self.width * scale))
    canvas.height = Math.max(1, Math.round(self.height * scale))
    gl.viewport(0, 0, canvas.width, canvas.height)
    self.wake()
  }

  const draw = (now) => {
    self.rings = self.rings.filter((ring) => now - ring.at < RING_LIFE * 1000)
    ringData.fill(0)
    self.rings.forEach((ring, i) => ringData.set([ring.x / UNIT, ring.y / UNIT, (now - ring.at) / 1000, ring.strength], i * 4))
    let radius = 0
    if (self.flood) {
      const through = (now - self.flood.at) / (FLOOD_SECONDS * 1000)
      if (through >= 1) {
        self.from = self.to
        self.flood = null
      } else {
        const reach = Math.hypot(self.width, self.height) / UNIT + 0.5
        radius = (1 - (1 - through) ** 2) * reach
      }
    }
    gl.uniform2f(uniforms.size, self.width / UNIT, self.height / UNIT)
    gl.uniform2f(uniforms.pixels, canvas.width, canvas.height)
    // Starts well in, where the folds have already formed.
    gl.uniform1f(uniforms.time, 40 + (still ? 0 : (now / 1000) % 3600))
    gl.uniform1f(uniforms.scroll, (window.scrollY * 0.4) / UNIT)
    gl.uniform4fv(uniforms.rings, ringData)
    gl.uniform3f(uniforms.flood, (self.flood?.x ?? 0) / UNIT, (self.flood?.y ?? 0) / UNIT, radius)
    for (const [side, tones] of [['from', self.from], ['to', self.to]]) {
      gl.uniform3fv(uniforms[`${side}Deep`], tones.deep)
      gl.uniform3fv(uniforms[`${side}Base`], tones.base)
      gl.uniform3fv(uniforms[`${side}Light`], tones.light)
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // In the same task as the draw, before the browser clears the buffer.
    for (const mirror of mirrors) copyInto(mirror, canvas, self)
  }

  const tick = (now) => {
    frame = 0
    if (document.hidden || cloth !== self || !uniforms) return
    const gap = now - tickedAt
    tickedAt = now
    if (gap < 250) {
      slow = gap > 28 ? slow + 1 : Math.max(0, slow - 0.5)
      if (slow > 24 && detail > 0.2) {
        slow = 0
        detail *= 0.7
        resize()
      }
    }
    if (now < self.busyUntil || now - drawnAt > 30) {
      drawnAt = now
      draw(now)
    }
    if (!still) frame = window.requestAnimationFrame(tick)
  }
  self.wake = () => {
    if (!frame) frame = window.requestAnimationFrame(tick)
  }

  const onScroll = () => {
    self.busyUntil = performance.now() + 250
    if (still) self.wake()
  }
  const onVisible = () => !document.hidden && self.wake()
  const onLost = (event) => {
    event.preventDefault()
    uniforms = null
  }
  const onRestored = () => {
    uniforms = compile(gl)
    resize()
  }

  cloth = self
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisible)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  return () => {
    if (cloth === self) cloth = null
    window.cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('visibilitychange', onVisible)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', onRestored)
  }
}

function copyInto(mirror, canvas, { width, height }) {
  const box = mirror.getBoundingClientRect()
  if (!box.width || !box.height) return
  const scale = canvas.width / width
  const w = Math.max(1, Math.round(box.width * scale))
  const h = Math.max(1, Math.round(box.height * scale))
  if (mirror.width !== w || mirror.height !== h) {
    mirror.width = w
    mirror.height = h
  }
  // The piece of cloth that hangs right behind it.
  const x = Math.max(0, Math.min(canvas.width - w, box.left * scale))
  const y = Math.max(0, Math.min(canvas.height - h, box.top * (canvas.height / height)))
  mirror.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h)
}

/** Show the cloth on a second canvas too, for a surface that lies over the page. */
export function mirrorCloth(canvas) {
  mirrors.add(canvas)
  cloth?.wake()
  return () => mirrors.delete(canvas)
}

/** A wave out from a point on screen. */
export function ripple(x, y, strength = 0.34) {
  if (!cloth || cloth.still) return
  const now = performance.now()
  if (cloth.rings.length >= MAX_RINGS) cloth.rings.shift()
  cloth.rings.push({ x, y, strength, at: now })
  cloth.busyUntil = now + 1400
}

/** Flood the cloth with new colours, from a point on screen outwards. */
export function dyeCloth(palette, { x, y } = {}) {
  if (!cloth) return
  const now = performance.now()
  if (cloth.still) {
    cloth.from = palette
    cloth.to = palette
    cloth.wake()
    return
  }
  // Caught mid-flood: carry on from about what is on screen.
  if (cloth.flood) {
    cloth.from = blend(cloth.from, cloth.to, Math.min(1, ((now - cloth.flood.at) / (FLOOD_SECONDS * 1000)) * 1.4))
  }
  cloth.to = palette
  cloth.flood = { x: x ?? cloth.width / 2, y: y ?? cloth.height / 2, at: now }
  cloth.busyUntil = now + FLOOD_SECONDS * 1000 + 200
}

/** The order went through: waves across the cloth and cuttings of it in the air. */
export function celebrate() {
  if (!cloth || cloth.still) return
  const { width, height } = cloth
  ;[0, 260, 540].forEach((delay, i) =>
    window.setTimeout(() => ripple(width * [0.5, 0.2, 0.8][i], height * [0.4, 0.7, 0.65][i], 0.6), delay),
  )

  const canvas = document.createElement('canvas')
  const scale = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = width * scale
  canvas.height = height * scale
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: '80', pointerEvents: 'none' })
  document.body.appendChild(canvas)
  const pen = canvas.getContext('2d')
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--merchant-primary').trim() || '#d9300a'
  const colors = [accent, '#ffffff', '#ffc531', '#ff5d8f', '#22c7a9']
  const pieces = Array.from({ length: Math.min(110, Math.round(width / 5)) }, (_, i) => ({
    x: width / 2,
    y: height * 0.42,
    vx: (Math.random() - 0.5) * width * 1.7,
    vy: -height * (0.45 + Math.random() * 0.75),
    w: 6 + Math.random() * 8,
    h: 10 + Math.random() * 14,
    turn: Math.random() * 6,
    spin: (Math.random() - 0.5) * 9,
    flip: 4 + Math.random() * 7,
    color: colors[i % colors.length],
  }))
  const begun = performance.now()
  let before = begun
  const fall = (now) => {
    const step = Math.min(0.04, (now - before) / 1000)
    before = now
    const age = (now - begun) / 1000
    pen.setTransform(scale, 0, 0, scale, 0, 0)
    pen.clearRect(0, 0, width, height)
    for (const piece of pieces) {
      piece.vx *= 1 - step * 1.6
      piece.vy += height * 1.35 * step
      piece.vy = Math.min(piece.vy, height * 0.42)
      piece.x += (piece.vx + Math.sin(age * 3 + piece.turn) * 40) * step
      piece.y += piece.vy * step
      piece.turn += piece.spin * step
      pen.save()
      pen.translate(piece.x, piece.y)
      pen.rotate(piece.turn)
      pen.scale(1, Math.cos(age * piece.flip))
      pen.fillStyle = piece.color
      pen.fillRect(-piece.w / 2, -piece.h / 2, piece.w, piece.h)
      pen.restore()
    }
    if (age < 4 && pieces.some((piece) => piece.y < height + 30)) window.requestAnimationFrame(fall)
    else canvas.remove()
  }
  window.requestAnimationFrame(fall)
}
