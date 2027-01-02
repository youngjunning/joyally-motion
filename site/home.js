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
      '保留抓取偏移，处理越界、松手与取消，提供点按和键盘操作',
      '在活动范围内抓取点跟手。松手保留结果，取消恢复上次位置，点按和键盘可达同一目标。'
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
      '在静止水平地面、忽略空气阻力的条件下按重力计算轨迹，用恢复系数计算反弹速度，标出首次触地与回弹峰值',
      '同一重力下从静止落下，首次回升高度与落差之比应为恢复系数的平方。'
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
    if (topic === 'physics') {
      const e = Number($('elasticity').value) / 100
      const ratio = Number((e * e * 100).toFixed(2))
      $('instruction').textContent +=
        ' 复验条件为落差 160 px、初速为零、重力加速度 500 px/s²、恢复系数 ' +
        e.toFixed(2) + '。核对 0.800 秒首次触地、' + (0.8 * (1 + e)).toFixed(3) +
        ' 秒达到首次回弹峰值，高度为初始落差的 ' + ratio + '%。'
    }
    $('criteria').textContent = detail[3]
    const comparison = new URL($('compare').href)
    comparison.searchParams.set('task', task)
    if (topic === 'physics') comparison.searchParams.set('e', $('elasticity').value)
    else comparison.searchParams.delete('e')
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
  document.querySelector('a[href="#skill-physics-build"]').onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (location.hash !== '#skill-physics-build') history.pushState(null, '', '#skill-physics-build')
    route()
    $('instruction').focus({ preventScroll: true })
    $('instruction').scrollIntoView({ block: 'center' })
  }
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
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const elasticity = $('elasticity')
  const instant = $('instant')
  let frame = null
  let elapsed = 480
  let peakSelected = false
  const peakTime = () => 800 + 8 * Number(elasticity.value)
  function point(ms) {
    const { y } = Studies.pose('physics', ms / 1000, Number(elasticity.value))
    return [45 + 0.13 * ms, 291 + (y - 212) * 1.45]
  }
  function plot() {
    const factor = Number(elasticity.value) / 100
    const height = Number((factor * factor * 100).toFixed(2)) + '%'
    $('ratio').textContent = height
    $('factor').textContent = factor.toFixed(2)
    elasticity.setAttribute('aria-valuetext', factor.toFixed(2) + '，首次回升 ' + height)
    const [px, py] = point(peakTime())
    const label = $('peakLabel')
    label.setAttribute('x', px)
    label.setAttribute('y', py - 32)
    label.textContent = height
    const path = Array.from({ length: 401 }, (_, i) => point(i * 10).join(',')).join('L')
    $('arc').setAttribute('d', 'M' + path)
    $('wash').setAttribute('d', 'M' + path + 'V291H45Z')
    const ghosts = $('ghosts')
    ghosts.replaceChildren()
    for (let t = 0; t <= 4000; t += 200) {
      const [x, y] = point(t)
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
      dot.setAttribute('r', 13)
      ghosts.append(dot)
    }
  }
  function draw(ms) {
    elapsed = Math.round(Math.min(4000, Math.max(0, ms)))
    const [x, y] = point(elapsed)
    $('ball').setAttribute('cx', x)
    $('ball').setAttribute('cy', y)
    $('shadow').setAttribute('cx', x)
    $('shadow').setAttribute('opacity', 0.04 + 0.29 * ((y - 59) / 232) ** 3)
    instant.value = elapsed
    const text = (elapsed / 1000).toFixed(3) + ' s'
    instant.setAttribute('aria-valuetext', text)
    $('seconds').textContent = text
    const link = new URL($('investigate').href)
    link.searchParams.set('e', elasticity.value)
    link.searchParams.set('ms', elapsed)
    $('investigate').href = link.href
  }
  function stop() {
    cancelAnimationFrame(frame)
    frame = null
    $('replay').textContent = elapsed === 4000 ? '重播' : elapsed ? '继续' : '播放'
  }
  function seek(ms, peak = false) {
    peakSelected = peak
    draw(ms)
    stop()
  }
  function toggle() {
    if (frame !== null) return stop()
    peakSelected = false
    const start = performance.now() - (elapsed === 4000 ? 0 : elapsed)
    $('replay').textContent = '暂停'
    function move(now) {
      draw(now - start)
      if (elapsed < 4000) frame = requestAnimationFrame(move)
      else stop()
    }
    frame = requestAnimationFrame(move)
  }
  $('replay').onclick = toggle
  $('peak').onclick = () => seek(peakTime(), true)
  $('impact').onclick = () => seek(800)
  instant.oninput = () => seek(Number(instant.value))
  elasticity.oninput = () => {
    plot()
    if (topic === 'physics') show()
    seek(peakSelected ? peakTime() : elapsed, peakSelected)
  }
  plot()
  seek(0)
  if (reduced.matches) seek(peakTime(), true)
  else if (!location.hash) toggle()
  reduced.addEventListener('change', stop)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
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
