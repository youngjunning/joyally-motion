// Orthographic studies, logical canvas 480 × 270. No time or random state in the painter.
function paint(canvas, id, s) {
  const c = canvas.getContext('2d')
  const ink = '#10393e',
    deep = '#092a32',
    sea = '#247371',
    jade = '#78c6ac',
    paper = '#fff4d4',
    sun = '#ffb45d',
    rust = '#da673d',
    mist = '#b4dccc',
    tau = 2 * Math.PI
  c.save()
  c.scale(canvas.width / 480, canvas.height / 270)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  function fill(color) {
    c.fillStyle = color
    c.fill()
  }
  function stroke(color, w) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  function line(color, w, ...pts) {
    c.beginPath()
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    stroke(color, w)
  }
  function oval(color, x, y, r, h = r, a = 0) {
    c.beginPath()
    c.ellipse(x, y, r, h, a, 0, tau)
    fill(color)
  }
  function box(color, x, y, w, h, r = 0) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    fill(color)
  }
  function text(str, x, y, size, color) {
    c.font = 'bold ' + size + 'px system-ui'
    c.textAlign = 'center'
    c.fillStyle = color
    c.fillText(str, x, y)
  }
  function coast(horizon) {
    oval('#ffe6a6', 357, 70, 34)
    for (const [base, amp, color] of [
      [0, 27, '#82b6a3'],
      [18, 19, '#438885'],
      [33, 13, sea]
    ]) {
      c.beginPath()
      c.moveTo(0, horizon)
      for (let x = 0; x <= 480; x += 2)
        c.lineTo(x, horizon - 53 + base + amp * Math.sin(x / 80 + base) + 7 * Math.sin(x / 17))
      c.lineTo(480, horizon)
      fill(color)
    }
    box(ink, 0, horizon, 480, 270 - horizon)
    for (let i = 0; i < 52; i++) {
      const x = (i * 113) % 480,
        y = horizon + ((i * 23) % (270 - horizon))
      line(Math.abs(x - 350) < 34 ? sun : sea, 1.3, x, y, x + 5 + (i % 16), y)
    }
  }
  const sky = c.createLinearGradient(0, 0, 0, 270)
  sky.addColorStop(0, '#8dd2c6')
  sky.addColorStop(0.62, '#ffefbe')
  sky.addColorStop(1, '#fed393')
  if (['ui', 'interaction', 'graphics'].includes(id)) {
    box(deep, 0, 0, 480, 270)
    for (let x = 16; x < 480; x += 16) for (let y = 8; y < 270; y += 16) oval('#235054', x, y, 0.8)
  } else box(sky, 0, 0, 480, 270)
  switch (id) {
    case 'ui': {
      box(ink, 86, 78, 308, 122, 61)
      box(mist, 86, 70, 308, 122, 61)
      box(deep, 90, 74, 300, 114, 57)
      for (let i = 0; i <= 1; i++)
        text(i ? 'ON' : 'OFF', 148 + i * 184, 137, 17, i === s.target ? paper : jade)
      const x = 148 + s.x * 184
      oval(sun, x, 131, 50)
      oval(paper, x, 131, 44)
      line(ink, 5, x, 113, x, 131)
      c.beginPath()
      c.arc(x, 134, 17, -0.96, Math.PI + 0.96)
      stroke(ink, 5)
      oval(sun, 148 + s.target * 184, 217, 4)
      break
    }
    case 'interaction':
      box(sea, 40, 131, 400, 8, 4)
      for (let i = 0; i <= 16; i++) line(jade, 1, 64 + i * 22, 176, 64 + i * 22, i % 4 ? 181 : 187)
      box(sun, s.x - 44, 103, 88, 64, 18)
      for (let i = -1; i <= 1; i++) line(ink, 3, s.x + 7 * i, 126, s.x + 7 * i, 144)
      line(paper, 2, s.pointer, 69, s.pointer, 118)
      oval(paper, s.pointer, 64, 7)
      oval(rust, s.pointer, 118, 6)
      break
    case 'graphics':
      for (let i = 0; i < 4; i++) line(sea, 1, 45, 215 - i * 50, 435, 215 - i * 50)
      s.heights.forEach((h, i) => {
        const x = 92 + 74 * i
        if (h > 0) box(i === 4 ? sun : jade, x - 21, 215 - h, 42, h, Math.min(6, h / 2))
        text('ABCDE'[i], x, 239, 14, paper)
      })
      break
    case 'character': {
      coast(175)
      box('#d7b172', 0, 226, 480, 44)
      for (let i = 0; i <= 12; i++) {
        const x = i * 44 - (s.travel % 44)
        oval(ink, x, 229, 5, 2)
        oval('#a7764c', x + 12, 244, 8, 2)
      }
      const y = s.y
      for (const [i, { hip, knee, foot }] of s.legs.entries()) {
        const color = i ? sun : rust
        line(color, 5, hip.x, y, knee.x, knee.y, foot.x, foot.y - 2, foot.x + 14, foot.y - 2)
        oval(color, knee.x, knee.y, 3.6)
      }
      // Sandpiper, folded wing, cheek, eye stripe and bill.
      line(deep, 9, 205, y - 22, 149, y - 39, 178, y - 19)
      oval(paper, 228, y - 21, 60, 34, -0.18)
      oval(ink, 213, y - 27, 52, 26, -0.14)
      oval(sea, 204, y - 31, 40, 16, -0.1)
      for (let i = 0; i < 4; i++) line(jade, 2, 183 + i * 10, y - 26, 191 + i * 10, y - 32)
      oval(paper, 268, y - 48, 27, 30)
      oval(ink, 270, y - 60, 26, 19)
      line(deep, 4, 291, y - 54, 342, y - 49)
      line(paper, 4, 252, y - 60, 267, y - 67, 286, y - 66)
      oval(sun, 279, y - 58, 5)
      oval(deep, 280, y - 58, 3)
      break
    }
    case 'mechanical': {
      coast(213)
      line(deep, 13, 187, 229, 240, 134, 295, 229)
      for (const offset of [-16, 0]) {
        const color = offset ? ink : '#93462c',
          x = s.x + offset
        c.beginPath()
        c.ellipse(x, s.y, 81, 97, 0, 0, tau)
        stroke(color, 12)
        for (let i = 0; i < 12; i++) {
          const a = s.angle + (i * tau) / 12,
            dx = 81 * Math.cos(a),
            dy = 97 * Math.sin(a)
          line(color, 6, x, s.y, x + dx, s.y + dy)
          if (!offset) {
            line(rust, 12, x + dx - 16, s.y + dy, x + dx, s.y + dy)
            oval(sun, x + dx, s.y + dy, 3)
          }
        }
      }
      oval(deep, s.x, s.y, 19)
      oval(rust, s.x, s.y, 13)
      oval(paper, 240, 134, 6)
      break
    }
    case 'environment':
      coast(144)
      for (const { root, bend, h } of s.reeds) {
        const color = h > 52 ? jade : sea
        c.beginPath()
        c.moveTo(root, 248)
        c.quadraticCurveTo(root, 248 - h * 0.72, root + bend, 248 - h)
        stroke(color, 3)
        // Attach the blade to the quadratic stem at u = 0.5.
        const leafX = root + bend * 0.25
        const leafY = 248 - h * 0.61
        line(color, 2, leafX, leafY, leafX - 10 + bend * 0.26, leafY - 12)
        oval(h > 52 ? sun : mist, root + bend, 248 - h, 3, 10, Math.atan2(bend, 0.28 * h))
      }
      break
    case 'physics':
      coast(230)
      oval(deep, 240, 232, 14 + s.y * 0.11, 4)
      oval(rust, 240, s.y, 18)
      oval(sun, 238, s.y - 3, 14)
      oval(paper, 233, s.y - 8, 4)
      for (let i = 0; i < 6; i++) line(ink, 2, 48, 52 + 32 * i, 56, 52 + 32 * i)
      break
    case 'fx':
      coast(208)
      if (s.drop !== null) oval('#206570', 240, s.drop - 8, 7, 9)
      if (s.age >= 0 && s.age < 1.3) {
        c.globalAlpha = 1 - s.age / 1.3
        c.beginPath()
        c.ellipse(240, 211, s.age * 116, 1 + s.age * 12, 0, 0, tau)
        stroke(paper, 3)
      }
      for (const { x, y, r, alpha } of s.particles) {
        c.globalAlpha = alpha
        oval(jade, x, y, r, r * 1.25)
        oval(paper, x - 1, y - 1, r * 0.53)
      }
  }
  c.restore()
}
