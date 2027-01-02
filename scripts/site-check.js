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
  // The guide is the front door. Check task switching without touching the OS clipboard.
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async text => {
          if (window.denyCopy) throw Error('permission denied')
          window.lastCopy = text
        }
      }
    })
  })
  const lab = new URL('lab.html', base).href
  await p.goto(base)
  await p
    .locator('#domains button')
    .first()
    .waitFor()
  assert.match(await p.title(), /技能/)
  assert.equal(await p.inputValue('#instant'), '1320')
  await p.locator('#elasticity').press('End')
  assert.equal(await p.innerText('#ratio'), '72.25%')
  assert.equal(await p.inputValue('#instant'), '1480')
  await p.click('#impact')
  assert.equal(await p.getAttribute('#ball', 'cy'), '291')
  await p.click('#peak')
  await p.click('a[href="#skill-physics-build"]')
  await p.waitForFunction(() => document.querySelector('#instruction').textContent.includes('72.25%'))
  await p.setViewportSize({ width: 375, height: 667 })
  await p.locator('#elasticity').press('ArrowLeft')
  await p.click('a[href="#skill-physics-build"]')
  assert.match(await p.innerText('#instruction'), /0\.84/)
  assert.ok(await p.locator('#instruction').evaluate(el => {
    const rect = el.getBoundingClientRect()
    return document.activeElement === el && rect.top >= 0 && rect.bottom <= innerHeight
  }))
  await p.locator('#elasticity').press('End')
  await p.click('#investigate')
  await p.waitForSelector('#param')
  await p.waitForFunction(() => document.querySelector('#time').value === '1480')
  assert.equal(await p.inputValue('#param'), '85')
  await p.goto(base)
  await p.waitForSelector('#domains button')
  assert.equal(await p.locator('#view').count(), 0)
  const domains = p.locator('#domains button')
  const tasks = p.locator('#tasks button')
  const keys = [
    'ui',
    'interaction',
    'graphics',
    'character',
    'mechanical',
    'environment',
    'physics',
    'fx'
  ]
  assert.equal(await domains.count(), keys.length)
  assert.deepEqual(await tasks.allTextContents(), ['讲解', '设计', '实现', '排障', '评审'])
  const snippets = new Set()
  for (const [i, key] of keys.entries()) {
    await domains.nth(i).click()
    assert.equal(await domains.nth(i).getAttribute('aria-pressed'), 'true')
    const example = new URL(await p.locator('#compare').getAttribute('href'))
    assert.equal(example.hash, '#' + key)
    assert.equal(example.pathname, '/studies/index.html')
    for (let j = 0; j < 5; j++) {
      await tasks.nth(j).click()
      const text = await p.locator('#instruction').innerText()
      assert.match(text, /^\$joyally-motion /)
      assert.doesNotMatch(text, /undefined|\[object Object\]/)
      snippets.add(text)
    }
  }
  assert.equal(snippets.size, 40)
  await button('角色动画').click()
  await button('排障').click()
  await p.reload()
  await p.getByText('角色的脚踩地后仍在向前滑', { exact: true }).waitFor()
  await button('复制指令').press('Enter')
  assert.equal(await p.evaluate(() => window.lastCopy), await p.locator('#instruction').innerText())
  await p.evaluate(() => {
    window.denyCopy = true
  })
  await button('复制指令').click()
  assert.equal(
    await p.evaluate(() => getSelection().toString()),
    await p.locator('#instruction').innerText()
  )
  for (const width of [320, 390, 768, 1366]) {
    await p.setViewportSize({ width, height: 890 })
    assert.ok(await p.evaluate(() => innerWidth >= document.documentElement.scrollWidth))
  }
  // Hold the study script until we have checked the pre-hydration navigation.
  let unblock
  const ready = new Promise(resolve => {
    unblock = resolve
  })
  await p.route(
    '**/studies/controls.js',
    async route => {
      await ready
      await route.continue()
    },
    { times: 1 }
  )
  await p.locator('#compare').click({ noWaitAfter: true })
  await p.waitForSelector('#param')
  assert.ok(p.url().endsWith('#character'))
  assert.equal(await p.locator('#guide').isVisible(), false)
  unblock()
  await p.waitForSelector('#guide[href]')
  await p.locator('#guide').click()
  await p.waitForSelector('[data-key=character][aria-pressed=true]')
  assert.equal(await button('排障').getAttribute('aria-pressed'), 'true')
  await p.locator('#examples').scrollIntoViewIfNeeded()
  await p.waitForFunction(() =>
    Array.from(document.querySelectorAll('.scenes canvas')).every(c => c.width === 720)
  )
  await p
    .locator('.scenes a')
    .last()
    .click()
  await p.waitForSelector('[data-id=deer][aria-pressed=true]')
  await p.locator('.brand').click()
  await p
    .locator('nav a')
    .last()
    .click()
  assert.equal(p.url(), lab)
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
  await p.waitForSelector('[data-key=character][aria-pressed=true]')
  for (const key of ['ducks', 'walk', 'deer']) {
    await p.goto(new URL('#' + key, base).href)
    await p.waitForSelector('[data-id=' + key + '][aria-pressed=true]')
    assert.equal(p.url(), lab + '#' + key)
  }
  await p.goto(lab)
  await p.waitForSelector('[data-id=ducks][aria-pressed=true]')
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.goto(new URL('#deer', lab).href)
  await p.waitForSelector('[data-id=deer][aria-pressed=true]')
  await p.waitForFunction(() => +document.querySelector('input').value > 0)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await button('播放').waitFor()
  assert.deepEqual(errors, [])
  const failure = await browser.newPage()
  await failure.route('**/plates/hero.webp', route => route.abort())
  await failure.goto(lab)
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
    '40 skill examples, clipboard + fallback, deep links, 4 widths × 3 scenes, frame controls, overlay, playback, reduced motion, navigation'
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
