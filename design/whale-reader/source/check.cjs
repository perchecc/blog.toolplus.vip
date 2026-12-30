const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const rows = require('./catalog.cjs')
const render = require('./render.cjs')
process.chdir(path.resolve(__dirname, '..'))
const read = (file) => fs.readFileSync(file, 'utf8')
const saved = JSON.parse(read('assets/units.json'))
const catalog = read('components.html')
const page = render(read('source/example.js'))
assert.deepEqual(saved, rows, '组件清单需要重新生成')
assert.equal(rows.length, new Set(rows.map((r) => r.id)).size)
for (const row of rows) {
  assert.ok(row.name && row.use && row.html && row.group && row.origin)
  assert.ok(catalog.includes('data-od-component="' + row.id + '"'))
  assert.ok(row.variants.every(([name, html]) => name && html))
}
for (const key of ['bar', 'flow', 'reader', 'drawer', 'rail', 'pages', 'cover']) {
  assert.equal(page.split('id="' + key + '"').length, 2, key)
}
assert.ok(!page.includes('selection-bar'))
assert.ok(!page.includes('/*payload*/'))
assert.ok(!page.includes('/*js*/'))
assert.ok(page.includes(read('tokens.css')))
assert.ok(page.includes(read('assets/components.js')))
const manifest = JSON.parse(read('manifest.json'))
for (const f of [
  ...Object.values(manifest.files),
  ...manifest.preview.pages.map((p) => p.path),
  manifest.usage
]) {
  assert.ok(fs.existsSync(f), f)
}
if (manifest.componentsManifest) {
  const derived = JSON.parse(read(manifest.componentsManifest))
  assert.deepEqual(derived.tokens.undeclaredReferenced, [])
}
console.log(rows.length + ' 个组件、完整阅读模板和 Open Design 清单检查通过')
const brand = JSON.parse(read('brand.json'))
const guide = read('DESIGN.md')
assert.ok(brand.colors.length > 0)
for (const swatch of brand.colors) {
  assert.ok(
    guide.includes([swatch.role, swatch.name, swatch.hex, swatch.usage].join(' | ')),
    swatch.name
  )
}
for (const file of [brand.logo.primary, ...brand.logo.alternates]) {
  assert.ok(read(file).includes('<svg'))
  assert.ok(!read(file).includes('var('))
}
assert.equal(read('system/index.html'), catalog)
for (const [file, theme] of [
  ['kit', 'light'],
  ['kit.dark', 'dark']
]) {
  const kit = read('system/' + file + '.html')
  assert.ok(kit.includes('data-theme="' + theme + '"'))
  assert.ok(kit.includes("theme('" + theme + "');filter()"))
  assert.ok(kit.includes('picker.onchange'))
  assert.equal((kit.match(/data-od-component=/g) || []).length, rows.length)
  for (const row of rows) assert.ok(kit.includes('data-inspect="' + row.id + '"'))
  for (const group of new Set(rows.map((row) => row.group)))
    assert.ok(kit.includes('<option value="' + group + '"'))
  const code = kit.match(/<script>([\s\S]+)<\/script>/)[1]
  new (require('node:vm').Script)(code)
}
for (const name of ['landing', 'deck', 'poster', 'email', 'newsletter', 'form']) {
  assert.ok(read('system/artifacts/' + name + '.html').includes('鲸鱼阅读'))
}
console.log('品牌资料、两个主题下的完整组件目录和六个素材预览检查通过')
