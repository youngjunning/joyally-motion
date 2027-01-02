'use strict'
const $ = s => document.querySelector(s)
const { catalog, pose, drag } = Studies
const canvases = [...document.querySelectorAll('canvas')]
const play = $('#play'),
  time = $('#time'),
  param = $('#param')
let current,
  ms,
  raf = null,
  last,
  grip = null,
  held = null
const query = new URLSearchParams(location.search)
function startValue(key, min, max, fallback) {
  const raw = query.get(key)
  return /^\d+$/.test(raw) && +raw >= min && +raw <= max ? +raw : fallback
}
function sample(good) {
  const manual = grip || held
  return manual
    ? drag(manual.pointer, manual.offset, good)
    : pose(current.id, ms / 1000, +param.value, good)
}
function redraw() {
  time.value = Math.round(ms)
  $('#clock').textContent = (ms / 1000).toFixed(3) + ' s'
  $('#reading').textContent = param.value + ' ' + current.unit
  if (current.id === 'interaction') {
    const pointer = sample(true).pointer
    $('#pointer').value = Math.round(pointer)
    $('#position').textContent = Math.round(pointer) + ' px'
    const status = grip ? '拖动中' : held ? '已定位' : '演示中'
    const message = status + ' · 偏移 ' + Math.round(grip?.offset ?? held?.offset ?? +param.value) + ' px'
    if ($('#offset').textContent !== message) $('#offset').textContent = message
  }
  canvases.forEach((canvas, index) => {
    paint(canvas, current.id, sample(index === 1))
  })
}
function pause() {
  cancelAnimationFrame(raf)
  raf = null
  play.textContent = ms >= 4000 ? '重播' : '播放'
}
function step(now) {
  ms = Math.min(4000, ms + Math.max(0, now - last) * Number($('#speed').value))
  last = now
  redraw()
  if (ms < 4000) raf = requestAnimationFrame(step)
  else pause()
}
function release() {
  if (grip?.canvas.hasPointerCapture(grip.id)) grip.canvas.releasePointerCapture(grip.id)
  grip = null
}
function select(spec) {
  release()
  held = null
  current = spec
  $('#manual').hidden = spec.id !== 'interaction'
  ms = {
    ui: 480,
    interaction: 450,
    graphics: 655,
    character: 185,
    mechanical: 350,
    environment: 300,
    physics: startValue('ms', 0, 4000, 400),
    fx: 720
  }[spec.id]
  pause()
  document
    .querySelectorAll('nav button')
    .forEach((el, i) => el.setAttribute('aria-pressed', String(spec === catalog[i])))
  $('section').classList.toggle('drag', spec.id === 'interaction')
  $('#num').textContent = '0' + (catalog.indexOf(spec) + 1) + ' / 08'
  $('h1').textContent = spec.title
  for (const id of ['bad', 'good', 'hint']) $('#' + id).textContent = spec[id]
  $('#name').textContent = spec.label
  $('#guide').href = '../references/' + spec.id + '.md'
  param.min = spec.min
  param.max = spec.max
  param.value = spec.id === 'physics' ? startValue('e', spec.min, spec.max, spec.value) : spec.value
  redraw()
}
catalog.forEach(spec => {
  const el = document.createElement('button')
  el.textContent = spec.domain
  el.onclick = () => {
    location.hash = spec.id
    select(spec)
  }
  $('nav').append(el)
})
function route() {
  const next = catalog.find(s => '#' + s.id === location.hash) || catalog[3]
  if (current !== next) select(next)
}
window.addEventListener('hashchange', route)
route()
play.onclick = () => {
  if (raf !== null) return pause()
  release()
  held = null
  if (ms >= 4000) ms = 0
  last = performance.now()
  play.textContent = '暂停'
  raf = requestAnimationFrame(step)
}
time.oninput = () => {
  release()
  held = null
  ms = Number(time.value)
  pause()
  redraw()
}
function place(pointer) {
  pause()
  const offset = Math.round(grip?.offset ?? held?.offset ?? +param.value)
  release()
  param.value = offset
  held = { pointer: Math.max(0, Math.min(480, pointer)), offset }
  redraw()
}
$('#pointer').oninput = e => place(+e.target.value)
$('#left').onclick = () => place(+$('#pointer').value - 12)
$('#right').onclick = () => place(+$('#pointer').value + 12)
$('#reset').onclick = () => {
  held = null
  cancel()
}
param.oninput = () => {
  if (held) held.offset = +param.value
  release()
  redraw()
}
function cancel() {
  pause()
  release()
  redraw()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancel()
})
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', cancel)
window.addEventListener('blur', cancel)
window.addEventListener('resize', cancel)
for (const [i, canvas] of canvases.entries()) {
  function local(e) {
    const r = canvas.getBoundingClientRect()
    return { x: ((e.clientX - r.left) * 480) / r.width, y: ((e.clientY - r.top) * 270) / r.height }
  }
  canvas.onpointerdown = e => {
    if (current.id !== 'interaction' || grip || e.button !== 0) return
    const { x, y } = local(e)
    const center = sample(i === 1).x
    if (Math.abs(x - center) > 44 || Math.abs(y - 135) > 32) return
    pause()
    canvas.setPointerCapture(e.pointerId)
    grip = { pointer: x, offset: x - center, canvas, id: e.pointerId }
    redraw()
  }
  canvas.onpointermove = e => {
    if (grip?.id !== e.pointerId) return
    grip.pointer = local(e).x
    redraw()
  }
  canvas.onpointerup = e => {
    if (grip?.id === e.pointerId) place(local(e).x)
  }
  canvas.onpointercancel = canvas.onlostpointercapture = e => {
    if (grip?.id === e.pointerId) cancel()
  }
}
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') cancel()
})
