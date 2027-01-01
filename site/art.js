// Painted parts use the atlas coordinates below. Joint targets, feet and contact
// times come from the scene model, independent of resolution and playback rate.
const { sin, cos, PI, hypot } = Math
const plates = {}
async function loadPlates() {
  await Promise.all(
    ['water', 'meadow', 'path', 'hero', 'wildlife'].map(async name => {
      const img = new Image()
      img.src = 'plates/' + name + '.webp'
      await img.decode()
      plates[name] = img
    })
  )
}
function group(c, x, y, scale, angle, fn) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(scale, scale)
  fn()
  c.restore()
}
function oval(c, color, x, y, rx, ry) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, 2 * PI)
  c.fill()
}
function shadow(c, x, y, w, h, power) {
  group(c, x, y, 1, 0, () => {
    c.scale(w, h)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, 'rgba(52,32,13,' + power + ')')
    g.addColorStop(1, 'rgba(72,42,19,0)')
    oval(c, g, 0, 0, 1, 1)
  })
}
function mark(c, x, y, contact, r) {
  oval(c, '#422a21', x, y, r + 1, r + 1)
  oval(c, contact ? '#fb7338' : '#fffdea', x, y, r, r)
}
function line(c, color, width, path) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  for (const [x, y] of path) c.lineTo(x, y)
  c.stroke()
}
// Cutout masks are in unscaled source pixels. Overlap inside each joint hides
// the seam even when a shoulder or knee changes direction.
const masks = new Map()
function part(c, img, mask) {
  if (!masks.has(mask)) masks.set(mask, new Path2D(mask))
  c.save()
  c.clip(masks.get(mask))
  c.drawImage(img, 0, 0)
  c.restore()
}
function walker(c, s, debug) {
  const { x, y, scale, legs, hipY, beat, drive, t } = s
  const unit = scale * 0.061
  const swing = sin(beat - 0.4) * drive
  shadow(c, x - 5 * scale, y, 27 * scale, 4 * scale, 0.29)
  for (const l of legs) shadow(c, l.x, l.y, 5 * l.depth, 1.2 * l.depth, l.stance ? 0.56 : 0.16)
  // In each trouser leg the hip, knee, and shoe are different depth samples.
  // Register the seam along the projected thigh and shin segments.
  function pants(l, i) {
    const side = i ? 1 : -1
    const seam = i ? 564 : 452
    const topX = x + side * 3.5 * scale
    const clips = i
      ? ['M508 594H638L660 900L663 1060H512Z', 'M512 1010H730V1536H512Z']
      : ['M389 594H514L511 1060H350L370 800Z', 'M292 1010H512V1536H292Z']
    function bone(mask, X, Y, U, V, offset, length) {
      c.save()
      c.transform(unit, 0, (U - X) / length, (V - Y) / length, X, Y)
      c.translate(-seam, -offset)
      part(c, plates.hero, mask)
      c.restore()
    }
    bone(clips[0], topX, hipY - 4 * scale, l.kneeX, l.kneeY, 635, 402)
    bone(clips[1], l.kneeX, l.kneeY, l.x, l.y, 1037, 491)
  }
  const order = legs[0].depth > legs[1].depth ? [1, 0] : [0, 1]
  for (const i of order) pants(legs[i], i)
  group(c, x, hipY, unit, 0.026 * swing, () => {
    c.translate(-514, -703)
    function arm(side) {
      const pivot = side < 0 ? 405 : 622
      const forward = side * sin(beat + 0.55) * drive
      group(
        c,
        pivot,
        306,
        1,
        side * (0.105 + 0.088 * forward) + 0.025 * sin(beat - 0.32) * drive,
        () => {
          c.scale(1 + forward * 0.042, 1 + forward * 0.079)
          c.translate(-pivot, -306)
          part(
            c,
            plates.hero,
            side < 0
              ? 'M204 259L403 266L433 391L422 471L405 550L384 620L354 820H204Z'
              : 'M622 267H819V820H676L644 613L626 532L607 452L593 395Z'
          )
        }
      )
    }
    // The far arm swings behind the lapel. The near cuff overlaps the hip.
    arm(swing >= 0 ? -1 : 1)
    part(
      c,
      plates.hero,
      'M398 270L486 228H544L627 270L598 398L604 478L645 612L655 653L541 674L526 544L510 675L375 657L412 528L439 466L428 389Z'
    )
    arm(swing >= 0 ? 1 : -1)
    group(c, 514, 239, 1, -0.041 * swing + 0.018 * sin(t * 2), () => {
      c.translate(-514, -239)
      part(c, plates.hero, 'M350 0H673V240L551 234L520 256L476 235H350Z')
    })
  })
  if (debug)
    for (const l of legs) {
      line(c, '#fff6c9', 1.8, [
        [l.x - 24, l.y],
        [l.x + 24, l.y]
      ])
      mark(c, l.x, l.y, l.stance, 4)
    }
}
function sika(c, { x, y, size, stag, legs, rise, beat, young, time }, debug) {
  group(c, x, y, size, 0, () => {
    shadow(c, -3, 1, 95, 8, 0.27)
    for (const l of legs) if (l.stance) shadow(c, l.footX + 1, 0, 12, 2, 0.68)
    function limb(l, j) {
      const far = j < 2,
        fore = j % 2 === 1
      const points = [
        [l.hipX, l.hipY],
        [l.jointX, l.jointY],
        [l.kx, l.ky],
        [l.ankleX, l.ankleY],
        [l.footX, l.footY - 2]
      ]
      // Profile tapers through the forearm or stifle, cannon and fetlock.
      // Use the same longitudinal and transverse colour variation as the coat.
      // Separate capsules follow each bone all the way to its pivot.
      const radii = [fore ? 10 : 13, fore ? 5 : 6.6, 3.1, 1.85, 2.35]
      for (let k = 0; k < 4; k++) {
        const [x, y] = points[k],
          [ex, ey] = points[k + 1]
        const a = radii[k],
          b = radii[k + 1],
          h = hypot(ex - x, ey - y)
        group(c, x, y, 1, Math.atan2(y - ey, x - ex) + PI / 2, () => {
          const col = far
            ? ['#45271d', '#764224', '#975829', '#633b21']
            : k < 2
            ? ['#79401d', '#c1732d', '#e89c4f', '#95532a']
            : ['#573520', '#955427', '#d8a162', '#76402a']
          const g = c.createLinearGradient(-a, 0, a, 0)
          col.forEach((v, i) => g.addColorStop(i / 3, v))
          c.fillStyle = g
          c.beginPath()
          c.moveTo(-a, 0)
          c.quadraticCurveTo(-a * 0.72, h * 0.65, -b, h)
          c.arc(0, h, b, PI, 0, true)
          c.quadraticCurveTo(a * 0.68, h * 0.61, a, 0)
          c.arc(0, 0, a, 0, PI, true)
          c.fill()
          if (!far) {
            line(c, '#ffe0adab', 0.76, [
              [a * 0.65, 1],
              [b * 0.68, h - 0.5]
            ])
            for (let q = 0; q < 13; q++) {
              const top = (q * h) / 15,
                off = sin(q * 64) * (a + ((b - a) * q) / 15) * 0.6
              line(c, q % 2 ? '#ffecb868' : '#73300e68', 0.46, [
                [off, top],
                [off * 0.84, top + 3]
              ])
            }
          }
        })
      }
      group(c, l.footX, l.footY, 1, -l.footY * 0.04, () => {
        c.fillStyle = '#39291f'
        c.fill(new Path2D('M-2 0L-2 -4Q3 -6 7 0Z'))
        line(c, '#b68357', 0.7, [
          [2, -3],
          [4, -1]
        ])
      })
    }
    legs.forEach(limb)
    // Register the coat at the shoulder and pelvis. Both deer plates share
    // the same local joint convention, but the doe has a shorter muzzle.
    const dx = stag ? 0 : 768
    group(c, -89, -75 + rise, 0.265, 0, () => {
      c.translate(-dx, stag ? -694 : -702)
      const body = stag
        ? 'M70 568L499 568L555 719Q493 815 411 766L264 789Q152 808 113 729Z'
        : 'M842 571L1260 571L1307 727Q1253 814 1166 775L1024 788Q916 812 880 729Z'
      part(c, plates.wildlife, body)
      const px = dx + 495
      group(
        c,
        px,
        662,
        young ? 1.07 : 1,
        0.036 * sin(beat * 2 + 0.25) + 0.052 * sin(time * 1.8),
        () => {
          c.translate(-px, -662)
          part(
            c,
            plates.wildlife,
            stag
              ? 'M392 345H736V748L539 744L467 662L489 615L392 568Z'
              : 'M1180 380H1518V747L1292 733L1232 671L1240 625L1180 570Z'
          )
        }
      )
    })

    if (debug)
      for (const l of legs) {
        line(c, '#fff6c9', 1.3, [
          [l.hipX, l.hipY],
          [l.jointX, l.jointY],
          [l.kx, l.ky],
          [l.ankleX, l.ankleY],
          [l.footX, l.footY]
        ])
        mark(c, l.footX, l.footY, l.stance, 3.6)
      }
  })
}

