// Render the actual comparison canvases through their time input, then decode the MP4.
const { chromium } = require('playwright-core')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const { spawn, execFileSync } = require('node:child_process')
const { once } = require('node:events')
const { existsSync } = require('node:fs')
const assert = require('node:assert/strict')
const { catalog } = require('./scenes')
const fps = 24,
  frames = 4 * fps,
  width = 960,
  height = 334
const dest = resolve(process.argv[2] || 'studies.mp4')
const checks = [11, 19, 20, 31, 32, 33, 38, 70]
async function render(browser) {
  const page = await browser.newPage()
  await page.goto(pathToFileURL(resolve(__dirname, '../assets/index.html')).href)
  await page.evaluate(() => {
    window.sheet = document.createElement('canvas')
    sheet.width = 960
    sheet.height = 334
  })
  const encode = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-n',
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-an',
      '-c:v',
      'libx264',
      '-crf',
      '14',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      dest
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  )
  const done = once(encode, 'close')
  const refs = []
  try {
    for (const [i, spec] of catalog.entries()) {
      await page.getByRole('button', { name: spec.domain }).click()
      await page.waitForFunction(id => current.id === id, spec.id)
      for (let n = 0; n < frames; n++) {
        const sample = await page.evaluate(
          ({ n, fps, check }) => {
            // Same millisecond resolution as a user seeking in the preview.
            time.value = Math.round((n * 1000) / fps)
            time.dispatchEvent(new Event('input'))
            const c = sheet.getContext('2d')
            c.fillStyle = '#f6f6ee'
            c.fillRect(0, 0, 960, 334)
            c.fillStyle = '#10393e'
            c.font = 'bold 19px system-ui'
            c.fillText(current.domain + '   /   ' + current.title, 22, 39)
            c.font = 'bold 16px system-ui'
            c.fillStyle = '#9d4116'
            c.fillText('反例   ' + current.bad, 272, 39)
            c.fillStyle = '#006b59'
            c.fillText('修正   ' + current.good, 502, 39)
            c.fillText((n / fps).toFixed(2) + ' s', 872, 39)
            canvases.forEach((canvas, j) => c.drawImage(canvas, j * 480, 64, 480, 270))
            let rgb = ''
            if (check) {
              const bytes = c.getImageData(0, 64, 960, 270).data
              const out = new Uint8Array(960 * 270 * 3)
              for (let i = 0, j = 0; i < bytes.length; i++) if (i % 4 !== 3) out[j++] = bytes[i]
              for (let i = 0; i < out.length; i += 8192)
                rgb += String.fromCharCode(...out.subarray(i, i + 8192))
            }
            return [sheet.toDataURL().split(',')[1], btoa(rgb)]
          },
          { n, fps, check: checks.includes(n) }
        )
        if (sample[1]) refs.push(Buffer.from(sample[1], 'base64'))
        if (!encode.stdin.write(Buffer.from(sample[0], 'base64'))) await once(encode.stdin, 'drain')
      }
    }
  } finally {
    encode.stdin.end()
  }
  const [exit] = await done
  assert.equal(exit, 0)
  return refs
}
function verify(refs) {
  const [stream] = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', dest])
  ).streams
  assert.deepEqual(
    [stream.width, stream.height, stream.avg_frame_rate, +stream.nb_frames],
    [width, height, fps + '/1', frames * catalog.length]
  )
  const select = checks.map(n => 'eq(mod(n,' + frames + '),' + n + ')').join('+')
  const decoded = execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      dest,
      '-vf',
      "select='" + select + "',crop=960:270:0:64",
      '-fps_mode',
      'passthrough',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      'pipe:1'
    ],
    { maxBuffer: 64 * 1024 * 1024 }
  )
  assert.equal(decoded.length, refs.length * refs[0].length)
  let worst = 0
  refs.forEach((rgb, k) => {
    const err = [0, 0]
    for (let j = 0; j < rgb.length; j++)
      err[Number(j % (960 * 3) >= 480 * 3)] += Math.abs(decoded[k * rgb.length + j] - rgb[j])
    worst = Math.max(worst, (2 * Math.max(...err)) / rgb.length)
  })
  console.log({
    dest,
    frames: stream.nb_frames,
    seconds: stream.duration,
    compared: refs.length,
    worstHalfMAE: worst
  })
  assert.ok(worst < 5, 'Inspect time mapping, color conversion and codec output')
}
async function run() {
  assert.ok(!existsSync(dest), 'Choose a new output path')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    verify(await render(browser))
  } finally {
    await browser.close()
  }
}
run().catch(e => {
  console.error(e)
  process.exitCode = 1
})
