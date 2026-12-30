const fs = require('node:fs'),
  path = require('node:path')
process.chdir(path.resolve(__dirname, '..'))
const ui = require('../assets/components.js'),
  rows = require('./catalog.cjs')
const read = (f) => fs.readFileSync(f, 'utf8'),
  write = (f, d) => fs.writeFileSync(f, d),
  json = (f, d) => write(f, JSON.stringify(d, null, 2) + '\n')
const tokens = read('tokens.css'),
  css = tokens + read('assets/reader.css'),
  ext = read('assets/extension.css')
const groups = [...new Set(rows.map((x) => x.group))],
  live = rows.filter((x) => x.origin === '阅读页').length
const intro =
  rows.length +
  ' 个组件，' +
  live +
  ' 个用于阅读页，' +
  (rows.length - live) +
  ' 个参考微信读书。点击组件名称查看用法和代码。'
const index = Object.fromEntries(
  rows.map((x) => [x.id, { ...x, samples: [['默认', x.html], ...x.variants] }])
)
if (Object.keys(index).length !== rows.length) throw Error('组件 ID 重复')
const vars = (s) =>
  Object.fromEntries(
    [...s.replace(/\s+/g, ' ').matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map(([, k, v]) => [
      k,
      v.trim()
    ])
  )
const themes = {}
for (const [, selector, body] of tokens.matchAll(/:root([^{}]*)\{([^{}]+)\}/g)) {
  const name = selector.trim() ? selector.split('"')[1] || selector : 'light'
  themes[name] = { ...themes[name], ...vars(body) }
}
const defs = themes.light
json('design-tokens.json', themes)
json('assets/units.json', rows)
const icons = Object.keys(ui.strokes)
const chips = ['light', 'rice', 'green', 'dark']
  .map(
    (k, i) =>
      '<button data-paper="' +
      k +
      '" class="swatch ' +
      k +
      '" aria-label="' +
      ['纯白', '暖纸', '浅绿', '夜间'][i] +
      '">' +
      ui.icon('check', 14) +
      '</button>'
  )
  .join('')
const nav = (k, n) =>
  '<button data-group-select="' + k + '">' + (k || '全部组件') + '<span>' + n + '</span></button>'
const layout =
  '<!doctype html><html lang="zh-CN" data-theme="light"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>鲸鱼阅读 · 组件库</title><meta name="description" content="' +
  intro +
  '"><style>' +
  css.replace(/:is\(#[\w-]+,(\.wr-[\w-]+)\)/g, '$1') +
  ext +
  read('source/gallery.css') +
  '</style></head>'
const gallery =
  layout +
  '<body><aside class="sidebar"><div class="identity">' +
  ui.whale +
  '鲸鱼阅读</div><small>组件库</small>' +
  nav('', rows.length) +
  groups.map((g) => nav(g, rows.filter((x) => x.group === g).length)).join('') +
  '<div class="divider"></div><small>基础规范</small>' +
  nav('设计变量', Object.keys(defs).length) +
  nav('图标', icons.length) +
  '<footer>鲸鱼阅读　/　1.0</footer></aside>' +
  '<main><div><header class="toolbox"><label class="filter">' +
  ui.icon('search', 18) +
  '<input type="search" aria-label="组件搜索" id="find" placeholder="搜索名称或用途"><kbd>/</kbd></label><div class="chips">' +
  chips +
  '</div></header><div class="intro"><h1 id="headline">组件库</h1><p id="sub">' +
  intro +
  '</p></div>' +
  '<div class="filters">' +
  ['', '阅读页', '微信读书参考']
    .map((o) => '<button data-origin="' + o + '">' + (o || '全部') + '</button>')
    .join('') +
  '</div><div id="nothing" hidden>没有找到匹配项</div>' +
  groups
    .map(
      (g, i) =>
        '<section data-od-id="group-' +
        i +
        '"><div class="sectionTitle"><h2>' +
        g +
        '</h2><span>' +
        rows.filter((x) => x.group === g).length +
        '</span></div><div class="grid">' +
        rows
          .filter((x) => x.group === g)
          .map(
            (x) =>
              '<article data-od-component="' +
              x.id +
              '" id="' +
              x.id +
              '" class="card' +
              (x.wide ? ' full' : '') +
              '"><div class="example" data-example="' +
              x.id +
              '">' +
              x.html +
              '</div><button class="caption" data-inspect="' +
              x.id +
              '"><strong>' +
              x.name +
              '</strong><code>' +
              x.id +
              '</code>' +
              ui.icon('right', 15) +
              '</button></article>'
          )
          .join('') +
        '</div></section>'
    )
    .join('') +
  '<div id="assets" class="assetgrid" hidden>' +
  icons
    .map(
      (k) =>
        '<button data-group="图标" data-asset="' +
        k +
        '">' +
        ui.icon(k, 24) +
        '<code>' +
        k +
        '</code></button>'
    )
    .join('') +
  Object.entries(defs)
    .map(
      ([k, v]) =>
        '<button data-group="设计变量" data-asset="' +
        k +
        '">' +
        (/^(#|rgba|color-mix)/.test(v) ? '<i style="background:var(' + k + ')"></i>' : '') +
        k +
        '<code>' +
        ui.escapeHTML(v) +
        '</code></button>'
    )
    .join('') +
  '</div></div></main>' +
  '<dialog id="spec" aria-labelledby="name"><div class="specHead"><h2 id="name"></h2><button aria-label="关闭详情" id="dismiss">' +
  ui.icon('close') +
  '</button></div><p id="usage"></p><div class="sampleLinks"></div><div class="example" id="specBox"></div><div class="sideButtons"><span id="dependency"></span><button id="copy">复制代码</button></div><pre id="snippet"></pre></dialog><div hidden id="notice" role="status"></div>' +
  '<script>const index=' +
  JSON.stringify(index).replaceAll('<', '\\u003c') +
  ',intro=' +
  JSON.stringify(intro) +
  ';\n' +
  read('source/gallery.js') +
  '</script></body></html>'
write('components.html', gallery)
require('./brand.cjs')({themes, gallery, groups, rows, live, icons, tokens})
const pages = ['colors', 'typography', 'spacing'].map((role, i) => {
  const title = ['阅读纸色', '文章排版', '间距与尺寸'][i],
    file = 'preview/' + role + '.html'
  const content =
    i === 1
      ? rows
          .slice(0, 6)
          .map((x) => '<div class="example">' + x.html + '</div>')
          .join('')
      : i === 0
        ? ['light', 'rice', 'green', 'dark']
            .map(
              (k, j) =>
                '<div style="padding:24px;background:' +
                themes[k]['--canvas'] +
                '"><div style="padding:24px;background:' +
                themes[k]['--page'] +
                ';color:' +
                themes[k]['--ink'] +
                '">' +
                ['纯白', '暖纸', '浅绿', '夜间'][j] +
                '　' +
                themes[k]['--page'] +
                '<h2 style="margin:12px 0">沿着海岸读下去</h2>灯塔的光从远处照过来，海面安静了下来。</div></div>'
            )
            .join('')
        : [4, 8, 16, 24, 32, 48, 68]
            .map(
              (n) =>
                '<p style="padding:16px 4px">' +
                n +
                ' px</p><div style="background:var(--accent);height:' +
                n +
                'px;border-radius:3px"></div>'
            )
            .join('')
  write(
    file,
    layout +
      '<body style="padding:5%;max-width:960px;margin:auto"><h1 style="margin-bottom:32px">' +
      title +
      '</h1>' +
      content +
      '</body></html>'
  )
  return { path: file, role, title }
})
const manifest = {
  schemaVersion: 'od-design-system-project/v1',
  id: 'whale-reader',
  name: '鲸鱼阅读',
  category: 'Reading',
  description: intro,
  source: { type: 'local', origin: '鲸鱼的博客 · 阅读原型 V2' },
  files: {
    design: 'DESIGN.md',
    tokens: 'tokens.css',
    designTokens: 'design-tokens.json',
    components: 'components.html'
  },
  usage: 'USAGE.md',
  preview: { dir: 'preview', pages },
  importMode: 'normalized'
}
const daemon =
  process.env.OD_DAEMON ||
  '/Applications/Open Design.app/Contents/Resources/app/prebundled/daemon/chunks'
async function run() {
  let didExtract = false
  if (fs.existsSync(daemon)) {
    const chunk = fs
      .readdirSync(daemon)
      .find(
        (f) =>
          f.startsWith('chunk-') &&
          f.endsWith('.mjs') &&
          read(path.join(daemon, f)).includes('function extractComponentsManifest(')
      )
    if (chunk) {
      const { extractComponentsManifest } = await import(path.join(daemon, chunk))
      if (extractComponentsManifest) {
        json(
          'components.manifest.json',
          extractComponentsManifest({
            brandId: manifest.id,
            fixtureHtml: gallery,
            tokensCss: tokens
          })
        )
        manifest.componentsManifest = 'components.manifest.json'
        didExtract = true
      }
    }
  }
  json('manifest.json', manifest)
  console.log({
    groups: groups.length,
    components: rows.length,
    live,
    icons: icons.length,
    tokens: Object.keys(defs).length,
    didExtract
  })
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
