const test = require('node:test')
const assert = require('node:assert/strict')
const { deer, ducks, approach } = require('../site/model')
const times = Array.from({ length: 289 }, (_, i) => i / 24)
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, x + ' vs ' + y)
test('mallards maintain separate lanes, forward motion and offset beats', () => {
  for (const t of times) {
    const flock = ducks(t)
    assert.equal(flock.length, 5)
    for (const [i, b] of flock.entries()) {
      assert.ok(b.y > 315 && b.y < 435)
      assert.ok(b.x < ducks(t + 0.001)[i].x)
      if (i) assert.ok(Math.hypot(flock[i - 1].x - b.x, flock[i - 1].y - b.y) > 132)
    }
  }
})
test('approaching walker projects fixed stance points while moving toward the camera', () => {
  assert.ok(approach(12).scale > 3 * approach(0).scale)
  for (const t of times) {
    const a = approach(t),
      b = approach(t + 0.001)
    assert.ok(a.legs.some(l => l.stance))
    if (t < 12) assert.ok(a.scale < b.scale)
    a.legs.forEach((l, i) => {
      near(Math.hypot((l.kneeZ - a.center) * 63, a.height - l.kneeHeight), 27)
      near(Math.hypot((l.kneeZ - l.ground) * 63, l.kneeHeight - l.lift), 27)
      const next = b.legs[i]
      if (l.stance && next.stance) {
        near(l.x, next.x)
        near(l.y, next.y)
      }
    })
  }
})
test('four deer keep all three links rigid and leave the ground only on swing', () => {
  for (const t of times)
    deer(t).forEach((animal, i) => {
      const next = deer(t + 0.001)[i]
      assert.ok(animal.legs.filter(l => l.stance).length >= 2)
      animal.legs.forEach((l, j) => {
        near(Math.hypot(l.jointX - l.hipX, l.jointY - l.hipY), 24)
        near(Math.hypot(l.kx - l.jointX, l.ky - l.jointY), 28)
        near(Math.hypot(l.ankleX - l.kx, l.ankleY - l.ky), 28)
        assert.ok(l.footY <= 0)
        if (l.stance && next.legs[j].stance) {
          near(l.footY, 0)
          near(animal.x + animal.size * l.footX, next.x + next.size * next.legs[j].footX)
        }
      })
    })
})
test('seeking backward restores the exact pose', () => {
  for (const pose of [ducks, approach, deer]) {
    const a = pose(4.75)
    pose(12)
    assert.deepEqual(a, pose(4.75))
  }
})

test('the final step closes to a stationary two-foot stance', () => {
  const end = approach(12)
  near(end.center, approach(12.1).center)
  near(end.drive, 0)
  assert.ok((end.center - approach(11.999).center) / 0.001 < 0.002)
  for (const leg of end.legs) {
    near(leg.ground, end.center)
    near(leg.lift, 0)
    assert.ok(leg.stance)
  }
})
