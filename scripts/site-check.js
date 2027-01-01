const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const base = process.argv[2] || 'http://127.0.0.1:4357/'
async function check(browser) {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  p.on('pageerror', e => errors.push(String(e)))
  p.on('response', r => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const button = name => p.getByRole('button', { name, exact: true })
  const img = () => p.locator('#view').evaluate(c => c.toDataURL())
  const slider = p.locator('[type=range]').first()
  await p.goto(base)
  await p.waitForSelector('[data-id=ducks][aria-pressed=true]')
  for (const width of [320, 390, 768, 1366]) {
    await p.setViewportSize({ width, height: 890 })
    for (const id of ['walk', 'deer', 'ducks']) {
      await slider.press('End')
      assert.ok(await button('重播').isVisible())
      await p.locator('[data-id=' + id + ']').click()
      await p.waitForSelector('[data-id=' + id + '][aria-pressed=true]')
      assert.ok(await p.evaluate(() => innerWidth >= document.documentElement.scrollWidth))
      assert.ok(await button('播放').isVisible())
      await slider.press('Home')
      const first = await img()
      await button('下一帧').click()
      assert.equal(await slider.inputValue(), '1')
      assert.ok((await img()) !== first)
      await button('上一帧').click()
      assert.ok((await img()) === first)
      await button('辅助线').click()
      assert.ok((await img()) !== first)
      await button('辅助线').click()
      await slider.press('End')
      assert.equal(await slider.inputValue(), '288')
      await button('重播').click()
      await p.waitForFunction(
        () =>
          +document.querySelector('input').value > 0 && +document.querySelector('input').value < 100
      )
      await button('暂停').click()
      assert.ok(await button('播放').isVisible())
    }
  }
  await p.locator('select').selectOption('0.25')
  await button('从头回放').click()
  await p.waitForFunction(() => +document.querySelector('input').value > 0)
  await p
    .locator('nav a')
    .last()
    .click()
  await p.waitForSelector('#param')
  await p
    .locator('nav button')
    .last()
    .click()
  await p.waitForFunction(() => location.hash === '#fx')
  await p
    .locator('footer a')
    .last()
    .click()
  await p.getByRole('switch').click()
  await p
    .locator('a')
    .first()
    .click()
  await p
    .locator('footer a')
    .first()
    .click()
  await p.waitForSelector('[data-id=ducks][aria-pressed=true]')
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.goto(new URL('#deer', base).href)
  await p.waitForSelector('[data-id=deer][aria-pressed=true]')
  await p.waitForFunction(() => +document.querySelector('input').value > 0)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await button('播放').waitFor()
  assert.deepEqual(errors, [])
  const failure = await browser.newPage()
  await failure.route('**/plates/hero.webp', route => route.abort())
  await failure.goto(base)
  await failure
    .getByRole('status')
    .filter({ hasText: '画面加载失败' })
    .waitFor({ timeout: 6000 })
  assert.ok(await failure.locator('#loading').evaluate(el => !el.closest('[inert]')))
  for (const selector of ['#play', '[data-id=ducks]']) {
    assert.ok(
      await failure.locator(selector).evaluate(el => {
        el.focus()
        return document.activeElement !== el
      })
    )
  }
  assert.ok(
    await failure
      .locator('nav a')
      .last()
      .isVisible()
  )
  await failure.close()
  console.log(
    'Passed',
    base,
    browser.version(),
    '4 widths × 3 scenes, frame controls, overlay, playback, reduced motion, navigation'
  )
}
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  try {
    await check(b)
  } finally {
    await b.close()
  }
})().catch(e => {
  console.error(e)
  process.exitCode = 1
})
