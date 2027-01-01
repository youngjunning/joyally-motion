// World space is in logical pixels. The gallery always samples absolute scene time.
const Field = (() => {
  const tau = Math.PI * 2
  const smooth = u => u ** 3 * (10 - 15 * u + 6 * u * u)
  const phase = f => f - Math.floor(f)
  function ducks(t) {
    return [
      [145, 360, 0.86, 1],
      [282, 420, 1.13, 0],
      [412, 330, 0.76, 0],
      [572, 391, 1.16, 1],
      [755, 348, 0.95, 1]
    ].map(([start, line, size, male], i) => {
      const beat = tau * (t * (0.72 + 0.04 * i) + i * 0.38)
      const x = start + (27 + i * 0.6) * t + 2.5 * Math.sin(beat)
      const y = line + 5 * Math.sin(0.68 * t + i) + 1.8 * Math.sin(beat * 2)
      return { x, y, size, male, beat }
    })
  }
  function approach(t) {
    const strides = t * 0.85
    // Perspective from a fixed camera. Feet advance in world space only in swing.
    const project = u => 1 / (1 - 0.073 * u)
    const scale = project(strides)
    const legs = [0, 0.5].map((offset, i) => {
      const f = phase(strides + offset)
      const swing = Math.max(0, (f - 0.6) / 0.4)
      const ground = strides - f + 0.3 + smooth(swing)
      const depth = project(ground)
      const lift = 5 * Math.sin(Math.PI * swing) ** 2
      return {
        x: 640 + (i ? 7 : -7) * depth,
        y: 238 + (59 - lift) * depth,
        ground,
        stance: f < 0.6
      }
    })
    return {
      x: 640 + scale * 1.5 * Math.sin(tau * strides),
      y: 238 + 59 * scale,
      scale,
      legs,
      beat: tau * strides
    }
  }
  function deer(t) {
    return [
      [154, 358, 0.86, 0],
      [333, 426, 1.05, 0],
      [525, 406, 0.66, 0],
      [738, 384, 1.12, 1]
    ].map(([start, line, size, stag], i) => {
      const speed = 29 + i * 0.55,
        stride = 92,
        u = (t * speed) / (stride * size) + i * 0.32
      const x = start + t * speed,
        y = line
      const rise = 2.6 * Math.cos(2 * tau * u)
      const legs = [0.5, 0.75, 0, 0.25].map((offset, j) => {
        const f = phase(u + offset),
          fore = j % 2 === 1,
          swing = Math.max(0, (f - 0.64) / 0.36)
        const hipX = fore ? 37 : -40,
          hipY = -75 + rise
        const footX = hipX + stride * (0.32 - f + smooth(swing))
        const footY = -14 * Math.sin(Math.PI * swing) ** 2
        // Pastern joins the hoof, bend the carpus and hock in opposite directions.
        const ankleX = footX - 4,
          ankleY = footY - 13
        const dx = ankleX - hipX,
          dy = ankleY - hipY
        const axis =
          Math.atan2(dx, dy) +
          (fore ? -1 : 1) * (0.66 - 0.024 * Math.max(0, Math.hypot(dx, dy) - 60))
        const jointX = hipX + 24 * Math.sin(axis),
          jointY = hipY + 24 * Math.cos(axis)
        const ax = ankleX - jointX,
          ay = ankleY - jointY,
          d = Math.hypot(ax, ay)
        const bend = (fore ? 1 : -1) * Math.sqrt(28 ** 2 - d ** 2 / 4)
        return {
          hipX,
          hipY,
          jointX,
          jointY,
          kx: jointX + ax / 2 + (ay * bend) / d,
          ky: jointY + ay / 2 - (ax * bend) / d,
          ankleX,
          ankleY,
          footX,
          footY,
          stance: f < 0.64
        }
      })
      return { x, y, size, stag, legs, rise, beat: tau * u }
    })
  }
  return { ducks, approach, deer }
})()
if (typeof module !== 'undefined') module.exports = Field
