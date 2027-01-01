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
      return { x, y, size, male, beat, i }
    })
  }
  function approach(t) {
    // Reserve the last two steps for braking. Keep the supporting foot fixed
    // while the other foot closes half a stride. The camera remains stationary.
    const braking = 9 / 0.85
    const u = Math.min(1, Math.max(0, (t - braking) / (12 - braking)))
    const strides = t < braking ? t * 0.85 : 9 + u * (1.2 + u * (0.6 - 0.8 * u))
    const center = t < braking ? strides : 9 + 1.2 * u - 0.4 * u ** 3
    const project = z => 1 / (1 - 0.0778 * z)
    const scale = project(center)
    const beat = tau * strides
    const drive = 1 - smooth(u)
    const sway = -1.65 * Math.sin(beat) * drive
    const height = 48 - 1.05 * Math.cos(2 * beat - 0.45) * drive
    const horizon = 272,
      camera = 53
    const legs = [0, 0.5].map((offset, i) => {
      const side = i ? 1 : -1
      const f = phase(strides + offset)
      const swing = Math.max(0, (f - 0.6) / 0.4)
      const closing = i === 0 && strides > 9.6
      const ground = closing
        ? 9.3 + 0.5 * smooth((strides - 9.6) / 0.4)
        : strides - f + 0.3 + smooth(swing)
      const lift = (closing ? 3 : 5) * Math.sin(Math.PI * swing) ** 2
      const depth = project(ground)
      // Two equal-length rigid links in the sagittal plane, positive z toward the camera.
      const dz = (ground - center) * 63,
        dy = height - lift
      const d = Math.hypot(dz, dy),
        bend = Math.sqrt(27 ** 2 - d ** 2 / 4)
      const kneeZ = center + (dz / 2 + (dy * bend) / d) / 63
      const kneeHeight = height - dy / 2 + (dz * bend) / d
      const kneeDepth = project(kneeZ)
      return {
        x: 640 + side * 3.7 * depth,
        y: horizon + (camera - lift) * depth,
        ground,
        depth,
        stance: f < 0.6,
        kneeZ,
        kneeHeight,
        lift,
        kneeX: 640 + (side * 3.7 + sway * 0.4) * kneeDepth,
        kneeY: horizon + (camera - kneeHeight) * kneeDepth
      }
    })
    return {
      x: 640 + sway * scale,
      y: horizon + camera * scale,
      hipY: horizon + (camera - height) * scale,
      center,
      height,
      drive,
      scale,
      legs,
      beat,
      t
    }
  }
  function deer(t) {
    return [
      [132, 358, 0.86, 0],
      [313, 426, 1.05, 0],
      [487, 406, 0.66, 0],
      [644, 384, 1.12, 1]
    ].map(([start, line, size, stag], i) => {
      const speed = 39 + i * 0.55,
        stride = 68,
        u = (t * speed) / (stride * size) + i * 0.32
      const x = start + t * speed,
        y = line
      const rise = 1.7 * Math.cos(2 * tau * u)
      const legs = [0.5, 0.75, 0, 0.25].map((offset, j) => {
        const f = phase(u + offset),
          fore = j % 2 === 1,
          swing = Math.max(0, (f - 0.64) / 0.36)
        const hipX = fore ? 37 : -40,
          hipY = -84 + rise
        const footX = hipX + stride * (0.32 - f + smooth(swing))
        const footY = -14 * Math.sin(Math.PI * swing) ** 2
        // Pastern joins the hoof, bend the carpus and hock in opposite directions.
        const ankleX = footX - 4,
          ankleY = footY - 13
        const dx = ankleX - hipX,
          dy = ankleY - hipY
        const axis =
          Math.atan2(dx, dy) +
          (fore ? -1 : 1) *
            (0.78 * Math.acos((dx * dx + dy * dy + 24 ** 2 - 56 ** 2) / (48 * Math.hypot(dx, dy))))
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
      return { x, y, size, stag, legs, rise, beat: tau * u, young: i === 2, time: t + i * 2 }
    })
  }
  return { ducks, approach, deer }
})()
if (typeof module !== 'undefined') module.exports = Field
