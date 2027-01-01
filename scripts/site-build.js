// Public site has an explicit allowlist. No skill metadata, guides or local files.
const fs = require('node:fs')
const path = require('node:path')
const source = path.resolve(__dirname, '..')
const dest = path.join(source, 'dist')
const output = (file, data) => {
  const out = path.join(dest, file)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, data)
}
const read = file => fs.readFileSync(path.join(source, file), 'utf8')
fs.rmSync(dest, { recursive: true, force: true })
for (const name of [
  'index.html',
  'lab.html',
  'home.js',
  'home.css',
  'style.css',
  'mark.svg',
  'model.js',
  'art.js',
  'player.js'
])
  output(
    name,
    read('site/' + name)
      .replaceAll('../assets/index.html', 'studies/index.html')
      .replaceAll('../scripts/', 'scripts/')
  )
for (const plate of ['water', 'meadow', 'path', 'hero', 'wildlife']) {
  const image = 'plates/' + plate + '.webp'
  output(image, fs.readFileSync(path.join(source, 'site', image)))
}
for (const name of ['motion.js', 'scenes.js']) output('scripts/' + name, read('scripts/' + name))
for (const name of ['paint.js', 'controls.js', 'index.html', 'lab.html']) {
  let data = read('assets/' + name)
  if (name === 'index.html')
    data = data.replace('<a id="guide">专项指南 ↗', '<a id="guide" hidden>返回技能指南 ↗')
  if (name === 'controls.js')
    data = data.replace(
      "'../references/' + spec.id + '.md'",
      `'/#skill-' + spec.id + '-' + encodeURIComponent(new URLSearchParams(location.search).get('task') || 'build')
  $('#guide').hidden = false`
    )
  if (name === 'lab.html')
    data = data.replace(
      '<main>',
      '<main><a style="color:inherit" href="/studies/index.html">← 返回基础实验</a>'
    )
  output('studies/' + name, data)
}
if (
  !read('dist/studies/index.html').includes('返回技能指南') ||
  read('dist/studies/controls.js').includes('references/')
)
  throw Error('Check public study navigation')
output(
  'vercel.json',
  JSON.stringify({
    framework: null,
    headers: [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer' }
        ]
      }
    ]
  })
)
