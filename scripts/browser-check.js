// Optional integration check. Uses the installed Chrome. No server or external assets.
const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
const { catalog } = require('./scenes')
const entry = pathToFileURL(path.resolve(__dirname, '../assets/index.html')).href
async function verify(browser) {
  const errors = []
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.on('pageerror', e => errors.push(String(e)))
  await page.goto(entry + '#ui')
  // A delayed hashchange must not erase an input already applied after the click.
  const retained = await page.evaluate(
    () =>
      new Promise(resolve => {
        window.addEventListener('hashchange', () => resolve(+param.value), { once: true })
        document.querySelectorAll('nav button')[3].click()
        param.value = 48
        param.dispatchEvent(new Event('input'))
      })
  )
  assert.equal(retained, 48)
  await page.goBack()
  await page.waitForFunction(() => current.id === 'ui')
  // Measure the actual emitted path. Each blade starts on its own bent stem.
  const gaps = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 480
    canvas.height = 270
    const ctx = canvas.getContext('2d')
    const gaps = []
    let base, anchor
    ctx.moveTo = (x, y) => {
      base = [x, y]
      CanvasRenderingContext2D.prototype.moveTo.call(ctx, x, y)
    }
    ctx.quadraticCurveTo = (cx, cy, x, y) => {
      anchor = [(base[0] + 2 * cx + x) / 4, (base[1] + 2 * cy + y) / 4]
      CanvasRenderingContext2D.prototype.quadraticCurveTo.call(ctx, cx, cy, x, y)
    }
    ctx.lineTo = (x, y) => {
      if (anchor) gaps.push(Math.hypot(anchor[0] - x, anchor[1] - y))
      anchor = null
      CanvasRenderingContext2D.prototype.lineTo.call(ctx, x, y)
    }
    paint(canvas, 'environment', pose('environment', 0.53, 100))
    return gaps
  })
  assert.equal(gaps.length, 32)
  assert.ok(Math.max(...gaps) < 1e-6)
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 })
    for (const s of catalog) {
      await page.getByRole('button', { name: s.domain }).click()
      await page.waitForFunction(id => current.id === id, s.id)
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth && raf === null
        ),
        true
      )
      assert.equal(await page.locator('#play').innerText(), '播放')
      const input = page.locator('#param')
      await input.press('Home')
      assert.equal(+(await input.inputValue()), s.min)
      await input.press('End')
      assert.equal(+(await input.inputValue()), s.max)
      const changed = await page.evaluate(() => {
        const values = [0, 1].map(i => canvases[i].toDataURL())
        param.value = param.min
        param.dispatchEvent(new Event('input'))
        return values[1] !== canvases[1].toDataURL()
      })
      // At some poses changing a parameter is intentionally invisible (e.g. before contact).
      if (!changed) {
        assert.ok(
          await page.evaluate(() => {
            ms = current.id === 'physics' ? 1.25 * 1000 : 1000
            redraw()
            const before = canvases[1].toDataURL()
            param.value = param.max
            param.dispatchEvent(new Event('input'))
            return before !== canvases[1].toDataURL()
          }),
          s.id
        )
      }
    }
  }
  await page.getByText('交互动画', { exact: true }).click()
  const point = await page.evaluate(() => {
    const r = canvases[1].getBoundingClientRect()
    return {
      x: r.left + ((pose('interaction', ms / 1000, +param.value).x + 28) * r.width) / 480,
      y: r.top + r.height / 2,
      k: r.width / 480
    }
  })
  await page.mouse.move(point.x, point.y)
  await page.mouse.down()
  await page.mouse.move(point.x + 60 * point.k, point.y)
  assert.ok(
    await page.evaluate(
      () => Math.abs(grip.offset - 28) < 1 && grip.canvas.hasPointerCapture(grip.id)
    )
  )
  await page.mouse.up()
  assert.equal(await page.evaluate(() => grip), null)
  const committedOffset = await page.locator('#param').inputValue()
  assert.ok(Math.abs(Number(committedOffset) - 28) < 1)
  const dropped = await page.evaluate(() => sample(true).x)
  assert.ok(Math.abs(dropped - await page.evaluate(() => pose('interaction', ms / 1000, +param.value).x) - 60) < 1)
  await page.mouse.move(point.x + 5 * point.k, point.y)
  await page.mouse.down()
  assert.equal(await page.evaluate(() => !!grip), true)
  await page.mouse.move(point.x + 95 * point.k, point.y)
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => sample(true).x), dropped)
  assert.equal(await page.locator('#param').inputValue(), committedOffset)
  await page.locator('#param').press('ArrowRight')
  assert.equal(await page.evaluate(() => sample(true).x), dropped - 1)
  await page.locator('#param').press('ArrowLeft')
  await page.locator('#right').click()
  assert.ok(Math.abs(await page.evaluate(() => sample(true).x) - dropped - 12) < 1)
  await page.locator('#pointer').press('Home')
  assert.equal(await page.evaluate(() => sample(true).x), 64)
  await page.locator('#reset').click()
  assert.equal(await page.evaluate(() => held), null)
  assert.equal(await page.evaluate(() => grip), null)
  await page.mouse.up()
  await page.locator('#play').press('Space')
  await page.waitForFunction(() => ms > 500)
  await page.locator('#play').press('Space')
  assert.ok(await page.evaluate(() => raf === null))
  await page.locator('#time').press('End')
  assert.equal(await page.locator('#play').innerText(), '重播')
  await page.locator('#play').click()
  await page.waitForFunction(() => ms < 4000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForFunction(() => raf === null)
  const perf = await page.evaluate(async () => {
    const intervals = [],
      cost = []
    for (const s of catalog) {
      select(s)
      param.value = param.max
      let prev
      for (let i = 0; i <= 30; i++) {
        const now = await new Promise(requestAnimationFrame)
        if (i) intervals.push(now - prev)
        prev = now
        ms = i * 40
        const start = performance.now()
        redraw()
        cost.push(performance.now() - start)
      }
    }
    const p95 = a => a.sort((x, y) => x - y)[Math.ceil(0.95 * a.length) - 1]
    return {
      samples: intervals.length,
      p95IntervalMs: p95(intervals),
      above33ms: intervals.filter(x => x > 33).length,
      p95SubmitMs: p95(cost)
    }
  })
  console.log(browser.version(), perf)
  await page.goto(new URL('lab.html', entry).href)
  const toggle = page.locator('#toggle')
  await toggle.press('Space')
  assert.equal(await toggle.getAttribute('aria-checked'), 'false')
  await toggle.press('Space')
  assert.equal(await toggle.getAttribute('aria-checked'), 'true')
  assert.deepEqual(errors, [])
  await page.close()
}
async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await verify(browser)
  } finally {
    await browser.close()
  }
}
run().catch(e => {
  console.error(e)
  process.exitCode = 1
})
