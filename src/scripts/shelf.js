const $ = (selector) => document.querySelector(selector)
const query = $('#query'),
  sort = $('#sort')
const tabs = document.querySelectorAll('.tabs button')
const views = { A: 'grid', B: 'volumes', C: 'articles' }
const labels = { A: '我的书架', B: '分集目录', C: '全部文章' }
const panels = Object.values(views).map((id) => document.getElementById(id))
const rows = [...$('#articles').children]
const books = $('#grid').childElementCount
const params = new URLSearchParams(location.search)
let view = Object.keys(views).find((key) => views[key] === params.get('view')) || 'A'
query.value = params.get('q') || ''
sort.value = params.get('sort') || 'new'
if (!sort.value) sort.value = 'new'
function update() {
  const word = query.value.trim().toLowerCase()
  const current = word ? 'C' : view
  document.body.dataset.mode = current
  document.body.classList.toggle('searching', !!word)
  const active = $('#' + views[current])
  panels.forEach((panel) => (panel.hidden = panel !== active))
  tabs.forEach((tab) => {
    const chosen = tab.dataset.view === view
    tab.classList.toggle('active', chosen)
    tab.setAttribute('aria-pressed', String(chosen))
  })
  $('nav [data-page=shelf]').setAttribute('aria-current', String(current !== 'C'))
  $('nav [data-page=articles]').setAttribute('aria-current', String(current === 'C'))
  let hits = 0
  rows.forEach((row) => {
    row.hidden = !row.dataset.search.includes(word)
    if (!row.hidden) hits++
  })
  $('#empty').hidden = !word || hits > 0
  $('#label').textContent = word ? '搜索结果' : labels[view]
  $('#count').textContent = (current === 'C' ? '' : books + ' 本 · ') + hits + ' 篇文章'
  const url = new URL(location.href)
  for (const [key, value] of Object.entries({
    q: query.value,
    view: view === 'A' ? '' : views[view],
    sort: sort.value === 'new' ? '' : sort.value
  })) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  if (url.href !== location.href) history.replaceState(null, '', url)
}
function reorder() {
  for (const panel of panels) {
    const items = [...panel.children]
    items.sort((a, b) => {
      if (sort.value === 'time') return b.dataset.minutes - a.dataset.minutes
      if (sort.value === 'old') return a.dataset.published - b.dataset.published
      return b.dataset.updated - a.dataset.updated
    })
    panel.append(...items)
  }
  update()
}
tabs.forEach((tab) =>
  tab.addEventListener('click', () => {
    view = tab.dataset.view
    update()
  })
)
query.form.addEventListener('submit', (e) => {
  e.preventDefault()
  update()
})
query.addEventListener('input', update)
$('#clear').addEventListener('click', () => {
  query.value = ''
  update()
  query.focus()
})
sort.addEventListener('change', reorder)
reorder()
