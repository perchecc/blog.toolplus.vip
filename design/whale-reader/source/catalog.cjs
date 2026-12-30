const ui = require('../assets/components.js')
const { icon: I, btn: B, item, lead, settings, options, panelHead } = ui
const rows = []
let group, origin
function section(g, o = '阅读页') {
  group = g
  origin = o
}
function add(id, name, use, html, wide = false, variants = []) {
  rows.push({ id, name, use, group, origin, html, wide, variants })
}
const title = '为什么端口通了，SSH 还是连不上？',
  date = ['2026', '12', '25']
const type = (s) => '<div class="wr-flow"><div class="wr-text">' + s + '</div></div>'
const asClass = (s) => s.replace(/id="(\w+)"/g, 'class="wr-$1"')
const tool = (k, text) => B(k, I(k, 19), text, 'unit')
const list = (a) => a.map((t, i) => item({ t, id: 'h' + i, on: i === 1, sub: i === 2 })).join('')
const book = '一、网络请求的路径'
const choices = (key, a, i = 1) =>
  options(
    key,
    a.map((s, i) => [i, s]),
    i
  )
const forms = settings()
const extract = (a, b) =>
  forms.slice(forms.indexOf(a), b ? forms.indexOf(b, forms.indexOf(a) + a.length) : undefined)
const field = '<div class="setting',
  frame = (s) => '<div class="tile">' + s + '</div>'
