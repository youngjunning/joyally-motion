// Original layered landscape. Static scenery is cached separately from articulated subjects.
function studio(c) {
  const pi = Math.PI,
    tau = 2 * pi,
    { sin, cos } = Math
  const ink = '#183634',
    teal = '#155f5a',
    gold = '#f7b54b',
    cream = '#fff4d6'
  function fill(color) {
    c.fillStyle = color
    c.fill()
  }
  function path(color, d) {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  function curve(color, w, d) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke(new Path2D(d))
  }
  function line(color, w, ...v) {
    c.beginPath()
    for (let i = 0; i < v.length; i += 2) c.lineTo(v[i], v[i + 1])
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  function oval(color, x, y, r, h = r, a = 0) {
    c.beginPath()
    c.ellipse(x, y, r, h, a, 0, tau)
    fill(color)
  }
  function grad(top, bottom, ...colors) {
    const g = c.createLinearGradient(0, top, 0, bottom)
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a))
    return g
  }
  function group(x, y, s, fn, a = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.scale(s, s)
    fn()
    c.restore()
  }
  c.lineCap = c.lineJoin = 'round'
  let seed = 99
  function r() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  function foliage(x, y, s, color) {
    for (let j = 0; j < 28; j++) {
      const a = r() * tau,
        d = r() * s
      oval(color, x + cos(a) * d, y + sin(a) * d * 0.76, s * (0.15 + r() * 0.25))
    }
  }
  function pine(x, y, s, col) {
    line(col, 2, x, y, x, y - s)
    for (let i = 1; i < 17; i++) {
      const a = i / 17
      const w = (0.08 + r() * 0.13) * s * a
      line(
        col,
        s * 0.035,
        x - w,
        y - s + a * s * 0.9,
        x,
        y - s + a * s * 0.76,
        x + w * 0.8,
        y - s + a * s * 0.92
      )
    }
  }
  function temple(x, y) {
    group(x, y, 1, () => {
      for (let j = 0; j < 3; j++)
        group(0, -j * 26, 1 - j * 0.18, () => {
          path('#976244', 'M-29 0V-25H29V0Z')
          for (let i = -24; i <= 24; i += 12) line('#ffda87', 7, i, -6, i, -24)
          path(ink, 'M-54 -36 Q-38 -26 -8 -46 L0 -53 L8 -46 Q38 -26 54 -36 L44 -26 Q0 -15 -44 -26Z')
          curve('#d08844', 2, 'M-51 -33 Q0 -15 51 -33')
          line('#643f33', 4, -36, 0, 36, 0)
        })
      line(ink, 2, 0, -84, 0, -102)
      oval(gold, 0, -95, 3)
    })
  }
  function background(scene) {
    seed = 8792
    const water = scene === 0
    c.fillStyle = grad(0, 300, '#b3d9d1', '#f8edce', '#ffcf8b')
    c.fillRect(0, 0, 1280, 540)
    const halo = c.createRadialGradient(868, 110, 42, 868, 110, 298)
    halo.addColorStop(0, '#ffe0a1')
    halo.addColorStop(1, '#ffdda000')
    c.fillStyle = halo
    c.fillRect(0, 0, 1280, 300)
    oval('#fff9d4', 868, 110, 49)
    for (let j = 0; j < 55; j++)
      oval('#fff6da42', r() * 1280, 60 + r() * 130, r() * 165, 1 + r() * 2)
    for (let k = 0; k < 4; k++) {
      const base = 145 + k * 35
      c.beginPath()
      let drift = 0
      for (let x = 0; x <= 1280; x += 2) {
        drift = drift * 0.95 + (r() - 0.5) * 4
        const y =
          base +
          28 * sin(x / 97 + 1.4 * k) +
          13 * cos(x / 39 + k) +
          7 * sin(x / 22) +
          drift -
          22 * Math.cos(x / 170)
        c.lineTo(x, y)
      }
      c.lineTo(1280, 320)
      c.lineTo(0, 320)
      fill(grad(base - 52, base + 60, ['#8eaea9', '#64988f', '#397672', '#285a55'][k], '#f7e5bd'))
    }
    for (let i = 0; i < 13; i++) {
      const x = 468 + r() * 266,
        y = 66 + 24 * sin(x * 0.023) + r() * 24
      group(x, y, 0.45 + r() * 0.65, () => curve('#43615c', 1.7, 'M-10 -5 Q-3 -5 0 0 Q5 -6 10 -4'))
    }
    for (let i = 0; i < 300; i++) {
      const x = r() * 1280
      pine(x, 271, 9 + r() * 36 + 29 * cos(x / 140) ** 2, '#38736a')
    }
    for (let i = 0; i < 69; i++)
      foliage(
        1030 + r() * 230,
        240 - r() * 52,
        23,
        ['#9b622d', '#d98737', '#d9ae54', '#376451'][i % 4]
      )
    temple(1057, 228)
    for (let i = 0; i < 32; i++)
      foliage(930 + r() * 350, 252, 12 + r() * 20, ['#386755', '#224a42', '#b67e3b'][i % 3])
    path(ink, 'M0 225Q95 257 268 265L0 280ZM1280 202Q1143 245 888 270H1280Z')
    c.fillStyle = grad(
      267,
      540,
      ...(water ? ['#e2dba9', '#70b1a0', '#348b82', '#1e6763'] : ['#cbb66c', '#94a55c', '#596e3f'])
    )
    c.fillRect(0, 267, 1280, 273)
    if (water) {
      for (let i = 0; i < 1950; i++) {
        const x = r() * 1280,
          y = r() * 275
        const glow = Math.abs(x - 868) < (35 + y * 0.48) * r()
        line(
          glow ? '#fff1b7b8' : i % 2 ? '#f4f2bf42' : '#16575420',
          0.5 + r() * 2,
          x,
          267 + y,
          x + 3 + r() * 28,
          267 + y
        )
      }
      for (let i = 0; i < 330; i++) {
        const x = 975 + r() * 245,
          y = r() * 135
        line('#22544c30', 1 + r() * 3, x, 267 + y, x + 8 + r() * 28, 267 + y)
      }
    } else {
      for (let i = 0; i < 3300; i++) {
        const x = r() * 1280,
          y = r() * 270
        line(
          i % 2 ? '#27544333' : '#ffe79b66',
          1,
          x,
          267 + y,
          x + (r() - 0.4) * 7,
          267 + y - r() * (3 + y * 0.05)
        )
      }
      if (scene === 1) {
        path(
          grad(267, 540, '#e3c481', '#f5d59e', '#c59d70'),
          'M594 267L694 267Q739 415 1100 540H182Q537 425 594 267'
        )
        for (let i = 0; i < 870; i++) {
          const y = r() * 273
          oval(
            '#76543829',
            640 + (r() - 0.5) * (75 + y * y * 0.01),
            267 + y,
            1 + r() * y * 0.03,
            1 + r() * 1.7
          )
        }
      }
      for (let i = 0; i < 2; i++)
        group(i ? 1280 : 0, 0, 1, () => {
          if (i) c.scale(-1, 1)
          path('#3d4936', 'M0 350Q49 309 62 166L10 29H95L86 194Q65 326 130 350Z')
          for (let j = 0; j < 75; j++)
            foliage(
              r() * 175,
              80 + r() * 118,
              30,
              ['#275545', '#558354', '#c4973c', '#e2ae4b'][j % 4]
            )
        })
    }
    for (let i = 0; i < 42; i++)
      foliage(r() * 244 - 35, -12 + r() * 48, 33, ['#225846', '#47816b', '#818e41'][i % 3])
    for (let i = 0; i < 30; i++) {
      const x = r() * 211,
        h = r() * 132
      curve('#397358', 1.4, 'M' + x + ' 24q-15 39 8 ' + h)
      for (let j = 0; j < h; j += 8)
        oval(j % 3 ? '#396948' : '#799348', x + 8 * sin(j / 17), 29 + j, 2, 8, 0.5)
    }
    for (let i = 0; i < 68; i++)
      foliage(1210 + r() * 146, -10 + r() * 120, 33, ['#114e40', '#255946', '#be8437'][i % 3])
    for (let j = 0; j < 30000; j++) {
      c.fillStyle = j % 2 ? '#faf3d424' : '#0f381812'
      c.fillRect(r() * 1280, r() * 540, 1, 1)
    }
  }
  function foreground() {
    seed = 66
    for (let i = 0; i < 310; i++) {
      const x = r() * 1280,
        f = (Math.abs(x - 640) / 640) ** 5,
        h = 5 + f * r() * 138
      const color = ['#123e37', '#285745', '#6e8547', '#e0ab4e'][i % 4]
      const bend = (r() - 0.55) * h
      line(color, 1.6, x, 544, x + bend * 0.4, 540 - h * 0.67, x + bend, 540 - h)
      if (i % 6 === 0) oval(gold, x + bend, 540 - h, 2, 9, Math.atan2(bend, h))
      else oval(color, x + bend * 0.6, 540 - h * 0.74, 3, h * 0.22, Math.atan2(bend, h))
    }
  }
  function mallard({ x, y, size, male, beat }, debug) {
    group(x, y, size, () => {
      for (let k = 0; k < 5; k++) {
        const u = (k + ((beat / tau) % 1)) / 5
        c.globalAlpha = 0.8 * (1 - u) * Math.min(1, u * 12)
        for (let side of [1, -1])
          line(
            '#fff7c0',
            1.6,
            -32 - 132 * u,
            side * (4 + 18 * u),
            -55 - 132 * u,
            side * (8 + 21 * u)
          )
      }
      c.globalAlpha = 1
      oval('#103e4266', 0, 4, 66, 6)
      for (let i = 0; i < 12; i++)
        line(
          male ? '#17423d45' : '#663f2345',
          2,
          7 + i * 3 + 5 * sin(i + beat),
          5 + 2 * i,
          53 + 6 * sin(i * 0.8 + beat),
          5 + 2 * i
        )
      const body = grad(
        -27,
        4,
        ...(male ? ['#f9e8cc', '#d7d3be', '#9c9380'] : ['#d39755', '#ad693c', '#7b4e32'])
      )
      path(ink, 'M-36 -13L-74 -36L-57 -13L-37 -3Z')
      path(body, 'M-67 -23Q-38 -32 0 -26Q44 -35 55 -14Q54 10 -30 -1Q-52 -3 -67 -23')
      path(male ? '#874632' : '#af7541', 'M13 -26Q40 -43 51 -33Q73 -9 40 -3L24 -2Q35 -10 13 -26')
      group(
        42,
        -26,
        1,
        () => {
          const head = male ? grad(-40, 0, '#368b68', '#0f5146', '#072d35') : '#c49964'
          path(head, 'M-18 2Q-9 -4 -15 -15C-24 -44 15 -45 19 -24Q21 -16 9 -9L11 0Q-1 6 -18 2')
          if (male) curve(cream, 3, 'M-15 2Q-3 6 11 0')
          else curve('#64452d', 3, 'M-16 -23Q2 -25 18 -19')
          path(male ? gold : '#da8435', 'M17 -24Q24 -19 39 -18Q44 -12 30 -12L9 -15Z')
          oval('#44270b', 24, -18, 1.6, 0.7)
          oval('#151c1b', 7, -25, 3.7)
          oval('#fff8d8', 8, -26, 1.3)
        },
        0.045 * sin(beat)
      )
      path(male ? '#787b70' : '#694b36', 'M-58 -22Q-4 -43 22 -17Q24 0 -24 -8L-58 -22')
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 7; i++)
          oval(
            male ? '#c5beb0' : '#d39755',
            -41 + i * 8 + j * 3,
            -23 - j + 3 * j - 4 * sin(i * 0.5),
            4,
            1.5,
            -0.22
          )
      path(cream, 'M-43 -15L-6 -19L-21 -9L-48 -12Z')
      line('#374b9e', 4, -42, -14, -18, -15)
      line('#f8efbf', 1.5, -51, 0, -19, 1, 15, 2, 61, 0)
      if (debug) {
        line('#fff7bf', 2, -88, 0, 88, 0)
        oval('#ff814b', 0, 0, 4)
      }
    })
  }
  function sika({ x, y, size, stag, legs, rise, beat }, debug) {
    group(x, y, size, () => {
      oval('#273d325e', 0, 0, 80, 7)
      function leg(l, far) {
        const { hipX, hipY, jointX, jointY, kx, ky, ankleX, ankleY, footX, footY, stance } = l
        const color = far ? '#593625' : '#a45a30'
        line(color, 14, hipX, hipY, jointX, jointY)
        line(color, 8, jointX, jointY, kx, ky)
        line(color, 6, kx, ky, ankleX, ankleY, footX, footY - 3)
        line('#3b2a24', 5, footX, footY - 3, footX + 5, footY - 2.5)
        if (debug) {
          line('#fff4cc', 1.5, hipX, hipY, jointX, jointY, kx, ky, ankleX, ankleY, footX, footY)
          oval(stance ? '#fc642a' : 'white', footX, footY, 4)
        }
      }
      legs.slice(0, 2).forEach(l => leg(l, true))
      group(0, rise, 1, () => {
        group(-58, -94, 1, () => oval('#fff0c7', -6, 1, 13, 5, -0.8), sin(beat) * 0.15)
        oval(cream, -4, -77, 50, 18)
        path(
          grad(-110, -57, '#834322', '#c87732', '#da9954'),
          'M-57 -64C-79 -103 -49 -115 -12 -104Q26 -95 50 -105Q62 -64 28 -60Q9 -74 -25 -62Q-47 -45 -57 -64'
        )
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 9 - j; i++)
            oval('#ffe9b9', -50 + i * 10 + j * 4, -98 + j * 7 + 4 * sin(i * 0.48), 2.6, 1.8)
        group(
          38,
          -87,
          1,
          () => {
            path('#ae612e', 'M-14 -12Q4 -18 17 -51L32 -47Q20 33 0 25Z')
            path('#f3c884', 'M17 -1L28 -46L35 -46Q29 -14 17 -1')
            group(
              25,
              -51,
              1,
              () => {
                if (stag)
                  for (let i = 0; i < 2; i++)
                    group(
                      i * 11,
                      0,
                      1,
                      () => {
                        line('#6c4328', 3, 0, -6, -14, -28, -33, -38, -38, -48)
                        line('#714a2e', 2, -13, -27, -10, -47)
                        line('#714a2e', 2, -26, -34, -26, -53)
                      },
                      i * 0.35
                    )
                oval('#84492b', -12, -12, 15, 5, 0.65)
                oval('#e5b285', -12, -12, 10, 2, 0.65)
                oval('#9e5228', 2, -17, 12, 5, -1)
                oval('#c67836', 6, -1, 18, 13, 0.23)
                oval('#ffe1ae', 18, 6, 16, 6, 0.32)
                oval('#41291c', 32, 9, 4, 3)
                oval('#211e17', 11, -4, 3.4)
                oval(cream, 12, -5, 1)
              },
              sin(beat * 2 + 0.3) * 0.05
            )
          },
          0.065 * cos(beat)
        )
      })
      legs.slice(2).forEach(l => leg(l, false))
    })
  }

  function walker({ x, y, scale, legs, beat }, debug) {
    const sway = sin(beat),
      bob = 0.95 * cos(beat * 2)
    oval('#4b463c42', x, y, 22 * scale, 3 * scale)
    for (const [i, l] of legs.entries()) {
      const kx = (l.x + x) / 2 + (i ? 3 : -3) * scale
      line(
        '#2b4545',
        5 * scale,
        x + (i ? 5 : -5) * scale,
        y - 25 * scale,
        kx,
        y - 13 * scale,
        l.x,
        l.y - 2 * scale
      )
      oval('#432f29', l.x, l.y - 1.6 * scale, 4.8 * scale, 2 * scale)
      if (debug) {
        line('#fef3c8', 1, l.x - 28, l.y, l.x + 28, l.y)
        oval(l.stance ? '#f66d32' : cream, l.x, l.y, 4)
      }
    }
    group(x, y, scale, () => {
      group(0, bob, 1, () => {
        for (const side of [-1, 1]) {
          const swing = side * sway
          group(
            side * 9.6,
            -40,
            1,
            () => {
              const tip = 19 - 4 * swing
              oval('#efb68b', 0, tip + 1, 2.8, 4)
              path(
                side === 1 ? '#226561' : '#184a49',
                'M-3 -3 Q6 -4 5 5 L7 ' + tip + ' L-5 ' + tip + 'Z'
              )
              line('#eec379', 1.4, -5, tip - 1, 6, tip - 1)
            },
            -side * (0.25 + 0.16 * swing)
          )
        }
        group(
          0,
          -25,
          1,
          () => {
            path(
              grad(-14, 20, '#226659', '#17413d'),
              'M-11 -16L11 -16L8 -4Q11 9 17 16Q0 20 -17 16Q-10 8 -8 -4Z'
            )
            curve('#e9bb68', 1, 'M-16 15Q0 19 16 15M-6 -16L4 -6L9 17M6 -16L-2 -11')
            line('#efbd62', 3, -8, -4, 8, -4)
            oval('#89d9c3', 0, -4, 2)
            for (let i = 0; i < 4; i++) oval('#d5ac5f', -11 + i * 2, 12 - i * 2, 1, 0.5, -0.4)
          },
          0.045 * sin(beat - 0.7)
        )
        group(
          0,
          -52,
          1,
          () => {
            const silver = grad(-15, 13, '#fffde4', '#b8cbda', '#42b6ad')
            oval(silver, 0, -1, 15, 15)
            oval('#ffd7b0', 0, 0, 11.3, 11.2)
            for (const side of [-1, 1]) {
              const ex = side * 5
              oval('#f3a987', side * 7, 5, 2.5, 1)
              group(ex, 2, 1, () => {
                oval('#193339', 0, 0, 1.8, 2.5)
                oval('#228b95', 0, 0.8, 1.3)
                oval('white', 0.5, -1, 0.6)
                curve(ink, 0.8, 'M-2 -1Q0 -3 2 -1')
              })
              group(
                side * 11,
                -6,
                1,
                () => {
                  oval(silver, 0, 6, 3.2, 11, 0.06 * side)
                },
                0.13 * sin(beat - 0.4)
              )
            }
            curve('#9c5436', 0.6, 'M-1.6 6Q0 7 1.6 6')
            path(
              silver,
              'M-13 -1Q-13 -19 0 -15Q13 -15 13 0Q5 -2 4 -10Q5 -4 -2 -1L-1 -7Q-4 -2 -13 -1'
            )
            curve('#f7f5e2', 0.8, 'M-10 -7Q-6 -13 -2 -12M-8 -4Q-2 -8 -1 -10')
            group(-11, -5, 1, () => {
              line(gold, 1, -1, 0, -3, 7, 0, 5)
              path('#237aa6', 'M0 -5L1 -1L5 0L2 1L1 5L-1 2L-5 3L-3 0L-4 -3L-1 -2Z')
              oval(gold, 0, 0, 1)
            })
          },
          sway * 0.045
        )
      })
    })
  }
  return { background, foreground, mallard, sika, walker }
}
function landscape(canvas, id, width) {
  const ratio = width / 1280
  canvas.width = width
  canvas.height = Math.round(540 * ratio)
  function layer(fn) {
    const layer = document.createElement('canvas')
    layer.width = canvas.width
    layer.height = canvas.height
    const ctx = layer.getContext('2d')
    ctx.scale(ratio, ratio)
    studio(ctx)[fn](id)
    return layer
  }
  const bg = layer('background'),
    fg = layer('foreground')
  const c = canvas.getContext('2d'),
    brush = studio(c)
  return (t, debug = false) => {
    c.drawImage(bg, 0, 0)
    c.save()
    c.scale(ratio, ratio)
    if (id === 0)
      Field.ducks(t)
        .sort((a, b) => a.y - b.y)
        .forEach(d => brush.mallard(d, debug))
    if (id === 1) brush.walker(Field.approach(t), debug)
    if (id === 2)
      Field.deer(t)
        .sort((a, b) => a.y - b.y)
        .forEach(d => brush.sika(d, debug))
    c.restore()
    c.drawImage(fg, 0, 0)
  }
}
