const { test } = require('node:test')
const assert = require('node:assert/strict')
const { catalog, pose, drag } = require('../scripts/scenes')
const close = (x, y, eps = 1e-7) => assert.ok(Math.abs(x - y) < eps, x + ' ≠ ' + y)

test('finite, repeatable poses at both extremes, reversible across 24 and 60 Hz', () => {
  for (const { id, min, max } of catalog)
    for (const p of [min, max])
      for (const good of [false, true]) {
        const frames = Array.from({ length: 241 }, (_, i) => pose(id, i / 60, p, good))
        JSON.stringify(frames, (_, v) => {
          if (typeof v === 'number') assert.ok(Number.isFinite(v))
          return v
        })
        for (let i = 48; i >= 0; i--)
          assert.deepEqual(pose(id, (2 * i) / 24, p, good), frames[i * 5])
      }
  assert.throws(() => pose('ui', -1, 12), RangeError)
  assert.throws(() => pose('physics', 1, 100), RangeError)
})
test('UI retarget preserves position and velocity at both reversals', () => {
  for (const t of [0.48, 1.35]) {
    const a = pose('ui', t - 1e-9, 6),
      b = pose('ui', t, 6)
    close(a.x, b.x)
    close(a.v, b.v, 1e-6)
    assert.ok(Math.abs(a.x - pose('ui', t, 6, false).x) > 0.01)
  }
})
test('free drag, both limits and negative grasp', () => {
  for (const d of [-31, 31]) {
    close(200 - d, drag(200, d, true).x)
    close(200, drag(200, d, false).x)
    close(64, drag(-50, d, true).x)
    close(416, drag(600, d, true).x)
  }
})
test('stagger changes reading order, never the result', () => {
  const read = (t, g) => pose('graphics', t, 220, g).heights
  assert.equal(read(0.6, true)[3], 0)
  assert.ok(read(0.6, false)[3] > 0)
  assert.deepEqual(read(2, true), [52, 84, 71, 118, 159])
  assert.deepEqual(read(2, false), read(2, true))
})
test('locked foot in world space, two rigid links, no lift penetration or joint flip', () => {
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  for (const p of [48, 88, 104])
    for (let i = 0; i <= 200; i++) {
      const t = i / 100
      const a = pose('character', t, p),
        b = pose('character', t + 0.001, p)
      a.legs.forEach(({ hip, knee, foot, stance }, j) => {
        close(distance(hip, knee), 44)
        close(distance(knee, foot), 44)
        assert.ok(foot.y <= 226 && knee.x < (hip.x + foot.x) / 2)
        if (stance && b.legs[j].stance) close(foot.x + a.travel, b.legs[j].foot.x + b.travel)
        assert.ok(distance(foot, b.legs[j].foot) < 0.5)
      })
    }
  const slip = t => pose('character', t, 88, false).legs[0].foot.x + t * 88
  assert.ok(slip(0.5) - slip(0) > 20)
})
test('bearing and projected tip return exactly after four seconds', () => {
  for (const t of [0, 0.3, 1, 2, 4]) {
    const { x, y, angle } = pose('mechanical', t, 3)
    close(x, 240)
    close(y, 134)
    close(Math.hypot((81 * Math.cos(angle)) / 81, (97 * Math.sin(angle)) / 97), 1)
    if (t === 4) close(angle, 6 * Math.PI)
    const bad = pose('mechanical', t, 3, false)
    close(Math.hypot(bad.x - x, bad.y - y), 12)
  }
})
test('travelling crest, fixed root, coherent delay', () => {
  const a = pose('environment', 0, 100).reeds,
    b = pose('environment', 0.15, 100).reeds
  close(a[0].root, b[0].root)
  close(a[0].bend, b[1].bend)
  assert.notEqual(a[0].bend, a[1].bend)
  assert.equal(new Set(pose('environment', 0, 100, false).reeds.map(r => r.bend)).size, 1)
})
test('gravity, contact time, energy ratio, final rest', () => {
  const y = t => pose('physics', t, 65).y
  close(y(0.4), 92)
  close(y(0.8), 212)
  close((212 - y(0.8 + 0.8 * 0.65)) / 160, 0.65 ** 2)
  close(y(40), 212)
  assert.notEqual(y(0.4), pose('physics', 0.4, 65, false).y)
  for (let i = 0; i < 600; i++) assert.ok(pose('physics', i / 60, 85).y <= 212)
})
test('particles born on impact, stable prefixes, bounded lifetime', () => {
  const at = (t, n = 42, good = true) => pose('fx', t, n, good).particles
  assert.equal(at(0.79).length, 0)
  assert.ok(at(0.79, 42, false).length)
  assert.ok(at(0.8).every(r => r.x === 240 && r.y === 208))
  assert.equal(at(0.8).length, 42)
  assert.deepEqual(at(0.98, 8), at(0.98).slice(0, 8))
  assert.equal(at(1.8).length, 0)
})
