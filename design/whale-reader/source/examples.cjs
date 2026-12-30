// Six related reading samples fill Open Design's fixed brand material slots.
const { whale } = require('../assets/components.js')
module.exports = ({ write, tokens }) => {
  const style = `*{box-sizing:border-box}html{scrollbar-gutter:auto}body{margin:0;padding:clamp(15px,5vw,64px);min-height:100vh;display:grid;place-items:center}main{background:var(--page);color:var(--ink);max-width:680px;width:100%;padding:clamp(20px,6vw,64px);border-radius:16px}header{display:flex;align-items:center;gap:10px;color:var(--accent);font-weight:600;font-size:15px;margin-bottom:32px}.logo{width:29px}small,footer{color:var(--tool);font:14px var(--sans)}h1{font:600 clamp(24px,4.2vw,36px)/1.4 var(--sans);color:var(--title);margin:.3em 0 .65em;text-wrap:balance}p{font:clamp(16px,2.4vw,20px)/1.9 var(--font);margin:1em 0}article{padding:20px 0;border-top:var(--hairline)}article h2{font-weight:550;font-size:22px;margin:.3em 0}footer{border-top:var(--hairline);padding-top:20px;margin-top:36px}blockquote{font:clamp(26px,5vw,48px)/1.7 var(--serif);margin:15% 0;letter-spacing:.05em}strong{color:var(--accent)}.deck{max-width:920px;aspect-ratio:16/9}section{display:flex;justify-content:space-between;gap:20px;padding:14px 0;align-items:center;border-top:var(--hairline)}section b{font-weight:500;font-size:18px}label{display:block;margin:22px 0 8px}select,input{display:block;width:100%;background:var(--fill);font:inherit;color:var(--ink);border:var(--hairline);padding:10px;border-radius:9px;accent-color:var(--accent)}`
  const text = '海雾散去，远处的灯塔慢慢显出轮廓。'
  const items = [
    [
      'landing',
      '沿海漫读',
      'light',
      '<small>随笔集</small><h1>沿海漫读</h1><p>' +
        text +
        '</p><article><small>第一章</small><h2>夜航</h2>船驶进海雾以后</article><article><small>第二章</small><h2>清晨的防波堤</h2>回到岸边</article>'
    ],
    [
      'deck',
      '阅读方式',
      'light',
      '<small>阅读指南</small><h1>找一版舒服的排版</h1><section><b>连续阅读</b>20 px　单栏</section><section><b>双栏翻页</b>18 px　整屏翻页</section><section><b>专注阅读</b>按 F 隐藏工具栏</section>'
    ],
    [
      'poster',
      '夜航摘录',
      'dark',
      '<small>沿海漫读　/　夜航</small><blockquote>' +
        text +
        '</blockquote><footer>鲸鱼在游泳</footer>'
    ],
    [
      'email',
      '阅读摘录',
      'rice',
      '<small>我的摘录</small><h1>清晨的防波堤</h1><p>' +
        text +
        '</p><p>最后一盏路灯熄灭时，第一班渡船才靠岸。</p><footer>《沿海漫读》　第二章</footer>'
    ],
    [
      'newsletter',
      '阅读周笺',
      'green',
      '<small>阅读周笺　01</small><h1>从夜航读到清晨</h1><article><strong>本周选读</strong><h2>沿海漫读</h2><p>' +
        text +
        '</p></article><article><strong>阅读小记</strong><p>试一试暖纸和宋体，再回到刚才读过的段落。</p></article>'
    ],
    [
      'form',
      '阅读偏好',
      'light',
      '<h1>阅读偏好</h1><label for="paper">纸色</label><select id="paper"><option value="light">纯白</option><option value="rice">暖纸</option><option value="green">浅绿</option><option value="dark">夜间</option></select><label for="size">字号　<output>20</output> px</label><input id="size" type="range" min="17" max="28" value="20"><p style="font-size:var(--fs)">' +
        text +
        '</p><script>document.querySelector("select").onchange=e=>document.documentElement.dataset.theme=e.target.value;document.querySelector("input").oninput=e=>{document.querySelector("output").value=e.target.value;document.documentElement.style.setProperty("--fs",e.target.value+"px")}</script>'
    ]
  ]
  for (const [file, title, theme, body] of items)
    write(
      'system/artifacts/' + file + '.html',
      `<!doctype html><html lang="zh-CN" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>鲸鱼阅读 · ${title}</title><style>${tokens}${style}</style></head><body><main class="${file}"><header>${whale}鲸鱼阅读</header>${body}</main></body></html>`
    )
}