section('文章与排版')
add(
  'article-lead',
  '文章题头',
  '主题留给顶栏，标题聚焦文章要回答的问题。',
  type(lead(title, date, 9)),
  true,
  [['长标题', type(lead('走过四座城市以后，我如何重新理解长时间专注阅读这件事', date, 15))]]
)
add('byline', '作者与阅读时长', '日期去掉前导零，分隔点不参与朗读。', ui.byline(date, 9))
add(
  'heading',
  '章节标题',
  '标题跟随下段，避免独占一栏末行。',
  type('<h2>' + book + '</h2>'),
  false,
  [['小节', type('<h3>先读懂请求的方向</h3>')]]
)
add(
  'paragraph',
  '正文段落',
  '20 px 字号，1.94 倍行距。连续阅读的默认段落。',
  type('<p>出差时换了网络，网页能打开，SSH 却一直超时。看了一眼系统代理，发现已经关闭。</p>')
)
add(
  'quotation',
  '引用段落',
  '保留正文基线，以左侧细线区分引文。',
  type('<blockquote>读到一半停下来，下一次翻开时，目光还会回到那一行。</blockquote>')
)
add(
  'inline-link',
  '文内链接',
  '始终带下划线，颜色只作辅助提示。',
  type('参照<a href="#paragraph">正文排版示例</a>。')
)
add(
  'inline-code',
  '行内代码',
  '行内使用等宽字体，允许窄屏折行。',
  type('参数 <code>font-size</code> 控制字号。')
)
add(
  'code-block',
  '代码块',
  '保留缩进，滚动阅读时长行独立横滚。',
  type('<pre><code>article {\n  line-height: 1.94;\n}</code></pre>')
)
add(
  'list',
  '正文列表',
  '行距跟随正文，序号与文字分列。',
  type('<ol><li>找回刚才的段落</li><li>从小节继续阅读</li></ol>'),
  false,
  [['无序', type('<ul><li>日间阅读</li><li>夜间阅读</li></ul>')]]
)
add(
  'table',
  '表格容器',
  '表格在栏内滚动，避免把书页撑宽。',
  type(
    '<div class="tab"><table><thead><tr><th>版式</th><th>正文字号</th><th>行高</th></tr></thead><tbody><tr><td>连续</td><td>20 px</td><td>1.94</td></tr><tr><td>双栏</td><td>18 px</td><td>1.915</td></tr></tbody></table></div>'
  ),
  true
)
add('rule', '段落分隔线', '仅用于章节之间，文末自动隐藏。', type('前言<hr>正文'))
section('导航与工具')
add(
  'topbar',
  '阅读顶栏',
  '左侧回到原封面，右侧切换文章。',
  asClass(ui.header).replace('wr-context">', 'wr-context">macOS TUN 网络排障'),
  true
)
add('brand', '鲸鱼标识', '用于封面入口，保留鲸鱼蓝。', ui.brand)
add('library', '文库入口', '打开全部文章，支持标签与标题检索。', B('articles', ui.library))
add(
  'rail',
  '阅读工具栏',
  '桌面右侧竖排，窄屏由更多按钮展开。',
  '<nav class="wr-rail">' + ui.tools() + '</nav>',
  false,
  [
    ['翻页中', '<nav class="wr-rail">' + ui.tools({ spread: true, theme: 'dark' }) + '</nav>'],
    ['窄屏', '<nav class="wr-rail">' + ui.tools({ dual: false }) + '</nav>']
  ]
)
add(
  'tool',
  '圆形工具按钮',
  '48 px 触控区域，悬停和键盘聚焦时显示名称。',
  '<div class="wr-rail">' + B('toc', I('toc'), '目录') + '</div>',
  false,
  [
    [
      '展开',
      '<div class="wr-rail"><button aria-expanded="true" aria-label="目录">' +
        I('toc') +
        '</button></div>'
    ],
    [
      '不可用',
      '<div class="wr-rail"><button disabled aria-label="目录">' + I('toc') + '</button></div>'
    ]
  ]
)
add('mobile', '窄屏更多菜单', '空间不足时合并阅读工具。', B('phone', '•••', '阅读工具', 'wr-phone'))
add(
  'exit',
  '退出专注',
  '鼠标移向顶部时出现，也可按 Esc。',
  B('focus', ui.exit, '退出专注', 'wr-leave')
)
add(
  'flash',
  '轻提示',
  '短时反馈不挤压段落，也不抢焦点。',
  '<div class="wr-hint show" role="status">已恢复默认设置</div>'
)
section('书页与翻页')
add(
  'page-header',
  '页眉章节名',
  '显示双栏首行所在章节，长标题省略。',
  '<div class="running"><span class="wr-chapterName">' + book + '</span></div>'
)
add(
  'pager',
  '双栏翻页器',
  '按跨页计数，第一页禁用向前，末页进入下一篇。',
  '<footer class="wr-pages">' +
    B('prevPage', I('left', 14) + '上一页') +
    '<span class="wr-pageNo">3 / 8</span>' +
    B('nextPage', '下一页' + I('right', 14)) +
    '</footer>'
)
add('neighbors', '篇末导航', '只在连续阅读的末尾出现。', ui.neighbors(1, 9), true, [
  ['首篇', ui.neighbors(0, 9)],
  ['末篇', ui.neighbors(8, 9)]
])
add(
  'page-turn',
  '翻页按钮',
  '胶囊边框用于翻页，不作为主行动按钮。',
  '<div class="wr-pages">' + B('nextPage', '下一页' + I('right', 14)) + '</div>',
  false,
  [['首页', '<div class="wr-pages"><button disabled>' + I('left', 14) + '上一页</button></div>']]
)
add(
  'page-counter',
  '页码',
  '等宽数字减少跳动，每个双栏计为一页。',
  '<span class="wr-pageNo">12 / 36</span>'
)
section('目录与查找')
add(
  'outline',
  '目录抽屉',
  '标题、搜索与章节列表组合，当前章节以蓝色显示。',
  frame(
    panelHead('目录') +
      '<div class="wr-panelBody">' +
      asClass(ui.search(true)) +
      list(['文章开头', book, '系统代理与隧道', '二、验证结果']) +
      '</div>'
  )
)
add(
  'library-panel',
  '全部文章抽屉',
  '文章按发布日期排列，标题允许折行。',
  frame(
    panelHead('全部文章') +
      '<div class="wr-panelBody">' +
      asClass(ui.search(false)) +
      item({ t: title, extra: '2026.12.25', id: 0, on: true }, false) +
      item({ t: '一次长途旅行中的阅读习惯', extra: '2026.12.18', id: 1 }, false) +
      '</div>'
  )
)
add(
  'panel-head',
  '浮层标题栏',
  '关闭入口固定在右侧，设置面板可恢复默认。',
  panelHead('阅读设置', true)
)
add('search', '圆角搜索框', '输入即过滤，支持输入法与清空操作。', asClass(ui.search(true)))
add(
  'chapter-row',
  '目录条目',
  '当前、子层级与普通条目分别处理。',
  item({ t: book, id: 'h0' }),
  false,
  [
    ['当前', item({ t: book, id: 'h0', on: true })],
    ['子层级', item({ t: '系统代理与隧道', sub: true, id: 'h1' })]
  ]
)
add(
  'article-row',
  '带日期的篇目',
  '日期置于标题上方，行高随标题自动增长。',
  item({ t: title, id: 0, extra: '2026.12.25' }, false)
)
add(
  'no-result',
  '无匹配结果',
  '保留搜索词和输入焦点。',
  '<p class="nores" role="status">没有匹配的内容</p>'
)
add(
  'dismiss',
  '关闭按钮',
  '有明确的无障碍名称，关闭后焦点回到触发处。',
  B('close', I('close', 20), '关闭', 'close')
)
section('阅读设置')
add(
  'preferences',
  '排版面板',
  '在同一处试读纸色、字号、字体、行距和宽度。',
  frame(panelHead('阅读设置', true) + '<div class="wr-panelBody">' + forms + '</div>')
)
add('paper', '纸色选择', '勾选状态和文字共同标识当前主题。', extract(field, field))
add(
  'size',
  '字号步进器',
  '连续阅读 17 至 28 px，双栏自动减 2 px。',
  extract(field + ' fields', field)
)
add('face', '字体选择', '优先使用设备字体，缺字时回退。', extract(field + '"><label>字体', field))
add(
  'leading',
  '行距选择',
  '紧凑 1.65、标准 1.94、宽松 2.23。',
  extract(field + '"><label>行距', field)
)
add('measure', '版心选择', '仅在足够宽的视口显示。', extract(field + '"><label>阅读宽度'))
add('reset', '恢复默认', '恢复默认参数，保留当前阅读位置。', B('reset', '恢复默认', '', 'reset'))
section('书架与章节', '微信读书参考')
const cover = '<div class="jacket"><small>鲸鱼文集</small><b>沿海漫读</b>' + ui.whale + '</div>'
const progress =
  '<div class="reading-progress"><progress value="36" max="100"></progress><small>36%</small></div>'
