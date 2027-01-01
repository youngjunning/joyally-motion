'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const topics = {
    ui: [
      '开关在切换途中反向',
      '滑块在快速连点后跳回起点',
      '从当前位置和速度折返，支持键盘和减少动态效果',
      '连续反向时滑块位置不跳变，最终状态与最后一次操作一致。'
    ],
    interaction: [
      '从任意位置拖动卡片',
      '抓住卡片边缘时卡片突然居中',
      '保留按下点与卡片原点的偏移，处理越界、松手和取消',
      '从四角分别拖动，抓取点始终跟手，取消后不会继续移动。'
    ],
    graphics: [
      '让五列数据依次入场',
      '图表最后一列还没看清就切到了下一镜',
      '让各列从同一基线展开，在镜头结束前留出完整阅读时间',
      '数据最终高度与数值成比例，最后一列也有足够的停留时间。'
    ],
    character: [
      '让角色从远处走近再停下',
      '角色的脚踩地后仍在向前滑',
      '对照已有角色原画，分开处理身体位移、步态和相机投影，标出支撑期与收步',
      '看鞋底相对地面的位移，检查换脚、肩胯接缝与最后一步。'
    ],
    mechanical: [
      '让水轮绕固定轴转动',
      '水轮转动时轮毂偏离支架',
      '把轮轴固定在支架上，用同一角度驱动前后轮圈和叶片',
      '逐帧比对轴心与轴承，改变转速后两者仍然重合。'
    ],
    environment: [
      '一阵风吹过芦苇丛',
      '整排芦苇像在同时点头',
      '按植株位置计算风到达的时间，固定根部并让穗尖跟随',
      '风峰顺着风向传播，根部不滑动，远近层次清楚。'
    ],
    physics: [
      '让小球落地后逐次回弹',
      '小球像在匀速折返，缺少重量',
      '按重力计算下落轨迹，碰撞时用恢复系数计算反弹速度',
      '触地前帧间距增大，最高点附近减小，反弹高度逐次降低。'
    ],
    fx: [
      '水滴触水时溅出飞沫',
      '水滴尚未接触水面就出现了飞沫',
      '由触水事件触发粒子，让飞沫沿抛物线回落并及时回收',
      '触水前没有飞沫，第一批飞沫从接触点出现，反复播放粒子数不累积。'
    ]
  }
  const questions = {
    ui: '为什么反向切换时要保留当前速度？',
    interaction: '为什么拖动开始时要记住抓取偏移？',
    graphics: '图表入场间隔如何影响阅读顺序？',
    character: '怎样从落脚和重心看出角色的重量？',
    mechanical: '为什么水轮在旋转时会偏离轴心？',
    environment: '怎样用时间差表现风吹过草地？',
    physics: '重力、惯性和能量损失怎样影响回弹？',
    fx: '如何让飞沫与触水时刻同步？'
  }
  const tasks = {
    explain: [
      '讲解',
      () =>
        questions[topic] +
        ' 请用「' +
        topics[topic][0] +
        '」举例，对比自然和生硬的动作，说明慢放时应该看哪里。'
    ],
    design: [
      '设计',
      ([goal, , method]) =>
        '请为「' + goal + '」设计动效。' + method + '。标出关键时刻，解释节奏和取舍。'
    ],
    build: [
      '实现',
      ([goal, , method]) =>
        '请在当前项目中实现「' +
        goal +
        '」。' +
        method +
        '。沿用现有技术栈，交付可运行的效果、可调参数和验证结果。'
    ],
    fix: [
      '排障',
      ([, bug, method]) =>
        '请排查这个问题：' +
        bug +
        '。先复现并定位原因，再做最小修复。' +
        method +
        '。给出修复前后的对比。'
    ],
    review: [
      '评审',
      ([goal, , method]) =>
        '请评审现有的「' +
        goal +
        '」动画。重点核对这项要求：' +
        method +
        '。按影响程度列出问题、复现时刻、依据和改法，先不要改代码。'
    ]
  }
  const oldRoutes = ['#ducks', '#walk', '#deer']
  function migrate() {
    if (!oldRoutes.includes(location.hash)) return false
    location.replace('lab.html' + location.search + location.hash)
    return true
  }
  if (migrate()) return
  let topic = 'ui',
    task = 'build'
  function choices(group, options) {
    for (const [id, name] of options) {
      const el = document.createElement('button')
      el.type = 'button'
      el.textContent = name
      el.dataset.key = id
      el.onclick = () => {
        if (group === 'domains') topic = id
        else task = id
        history.replaceState(null, '', '#skill-' + topic + '-' + task)
        show()
      }
      $(group).append(el)
    }
  }
  choices(
    'domains',
    Studies.catalog.map(row => [row.id, row.domain])
  )
  choices(
    'tasks',
    Object.entries(tasks).map(([id, [name]]) => [id, name])
  )
  let revision = 0
  function show() {
    revision++
    for (const el of document.querySelectorAll('[data-key]')) {
      el.setAttribute(
        'aria-pressed',
        String(el.dataset.key === (el.parentElement.id === 'domains' ? topic : task))
      )
    }
    const detail = topics[topic]
    $('problem').textContent =
      task === 'explain' ? questions[topic] : detail[task === 'fix' ? 1 : 0]
    $('instruction').textContent = '$joyally-motion ' + tasks[task][1](detail)
    $('criteria').textContent = detail[3]
    const comparison = new URL($('compare').href)
    comparison.searchParams.set('task', task)
    comparison.hash = topic
    $('compare').href = comparison.href
    $('result').textContent = ''
  }
  function route() {
    if (migrate()) return
    const [, key, mode] = location.hash.split('-')
    if (location.hash.startsWith('#skill-') && Object.hasOwn(topics, key)) {
      topic = key
      task = Object.hasOwn(tasks, mode) ? mode : 'build'
      $('skills').scrollIntoView()
    }
    show()
  }
  route()
  window.addEventListener('hashchange', route)
  $('copy').onclick = async () => {
    const node = $('instruction'),
      token = ++revision
    try {
      await navigator.clipboard.writeText(node.textContent)
      if (token === revision) $('result').textContent = '已复制'
    } catch {
      if (token !== revision) return
      node.focus()
      window.getSelection().selectAllChildren(node)
      $('result').textContent = '已选中，请手动复制'
    }
  }
  // Plot the same vertical positions as the physics study, with horizontal time.
  const point = t => [
    45 + 167 * Math.min(t, 2.96) + 20 * (1 - Math.exp(-8.35 * Math.max(0, t - 2.96))),
    291 + (Studies.pose('physics', t, 65).y - 212) * 1.45
  ]
  const path = Array.from({ length: 381 }, (_, i) => point(i / 100).join(',')).join('L')
  $('arc').setAttribute('d', 'M' + path)
  $('wash').setAttribute('d', 'M' + path + 'V291H45Z')
  for (const t of [
    0,
    0.16,
    0.32,
    0.48,
    0.64,
    0.8,
    0.96,
    1.12,
    1.28,
    1.44,
    1.6,
    1.76,
    1.84,
    2.08,
    2.32,
    2.516,
    2.72,
    2.96
  ]) {
    const [x, y] = point(t)
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    for (const [key, value] of Object.entries({
      cx: x,
      cy: y,
      r: 18,
      fill: '#81c6ad',
      'fill-opacity': 0.19,
      stroke: '#428675',
      'stroke-opacity': 0.65
    }))
      dot.setAttribute(key, value)
    $('ghosts').append(dot)
  }
  function draw(t) {
    const [x, y] = point(t)
    $('ball').setAttribute('cx', x)
    $('ball').setAttribute('cy', y)
    $('shadow').setAttribute('cx', x)
    $('shadow').setAttribute('opacity', 0.04 + 0.29 * ((y - 59) / 232) ** 3)
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let frame
  function replay() {
    cancelAnimationFrame(frame)
    const start = performance.now()
    function move(now) {
      const t = Math.max(0, (now - start) / 1000)
      draw(Math.min(3.8, t))
      if (t < 3.8) frame = requestAnimationFrame(move)
    }
    frame = requestAnimationFrame(move)
  }
  $('replay').onclick = replay
  draw(0.48)
  if (!reduced.matches) replay()
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      cancelAnimationFrame(frame)
      draw(0.48)
    }
  })
  async function preview() {
    try {
      await loadPlates()
      document
        .querySelectorAll('.scenes canvas')
        .forEach((canvas, i) => landscape(canvas, i, 720)([5, 11.5, 4][i]))
    } catch {
      for (const canvas of document.querySelectorAll('.scenes canvas')) canvas.hidden = true
    }
  }
  const observer = new IntersectionObserver(
    entries => {
      if (entries.some(e => e.isIntersecting)) {
        observer.disconnect()
        preview()
      }
    },
    { rootMargin: '300px' }
  )
  observer.observe($('examples'))
})()
