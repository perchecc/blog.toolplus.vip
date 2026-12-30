// Open Design reads personal design-system previews from the linked editor project.
const fs = require('node:fs')
const { whale } = require('../assets/components.js')

module.exports = function buildDetails({ themes, gallery, groups, rows, live, icons, tokens }) {
  for (const dir of ['logos', 'system/artifacts']) fs.mkdirSync(dir, { recursive: true })
  const write = (name, data) =>
    fs.writeFileSync(name, typeof data === 'string' ? data : JSON.stringify(data, null, 2) + '\n')
  const light = themes.light
  const dark = { ...light, ...themes.dark }
  const color = (s) => (s.length === 4 ? '#' + [...s.slice(1)].map((c) => c + c).join('') : s)
  const logo = (t) =>
    whale
      .replace(
        'aria-hidden="true" class="logo"',
        'width="144" height="112" role="img" aria-label="鲸鱼阅读"'
      )
      .replaceAll('currentColor', t['--accent'])
      .replaceAll('var(--page)', t['--page'])
  write('logos/whale.svg', logo(light))
  write('logos/whale-night.svg', logo(dark))
  const seed = (t) => ({
    colorPrimary: t['--accent'],
    colorPrimaryBg: t['--tint'],
    colorLink: t['--accent'],
    colorInfo: t['--accent'],
    colorTextBase: t['--ink'],
    colorBgBase: color(t['--page']),
    fontFamily: t['--sans'],
    fontFamilyCode: t['--mono'],
    fontSize: parseFloat(t['--fs']),
    borderRadius: parseFloat(t['--radius-field'])
  })
  const palette = [
    ['accent', '鲸鱼蓝', '品牌、当前章节和键盘焦点。', 'accent'],
    ['page', '书页白', '连续阅读纸面与浮层。', 'background'],
    ['canvas', '雾灰', '纸面两侧的安静留白。', 'surface'],
    ['title', '墨黑', '文章标题和小节标题。', 'foreground'],
    ['ink', '正文灰', '长段落与表格文字。', 'foreground'],
    ['tool', '石板灰', '目录图标和辅助操作。', 'muted'],
    ['line', '分隔灰', '页眉和篇目之间的细线。', 'border'],
    ['mark', '选文蓝', '正文选区的底色。', 'accent-secondary']
  ]
  const face = (family, fallbacks, weights) => ({ family, fallbacks, weights })
  const brand = {
    name: '鲸鱼阅读',
    tagline: '专注阅读 · ' + rows.length + ' 个组件',
    description:
      '本页下方「设计系统」可直接搜索和试用组件。' +
      live +
      ' 个组件用于阅读页，另有 ' +
      (rows.length - live) +
      ' 个参考微信读书。点击组件名称查看用法和代码。',
    seed: seed(light),
    logo: {
      primary: 'logos/whale.svg',
      alternates: ['logos/whale-night.svg'],
      notes: '页眉标志宽 28 px，窄屏为 24 px。深色纸面使用浅蓝版本。'
    },
    colors: palette.map(([key, name, usage, role]) => ({
      role,
      name,
      usage,
      hex: color(light['--' + key])
    })),
    typography: {
      display: face('PingFang SC', ['Microsoft YaHei', 'Hiragino Sans GB', 'sans-serif'], [600]),
      body: face(
        'PingFang SC',
        ['Microsoft YaHei', 'Hiragino Sans GB', 'sans-serif'],
        [400, 500, 600]
      ),
      mono: face('SFMono-Regular', ['Menlo', 'Consolas', 'monospace'], [400])
    },
    layout: {
      radius: '9px',
      borderWeight: '1px',
      spacing: '正文行距 1.94，段后 1.08 em。',
      postureRules: [
        '连续阅读默认 20 px。1440 px 宽的屏幕上，正文约 691 px，每行约 33 个汉字。',
        '双栏默认 18 px。宽度低于 1050 px 或高度低于 560 px 时回到连续阅读。',
        '专注模式隐藏顶栏和工具栏。选文、笔记与复盘示例只放在组件库。'
      ]
    }
  }
  write('brand.json', brand)
  // Open Design prefers the palette parsed from DESIGN.md over brand.json.
  const guide = fs.readFileSync('DESIGN.md', 'utf8')
  const headings = ['## Color Palette', '## 设计依据']
  const start = guide.indexOf(headings[0])
  const end = guide.indexOf(headings[1])
  if (start < 0 || end <= start) throw Error('请保留配色和设计依据两节')
  const table = [
    '| Role | Name | Hex | Usage |',
    '| --- | --- | --- |',
    ...brand.colors.map((c) => '| ' + [c.role, c.name, c.hex, c.usage].join(' | ') + ' |')
  ].join('\n')
  write(
    'DESIGN.md',
    guide.slice(0, start) + headings[0] + '\n\n' + table + '\n\n' + guide.slice(end)
  )
  write('system/seed.json', brand.seed)
  write('system/theme.json', { token: brand.seed })
  for (const [mode, t] of [
    ['default', light],
    ['dark', dark]
  ]) {
    write('system/tokens.' + mode + '.json', {
      algorithm: mode,
      ...seed(t),
      colorPrimaryHover: t['--accent'],
      colorPrimaryActive: t['--accent'],
      colorTextSecondary: t['--tool'],
      colorBorder: t['--line'],
      colorBgLayout: t['--canvas'],
      lineHeight: +t['--leading'],
      ...t
    })
  }
  // The narrow Open Design frame gets the same catalog with a compact group picker.
  const picker =
    '<select aria-label="组件分类" id="kit-group">' +
    ['', ...groups, '设计变量', '图标']
      .map((g) => {
        const count =
          g === '设计变量'
            ? Object.keys(light).length
            : g === '图标'
              ? icons.length
              : rows.filter((x) => !g || x.group === g).length
        return '<option value="' + g + '">' + (g || '全部组件') + ' · ' + count + '</option>'
      })
      .join('') +
    '</select>'
  const extra = fs.readFileSync('source/embed.css', 'utf8')
  for (const [file, theme] of [
    ['kit', 'light'],
    ['kit.dark', 'dark']
  ]) {
    const result = gallery
      .replace('data-theme="light"', 'data-theme="' + theme + '"')
      .replace('</style>', () => extra + '</style>')
      .replace('<header class="toolbox">', '<header class="toolbox">' + picker)
      .replace("return theme('light')", "return theme('" + theme + "')")
      .replace(
        "theme('light');filter()",
        `theme('${theme}');filter()
const picker = document.getElementById('kit-group')
picker.onchange = () => {
  group = picker.value
  origin = ''
  $('#find').value = ''
  filter()
  window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-origin],[data-group-select]'))picker.value=group
})`
      )
    if (!result.includes('picker.onchange')) throw Error('缺少组件目录绑定')
    write('system/' + file + '.html', result)
  }
  write('system/index.html', gallery)
  require('./examples.cjs')({ write, tokens, rows })
}