// Local offscreen puppet. The neck pivots at the collar and the reflection
// samples the resulting pose, including the beak and the trailing feathers.
function waterbirds() {
  const sprite = document.createElement('canvas')
  sprite.width = 760
  sprite.height = 350
  const p = sprite.getContext('2d')
  return function mallard(c, { x, y, size, male, beat, i }, t, debug) {
    p.clearRect(0, 0, 760, 350)
    const shift = male ? 0 : 760
    group(p, -shift, 0, 1, 0, () => {
      part(
        p,
        plates.wildlife,
        male
          ? 'M0 146L486 146L498 171L663 202L692 340H0Z'
          : 'M770 126L1208 126L1246 170L1435 208L1440 342H770Z'
      )
      const px = male ? 554 : 1310
      group(p, px, 220, 1, 0.033 * sin(beat - 0.9) + 0.045 * sin(t * 1.4 + i), () => {
        p.translate(-px, -220)
        part(
          p,
          plates.wildlife,
          male ? 'M452 0H752V183L588 222L488 189Z' : 'M1194 0H1520V187L1338 222L1246 180Z'
        )
      })
    })
    group(c, x, y, size, 0, () => {
      // Each ring retains its point of origin as the flock moves forward.
      for (let k = 0; k < 5; k++) {
        const age = ((beat / (2 * PI) + k) % 5) / 5
        const lag = (age * 5) / (0.72 + i * 0.04)
        const prior = Field.ducks(t - lag)[i]
        const root = (prior.x - x) / size - 38,
          level = (prior.y - y) / size
        c.strokeStyle = 'rgba(254,255,216,' + 0.23 * sin(PI * age) ** 0.6 + ')'
        c.lineWidth = 1.2
        c.beginPath()
        c.ellipse(root, level, 23 + age * 59, 4 + age * 14, 0, 0, 2 * PI)
        c.stroke()
      }
      for (let k = 0; k < 36; k++) {
        const sy = 327 - k * 8
        c.globalAlpha = 0.44 * (1 - k / 36)
        c.drawImage(
          sprite,
          0,
          sy,
          760,
          8,
          -91 + sin(k * 1.25 + t * 3) * (0.8 + k * 0.14),
          k * 1.39,
          182,
          1.6
        )
      }
      c.globalAlpha = 1
      oval(c, '#25403452', -4, 0, 68, 5)
      c.save()
      c.beginPath()
      c.rect(-100, -110, 200, 111)
      c.clip()
      c.rotate(0.013 * sin(beat))
      c.drawImage(sprite, -91, -78 + sin(beat * 2) * 0.7, 182, 84)
      c.restore()
      for (const sign of [-1, 1]) {
        c.beginPath()
        c.moveTo(74, 0)
        c.bezierCurveTo(58, sign * 6, 0, sign * 4, -68, sign * 3)
        c.strokeStyle = '#fffcdea3'
        c.lineWidth = 1.15
        c.stroke()
      }
      if (debug) {
        line(c, '#fff6c9', 1.5, [
          [-87, 0],
          [87, 0]
        ])
        mark(c, 0, 0, true, 4)
      }
    })
  }
}

function landscape(canvas, id, width) {
  const ratio = width / 1280
  canvas.width = width
  canvas.height = Math.round(540 * ratio)
  const c = canvas.getContext('2d')
  c.scale(ratio, ratio)
  c.imageSmoothingQuality = 'high'
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const bg = [plates.water, plates.path, plates.meadow][id]
  const bird = id === 0 ? waterbirds() : null
  return (t, debug = false) => {
    c.drawImage(bg, 0, 0, 1280, 540.5)
    if (id === 0) {
      for (let j = 0; j < 140; j++) {
        const x = (j * 89) % 1280,
          y = 272 + ((j * 57) % 265)
        const a = 0.5 + 0.5 * cos(j * 7 + t * 2.2)
        line(c, 'rgba(255,247,201,' + 0.5 * a + ')', 1.1, [
          [x, y],
          [x + 4 + a * 13, y]
        ])
      }
      Field.ducks(t)
        .sort((a, b) => a.y - b.y)
        .forEach(d => bird(c, d, t, debug))
    }
    if (id === 1) walker(c, Field.approach(t), debug)
    if (id === 2)
      Field.deer(t)
        .sort((a, b) => a.y - b.y)
        .forEach(d => sika(c, d, debug))
  }
}
