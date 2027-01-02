// Each study takes absolute seconds. The comparison changes one constraint at a time.
const Studies = (() => {
  const tau = 2 * Math.PI
  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x))
  const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
  const mix = (a, b, f) => a + (b - a) * f
  const catalog = [
    [
      'ui',
      '界面动画',
      '反向切换',
      '弹簧频率',
      6,
      24,
      12,
      'rad/s',
      '从端点突然重启',
      '沿当前速度折返',
      '按下、撤回、再确认。慢放到 0.48 秒，观察滑块在反向瞬间的位置。'
    ],
    [
      'interaction',
      '交互动画',
      '保留抓取点',
      '抓取偏移',
      -44,
      44,
      26,
      'px',
      '中心跳到指针',
      '保留手指偏移',
      '横拖色块边缘，松手后观察偏移。也可点按位置条或用方向按钮移动抓取点。Esc 取消当前拖动。'
    ],
    [
      'graphics',
      '动态图形',
      '读出节拍',
      '入场间隔',
      50,
      250,
      155,
      'ms',
      '同时争夺注意',
      '从左至右揭示',
      '五列共用基线。逐步增大间隔，观察最后一列还能留给读者多久。'
    ],
    [
      'character',
      '角色动画',
      '沙鸟踏浪',
      '每周期路程',
      48,
      104,
      88,
      'px',
      '支撑脚随身体滑',
      '支撑脚锁住地面',
      '盯住踩实的脚和脚下礁石。增加步幅，检查膝盖方向、抬脚弧线和换脚接缝。'
    ],
    [
      'mechanical',
      '机械动画',
      '潮汐轮',
      '轮轴转速',
      1,
      4,
      2,
      '转 / 4 s',
      '轴心偏移',
      '轮毂与轴承同心',
      '跟踪金色轴钉。转轮应绕支架顶点旋转，近侧和远侧轮圈由同一根轴驱动。'
    ],
    [
      'environment',
      '环境动画',
      '穿过苇岸的风',
      '风速',
      40,
      160,
      100,
      'px/s',
      '整排同步倾斜',
      '风峰依次经过',
      '观察一阵风从左到右穿过芦苇。草根固定，越接近穗尖越能看出弯曲。'
    ],
    [
      'physics',
      '物理动画',
      '落地与回弹',
      '恢复系数',
      20,
      85,
      65,
      '%',
      '每段等速折返',
      '重力加速落地',
      '第一次碰撞在 0.8 秒。比较最高点附近的帧间距，增大恢复系数再观察反弹高度。'
    ],
    [
      'fx',
      '特效动画',
      '触水飞沫',
      '飞沫数量',
      8,
      72,
      42,
      '粒',
      '触水前抢跑',
      '撞击同步发射',
      '逐帧看 0.8 秒前后。飞沫应从接触点出现，沿抛物线落回水面并消失。'
    ]
  ].map(([id, domain, title, label, min, max, value, unit, bad, good, hint]) => ({
    id,
    domain,
    title,
    label,
    min,
    max,
    value,
    unit,
    bad,
    good,
    hint
  }))

  const { spring } = typeof module === 'undefined' ? MotionSample : require('./motion')
  function ui(t, w, good) {
    let state = { x: 0, v: 0 },
      last = 0,
      target = 0
    for (const event of [0.2, 0.48, 1.35]) {
      if (event > t) break
      state = good ? spring(state, target, event - last, w) : { x: target, v: 0 }
      target = 1 - target
      last = event
    }
    return { ...spring(state, target, t - last, w), target }
  }
  // Track range accounts for the full grasp offset. Live dragging uses the same constraint.
  function drag(pointer, offset, good) {
    return { pointer, x: clamp(pointer - (good ? offset : 0), 64, 416) }
  }
  function interaction(t, p, good) {
    return drag(125 + p + 230 * ease((t - 0.2) / 1.6) - 175 * ease((t - 2) / 1.6), p, good)
  }
  function graphics(t, p, good) {
    return {
      heights: [52, 84, 71, 118, 159].map(
        (h, i) => h * ease((t - 0.2 - (good ? (i * p) / 1000 : 0)) / 0.6)
      )
    }
  }
  // A two-link leg. Select the same bend branch on every sample.
  function leg(hip, foot) {
    const dx = foot.x - hip.x,
      dy = foot.y - hip.y,
      d = Math.hypot(dx, dy)
    const h = Math.sqrt(44 ** 2 - (d / 2) ** 2)
    return {
      hip,
      foot,
      knee: { x: hip.x + dx / 2 - (dy * h) / d, y: hip.y + dy / 2 + (dx * h) / d }
    }
  }
  function character(t, p, good) {
    const y = 150 - 3 * Math.cos(2 * tau * t),
      travel = t * p
    const legs = [0, 0.5].map(offset => {
      const f = (t + offset) % 1,
        stance = f < 0.6,
        swing = (f - 0.6) / 0.4
      // Quintic transfer cancels treadmill motion and matches contact velocity at both ends.
      const transfer = stance ? 0 : swing ** 3 * (10 - 15 * swing + 6 * swing * swing)
      const x = 224 + p * (0.3 - f + transfer) * (good ? 1 : 0.38)
      return {
        stance,
        ...leg({ x: 224, y }, { x, y: 226 - (stance ? 0 : 24 * Math.sin(Math.PI * swing) ** 2) })
      }
    })
    return { y, travel, legs }
  }
  function mechanical(t, p, good) {
    const angle = (tau * t * p) / 4
    return {
      angle,
      x: 240 + (good ? 0 : 12 * Math.cos(angle)),
      y: 134 + (good ? 0 : 12 * Math.sin(angle))
    }
  }
  function environment(t, p, good) {
    return {
      reeds: Array.from({ length: 32 }, (_, i) => {
        const root = 8 + i * 15
        const wind = Math.cos((tau * (p * t - (good ? root : 0))) / 220)
        return { root, bend: 14 + 23 * wind, h: 46 + 17 * Math.sin(i * 8) + 14 * Math.cos(i * 3) }
      })
    }
  }
  // Down is positive. Match contact times even in the linear counterexample.
  function physics(t, p, good) {
    const e = p / 100,
      g = 500,
      hit = 0.8
    if (t < hit) return { y: 52 + 160 * (good ? (t / hit) ** 2 : t / hit), bounces: 0 }
    let age = t - hit,
      v = g * hit * e,
      bounces = 1
    while (v > 6 && age >= (2 * v) / g) {
      age -= (2 * v) / g
      v *= e
      bounces++
    }
    if (v <= 6) return { y: 212, bounces }
    const rise = good
      ? v * age - (g * age * age) / 2
      : ((v * v) / (2 * g)) * (1 - Math.abs(1 - (age * g) / v))
    return { y: 212 - rise, bounces }
  }
  function fx(t, p, good) {
    const age = t - (good ? 0.8 : 0.45),
      particles = []
    for (let i = 0; i < p && age >= 0; i++) {
      const vx = 158 * Math.sin(i * 53 + 1),
        vy = 165 + 130 * Math.cos(i * 27) ** 2
      const rise = vy * age - 310 * age * age
      if (rise >= 0)
        particles.push({ x: 240 + vx * age, y: 208 - rise, r: 1.4 + (i % 4), alpha: 1 - age * 0.7 })
    }
    return { age, particles, drop: t < 0.8 ? 48 + 250 * t * t : null }
  }
  const models = { ui, interaction, graphics, character, mechanical, environment, physics, fx }
  function pose(id, t, p, good = true) {
    const spec = catalog.find(row => row.id === id)
    if (
      !spec ||
      !Number.isFinite(t) ||
      t < 0 ||
      !Number.isInteger(p) ||
      p < spec.min ||
      p > spec.max
    )
      throw new RangeError(
        'Expected a study, nonnegative seconds and a parameter inside the study range'
      )
    return models[id](t, p, good)
  }
  return { catalog, pose, drag }
})()
if (typeof module !== 'undefined') module.exports = Studies
