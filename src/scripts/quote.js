const poems = [
  ['海上生明月，天涯共此时。', '张九龄《望月怀远》'],
  ['行到水穷处，坐看云起时。', '王维《终南别业》'],
  ['潮平两岸阔，风正一帆悬。', '王湾《次北固山下》'],
  ['星垂平野阔，月涌大江流。', '杜甫《旅夜书怀》'],
  ['长风破浪会有时，直挂云帆济沧海。', '李白《行路难·其一》'],
  ['明月松间照，清泉石上流。', '王维《山居秋暝》'],
  ['浮云游子意，落日故人情。', '李白《送友人》'],
  ['海内存知己，天涯若比邻。', '王勃《送杜少府之任蜀州》']
]

async function loadQuote() {
  const current = new AbortController()
  const output = document.querySelector('#sentence')
  const timer = setTimeout(() => current.abort(), 4500)
  const last = Math.floor(Math.random() * poems.length)
  const [line, source] = poems[last]
  output.textContent = line + source.slice(source.indexOf('《'))
  try {
    const response = await fetch(output.dataset.server, {
      signal: current.signal,
      referrerPolicy: 'no-referrer'
    })
    if (!response.ok) return
    const data = await response.json()
    if (data.hitokoto && data.from) output.textContent = data.hitokoto + '《' + data.from + '》'
  } catch {
  } finally {
    clearTimeout(timer)
  }
}

loadQuote()
