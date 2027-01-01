'use strict'
const $ = s => document.querySelector(s)
const view = $('#view'),
  play = $('#play'),
  guide = $('#guide'),
  range = $('input'),
  speed = $('select')
const scenes = [...document.querySelectorAll('[data-id]')]
const info = [
  [
    '浮波成行',
    '观察五只绿头鸭的划水节奏。打开辅助线，白线标出水线，橙点标出浮动中心。留意尾迹由近到远逐渐散开。'
  ],
  [
    '小界走近',
    '调到 0.5 倍速，观察小界走近后减速、收步。白线标出脚底高度，橙点表示支撑脚，白点表示摆动脚。'
  ],
  [
    '林间漫步',
    '打开辅助线，观察鹿群的四蹄如何交替承重。橙点落地时相对草地保持静止，白点随抬蹄向前移动。'
  ]
]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let id,
  t = 0,
  start,
  raf = null,
  draw
function frame() {
  draw(t, guide.getAttribute('aria-pressed') === 'true')
  view.style.setProperty('--pos', (id === 1 ? 50 : 6 + t * (id === 0 ? 6.48 : 7.4)) + '%')
  range.value = Math.round(t * 24)
  range.setAttribute('aria-valuetext', t.toFixed(2) + ' 秒')
  $('#time').textContent = t.toFixed(2)
}
function icon(on) {
  play.setAttribute('aria-label', on ? '暂停' : t === 12 ? '重播' : '播放')
  play.innerHTML =
    '<svg viewBox="0 0 24 24"><path d="' +
    (on ? 'M5 4H10V20H5ZM14 4H19V20H14Z' : 'M6 3L21 12L6 21Z') +
    '"/></svg>'
}
function stop() {
  cancelAnimationFrame(raf)
  raf = null
  icon(false)
}
function tick(now) {
  t = Math.min(12, t + (Math.max(0, now - start) / 1000) * +speed.value)
  start = now
  frame()
  if (t >= 12) stop()
  else raf = requestAnimationFrame(tick)
}
function run() {
  stop()
  if (t >= 12) t = 0
  start = performance.now()
  raf = requestAnimationFrame(tick)
  icon(true)
}
function route() {
  id = Math.max(
    0,
    scenes.findIndex(el => '#' + el.dataset.id === location.hash)
  )
  scenes.forEach((el, i) => el.setAttribute('aria-pressed', String(i === id)))
  $('#number').textContent =
    'SCENE 0' + (id + 1) + '　/　' + scenes[id].querySelector('em').textContent
  $('#subject').textContent = info[id][0]
  $('#notes').textContent = info[id][1]
  view.setAttribute('aria-label', scenes[id].querySelector('em').textContent)
  view.parentElement.dataset.scene = scenes[id].dataset.id
  draw = landscape(view, id, innerWidth <= 660 ? 1280 : 1920)
  t = reduce.matches ? (id === 1 ? 11 : 5) : 0
  stop()
  frame()
  if (!reduce.matches && !document.hidden) run()
}
async function setup() {
  await loadPlates()
  scenes.forEach((el, i) => {
    landscape(el.querySelector('canvas'), i, 400)(i === 1 ? 11.4 : 6)
    el.onclick = () => {
      if (id !== i) location.hash = el.dataset.id
    }
  })
  play.onclick = () => (raf === null ? run() : stop())
  $('#reset').onclick = () => {
    t = 0
    frame()
    run()
  }
  guide.onclick = () => {
    guide.setAttribute('aria-pressed', String(guide.getAttribute('aria-pressed') !== 'true'))
    frame()
  }
  range.oninput = () => {
    t = Number(range.value) / 24
    stop()
    frame()
  }
  document.querySelectorAll('.steps button').forEach(
    (el, i) =>
      (el.onclick = () => {
        t = Math.min(288, Math.max(0, Math.round(t * 24) + (i ? 1 : -1))) / 24
        stop()
        frame()
      })
  )
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  reduce.addEventListener('change', event => {
    if (event.matches) stop()
  })
  window.addEventListener('hashchange', route)
  route()
  $('.toolbar').inert = false
  $('#chooser').inert = false
  document.getElementById('loading').hidden = true
}
setup().catch(e => {
  console.error(e)
  document.getElementById('loading').textContent = '画面加载失败，请刷新重试。'
})