add('jacket', '书籍封面', '仅用于书架与书籍资料，博客原封面保持原样。', cover)
add(
  'book-info',
  '书籍资料行',
  '封面、作者与进度组合。',
  '<div class="book-info">' +
    cover +
    '<div><b>沿海漫读</b><p>鲸鱼在游泳</p>' +
    progress +
    '</div></div>'
)
add('progress', '阅读进度', '配合文字百分比，避免仅靠颜色传达位置。', progress)
add(
  'continue',
  '续读入口',
  '回到上次停下的章节。',
  B('resume', I('book', 18) + '继续阅读', '', 'primary')
)
add(
  'shelf',
  '加入书架',
  '书架与收藏分开表达。',
  B('shelf', I('plus', 16) + '加入书架', '', 'outline'),
  false,
  [['已加入', B('shelf', I('check', 16) + '已在书架', '', 'outline')]]
)
add(
  'fold',
  '分卷标题',
  '展示卷名与展开状态。',
  '<details class="volume" open><summary>第一卷　沿岸</summary>' +
    list(['夜航', '清晨的防波堤']) +
    '</details>'
)
add(
  'permission',
  '受限章节',
  '保留章节名，锁与禁用语义共同提示。',
  '<button class="locked" disabled>第三章　海上来信' + I('lock', 16) + '</button>'
)
add(
  'mark-tab',
  '目录与书签切换',
  '切换时沿用同一个抽屉。',
  choices('tab', ['目录', '书签', '笔记'], 0)
)
add(
  'bookmark',
  '书签定位',
  '书签保留所在段落和阅读百分比。',
  '<div class="note-row">' +
    I('mark', 18) +
    '<div>第二章　清晨的防波堤<small>读至 36%　·　第 12 页</small></div></div>'
)
add(
  'match',
  '全文搜索命中',
  '突出匹配词并提供上下文。',
  '<div class="result"><small>第一卷　夜航</small>船驶进<mark>海雾</mark>以后，能见度越来越低。</div>'
)
add(
  'jump',
  '进度跳转',
  '在进度轴上预览目标位置。',
  '<label class="slider">进度<input type="range" min="0" max="100" value="36"><output>36%</output></label>'
)
section('字体与偏好', '微信读书参考')
add(
  'font-range',
  '字号滑杆',
  '拖动时同步显示数字，方向键微调。',
  '<label class="slider">字号<input type="range" min="14" max="32" value="20"><output>20</output></label>'
)
add(
  'font-provider',
  '字库分类',
  '以字型分类，展示本地可用字型。',
  choices('provider', ['全部', '黑体', '宋体', '楷体'], 0)
)
add(
  'font-sample',
  '字体样张',
  '中英文与数字用同一字号试读。',
  '<button class="font-sample" aria-pressed="true"><strong>海上 Moon 08</strong><small>宋体</small>' +
    I('check', 16) +
    '</button>'
)
add(
  'font-grid',
  '字体选择网格',
  '并排对比字体，用勾选确认当前选项。',
  '<div class="font-grid">' +
    ['系统默认', '宋体', '楷体', '等宽']
      .map(
        (s, i) =>
          '<button class="font-sample" aria-pressed="' +
          (i === 1) +
          '"><strong>沿海漫读</strong><small>' +
          s +
          '</small>' +
          I('check', 16) +
          '</button>'
      )
      .join('') +
    '</div>'
)
add(
  'switch',
  '阅读偏好开关',
  '用于段落想法等独立的二值偏好。',
  '<button class="preference" role="switch" aria-checked="false">显示段落想法<i></i></button>'
)
add(
  'layout-choice',
  '版式选择',
  '单栏和双栏互斥，窄屏只开放连续阅读。',
  options(
    'layout',
    [
      ['flow', I('scroll', 18) + '连续'],
      ['spread', I('book', 18) + '双栏']
    ],
    'flow'
  )
)
add(
  'shortcut',
  '快捷键提示',
  '只在帮助区展示键位。',
  '<div class="keyrow">进入专注<kbd>F</kbd>退出<kbd>Esc</kbd></div>'
)
section('选文与想法', '微信读书参考')
const passage = '海雾散去，远处的灯塔慢慢显出轮廓。'
const quote =
  '<blockquote class="excerpt">' + passage + '<small>沿海漫读　·　夜航</small></blockquote>'
