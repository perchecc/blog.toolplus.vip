# 鲸鱼阅读使用说明

在 Open Design 中打开「设计体系 → 你的体系 → 鲸鱼阅读」，向下滚动到「设计系统」。浅色和深色预览都支持搜索、按类别筛选和打开组件。窄窗口的分类入口在搜索框旁边。新建阅读器时优先使用本包的模板。组件库可通过名称、用途、英文标识检索，点击卡片底部打开变体与可复制的 HTML。工具图标和样式变量可分别复制。主题按钮会切换全库预览。

## 文件与复用

| 文件 | 作用 |
| --- | --- |
| tokens.css | 唯一的基础变量与主题定义，挂载在文档根节点 |
| assets/reader.css | 阅读器样式，含基础元素重置，推荐用于独立页面 |
| assets/components.js | 生成图标、题头、操作栏、目录行、字号等单元 |
| assets/reader.js | 接管模板中的翻页、章节定位、键盘、主题与专注 |
| assets/extension.css | 书架、字体与选文场景的可选样式 |
| assets/units.json | 每项的 id、中文名、组、来源、用途、HTML 与变体 |
| source/catalog.cjs | 维护组件目录，在这里新增单元并生成静态示例 |
| source/reader.html | 完整阅读页骨架，保留模板插槽和固定 ID |
| source/gallery.js 与 gallery.css | 组件库浏览器行为和样式，不进入阅读页 |

仅引用单个组件时，先加载 tokens.css 和 assets/reader.css。扩展项再加载 assets/extension.css。复制后由宿主页面绑定 data-go 行为。局部演示使用 wr- 前缀类名，完整阅读器依赖模板中唯一的 ID。若嵌入已有站点，请在独立文档、iframe 或明确隔离的样式范围内使用。

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="assets/reader.css">
<script src="assets/components.js"></script>
<div class="wr-flow" id="lead-host"></div>
<script>
  document.querySelector('#lead-host').innerHTML =
    WhaleReader.lead('沿着海岸读下去', ['2026','12','25'], 9, '鲸鱼在游泳')
</script>
```

## 更新与生成

在本目录使用 Node.js 22 或更新版本。无需安装第三方依赖。先修改源文件，再执行下列命令。已打开的 Open Design 项目文件是生成时的快照，更新后需替换项目内相应 HTML。

```sh
node source/build.cjs
node source/render.cjs source/example.js /tmp/whale-reader.html
```

第一条生成组件库、可检索单元、变量表与预览页。本机已安装 Open Design 时，会调用其组件提取器刷新 components.manifest.json。其他机器可用 OD_DAEMON 指定对应的 daemon/chunks 目录，未找到时可省略此派生缓存。第二条生成最小可用样页。将 source/example.js 换成可信的文章数据文件可重建完整阅读器。数据包含 originalHome 和 posts。前者为原封面的 HTML，后者为文章数组，每项需要 title、slug、date、minutes、tags 和 html，可选 author。构建前应清理不可信 HTML 并对数据中的小于号进行脚本安全转义。只使用可信的本地构建数据。

原型的 9 篇文章与封面已封装在交付的「鲸鱼阅读.html」。可从该页的内联脚本提取以 const originalHome= 开头的完整单行，保存为 content.js 后传给第二条命令。当前页面保留同一标签页内的阅读位置。划线、想法和提问只提供设计样例，不写入数据或访问模型。

## Open Design 详情页

详情页使用独立的设计体系编辑项目。阅读原型项目保留「鲸鱼阅读.html」和「组件库.html」两个页面。两处共用本目录中的组件定义，发布后各自保留快照。

- 通过 source/brand.cjs 从共享主题和组件库生成品牌资料、标志、浅深色预览及示例。DESIGN.md 的 Color Palette 表由该脚本生成，调整颜色请先修改 tokens.css。
- 在本目录运行 node source/build.cjs 和 node source/check.cjs，随后将变动文件同步至该设计体系关联的本机编辑项目。原型项目的组件库页面只在通用组件发生变动时需要更新。
- 详情页的内嵌预览使用 system/kit.html 和 system/kit.dark.html，独立预览使用 components.html。嵌入页的分类选择器与独立预览的侧栏共用同一批条目。
- 迁移到另一台设备时使用不含 metadata.json 的设计包，在目标个人工作区内重新关联编辑项目。不要沿用本机的工作区标识。