const selectBar =
  '<div class="selection-bar">' +
  [
    ['copy', '复制'],
    ['underline', '划线'],
    ['pen', '想法'],
    ['search', '查询'],
    ['spark', '问一问']
  ]
    .map(([k, n]) => B(k, I(k, 18) + n))
    .join('') +
  '</div>'
add(
  'selection',
  '选文菜单',
  '选中文字后就近显示，保留复制、划线、想法、查询和提问入口。',
  selectBar,
  true
)
add(
  'highlight',
  '高亮标记',
  '浅色底纹为选文提供轻量强调。',
  type('海雾散去，<mark>远处的灯塔</mark>慢慢显出轮廓。')
)
add(
  'underline',
  '划线样式',
  '细线避开文字笔画，区分实线与波浪线。',
  type('<span class="underline">远处的灯塔</span>'),
  false,
  [['波浪线', type('<span class="underline wave">远处的灯塔</span>')]]
)
add(
  'pen-choices',
  '划线工具',
  '切换划线方式时保留选区。',
  choices('lineStyle', ['高亮', '直线', '波浪线'], 0)
)
add(
  'mark-colors',
  '标记色板',
  '保存颜色选择时同时显示勾号。',
  '<div class="inkset">' +
    ['麦黄', '竹青', '雾蓝', '浅绯']
      .map(
        (s, i) =>
          '<button aria-label="' + s + '" aria-pressed="' + !i + '">' + I('check', 14) + '</button>'
      )
      .join('') +
    '</div>'
)
add('excerpt', '摘录卡片', '引用正文与出处保持关联。', quote)
add(
  'thought',
  '想法编辑器',
  '输入框附带选文来源，示例不保存。',
  frame(
    '<div class="compose">' +
      quote +
      '<textarea maxlength="300" placeholder="写下此刻的想法…" aria-label="想法"></textarea><div class="actions"><small>0 / 300</small>' +
      B('save', '保存', '', 'primary') +
      '</div></div>'
  )
)
add(
  'visibility',
  '想法可见范围',
  '默认仅自己可见，公开前需单独确认。',
  B('privacy', I('lock', 15) + '仅自己可见' + I('down', 14), '', 'privacy')
)
add(
  'thought-count',
  '段落想法计数',
  '靠段末出现，可由读者主动关闭。',
  B('comment', I('chat', 15) + ' 12', '12 条想法', 'count')
)
add(
  'author',
  '作者摘要',
  '以文字头像呈现署名与时间。',
  '<div class="note-row"><span class="avatar">鲸</span><div>鲸鱼在游泳<small>今天 09:42</small></div></div>'
)
add(
  'note',
  '笔记条目',
  '按章节聚合选文、想法及回跳位置。',
  '<div class="note">' +
    quote +
    '<p>先记住这个画面，再回来读下一段。</p><small>第 12 页　·　仅自己可见</small></div>'
)
add(
  'notes-head',
  '笔记统计',
  '统计独立于阅读正文。',
  '<div class="summary">' +
    [
      ['划线', 18],
      ['想法', 6],
      ['书签', 2]
    ]
      .map(([k, n]) => '<div><b>' + n + '</b><small>' + k + '</small></div>')
      .join('') +
    '</div>'
)
add(
  'footnote',
  '脚注与释义',
  '就近展开补充说明，关闭后保留上下文。',
  '<details class="footnote"><summary>海雾 <sup>1</sup></summary><p>海面附近空气中的水汽凝结形成的雾。</p></details>'
)
add(
  'dictionary',
  '词语查询',
  '保留原文位置，浮层显示释义。',
  frame(
    '<div class="definition"><b>灯塔</b>　<small>dēng tǎ</small><p>为船舶指示方向、标示危险的塔形航标。</p></div>'
  )
)
add(
  'ask',
  '选文提问',
  '让问题和引用成对出现，示例不连接模型。',
  '<div class="compose">' +
    quote +
    '<label class="ask">' +
    I('spark', 18) +
    '<input aria-label="向选段提问" placeholder="围绕这段内容提问">' +
    tool('up', '提交问题') +
    '</label></div>'
)
add(
  'note-actions',
  '笔记操作栏',
  '复制、收藏、分享相互独立。',
  '<div class="actions">' +
    tool('copy', '复制摘录') +
    tool('star', '收藏') +
    tool('share', '分享') +
    '</div>'
)
add(
  'empty-notes',
  '空笔记',
  '空状态给出下一步操作，不在正文插入引导。',
  '<div class="empty">' +
    I('pen', 25) +
    '<b>还没有笔记</b><small>选中一段文字，写下你的第一条想法。</small></div>'
)
module.exports = rows
