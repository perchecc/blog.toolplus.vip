// Both the standalone Open Design demo and Astro use this controller.
// Astro renders the article itself. Only navigation metadata crosses the page boundary.
function startReader(posts, originalHome) {
  const $ = (s) => document.querySelector(s),
    $$ = (s) => [...document.querySelectorAll(s)],
    html = document.documentElement
  const main = $('#reader'),
    flow = $('#flow'),
    clip = $('#clip'),
    cover = $('#cover'),
    drawer = $('#drawer'),
    rail = $('#rail'),
    q = new URL(location.href).searchParams
  const {
    escapeHTML,
    icon,
    parts,
    library,
    exit,
    tools,
    lead,
    neighbors,
    panelHead,
    search,
    item,
    settings
  } = window.WhaleReader
  const canBook = () => innerWidth >= 1050 && innerHeight >= 560,
    book = () => html.dataset.mode === 'book',
    quiet = () => html.classList.contains('quiet')
  let tabNav = false,
    pin = null,
    current = 0,
    page = 0,
    total = 1,
    stride = 0,
    requested = q.get('mode') === 'book',
    theme = 'light',
    lastTheme = 'light',
    fontSize = 20,
    face = 'sans',
    leading = 1.94,
    width = 'normal',
    openPanel = '',
    toastId,
    focusTimer,
    resizeTimer,
    priorFocus,
    landmark = null,
    lastWheel = 0,
    tagDelay = 0
  const site = main.hasAttribute('data-entries')
  const reading = () => site || cover.hidden
  const headings = () => $$('#text :is(h2,h3,h4,h5,h6)')
  const headingText = (el) =>
    el.textContent.slice(0, el.querySelector('a.anchor') ? -1 : undefined).trim()
  const memory = new Map()
  const prefKey = 'whale:appearance'
  const positionKey = 'whale:position:' + location.pathname
  function savePreferences() {
    if (!site) return
    try {
      sessionStorage.setItem(
        prefKey,
        JSON.stringify({ theme, lastTheme, fontSize, face, leading, width, requested })
      )
    } catch {}
  }
  function loadSite() {
    current = Number(main.dataset.current)
    let mark = null
    try {
      const saved = JSON.parse(sessionStorage.getItem(prefKey))
      if (saved) ({ theme, lastTheme, fontSize, face, leading, width, requested } = {
        theme, lastTheme, fontSize, face, leading, width, requested, ...saved
      })
      if (q.has('mode')) requested = q.get('mode') === 'book'
      mark = JSON.parse(sessionStorage.getItem(positionKey))
      if (!Number.isInteger(mark?.id) || !$('#text').children[mark.id]) mark = null
    } catch {}
    const duplicate = $('#text > h1:first-child')
    if (duplicate && headingText(duplicate) === posts[current].title) duplicate.remove()
    $$('#text table').forEach((table) => {
      // Reuse Astro Pure's rehype wrapper, so a tall table only scrolls once.
      const wrapper = table.parentElement
      if (wrapper.matches('div.overflow-x-auto') && wrapper.childElementCount === 1) {
        wrapper.className = 'tab'
      } else {
        const wrap = document.createElement('div')
        wrap.className = 'tab'
        table.before(wrap)
        wrap.append(table)
      }
    })
    $$('#text > *').forEach((el, i) => {
      el.dataset.block = i
    })
    draw(mark)
    const followFragment = () => {
      if (!location.hash) return
      let id
      try {
        id = decodeURIComponent(location.hash.slice(1))
      } catch {
        return
      }
      const el = document.getElementById(id)
      if (el && $('#text').contains(el)) locate(el)
    }
    followFragment()
    window.addEventListener('hashchange', followFragment)
    window.addEventListener('pagehide', () => {
      try {
        sessionStorage.setItem(positionKey, JSON.stringify(anchor()))
      } catch {}
      closePanel()
    })
    const refresh = () => {
      if (book()) draw(landmark)
    }
    document.fonts.ready.then(refresh)
    $$('#text img').forEach((img) => {
      img.loading = 'eager'
      if (!img.complete) {
        img.addEventListener('load', refresh, { once: true })
        img.addEventListener('error', refresh, { once: true })
      }
    })
  }

  function message(s) {
    clearTimeout(toastId)
    $('#hint').textContent = s
    $('#hint').classList.add('show')
    toastId = setTimeout(() => $('#hint').classList.remove('show'), 1700)
  }
  function updateURL() {
    if (site) {
      savePreferences()
      if (q.has('mode')) {
        const url = new URL(location.href)
        url.searchParams.set('mode', book() ? 'book' : 'scroll')
        history.replaceState(history.state, '', url)
      }
      return
    }
    const url = new URL(location.href)
    url.searchParams.set('post', current)
    url.searchParams.set('mode', book() ? 'book' : 'scroll')
    if (cover.hidden) url.searchParams.delete('view')
    else url.searchParams.set('view', 'home')
    try {
      history.replaceState({}, '', url)
    } catch {}
  }
  function nav() {
    $('#library').innerHTML = library
    $('#leave').innerHTML = exit
    const focusedTool = rail.contains(document.activeElement) && document.activeElement.dataset.go
    rail.innerHTML = tools({ dual: canBook(), spread: book(), theme })
    if (focusedTool && tabNav)
      rail.querySelector('[data-go="' + focusedTool + '"]')?.focus({ preventScroll: true })
    if (openPanel)
      rail.querySelector('[data-go="' + openPanel + '"]')?.setAttribute('aria-expanded', 'true')
  }
  function article(i, reset = false) {
    if (site) {
      if (current === i) closePanel()
      else if (posts[i]) location.assign(posts[i].url)
      return
    }
    phoneRail(false)
    closePanel()
    if (posts[current] && $('#text') && cover.hidden) memory.set(current, anchor())
    current = Math.max(0, Math.min(posts.length - 1, i))
    page = 0
    main.hidden = false
    cover.hidden = true
    const p = posts[current],
      [subject, head] = parts(p),
      d = p.date.split('-')
    document.title = p.title + ' · 鲸鱼的博客'
    $('#context').textContent = subject
    flow.innerHTML =
      lead(head, d, p.minutes, p.author) +
      '<div id="text">' +
      p.html.trim() +
      '</div>' +
      neighbors(i, posts.length)
    if ($('#text h1')?.textContent === p.title) $('#text h1').remove()
    $$('#text :is(h2,h3,h4,h5,h6)').forEach((e, i) => {
      e.id = 'h' + i
    })
    $$('#text > *').forEach((e, i) => {
      e.dataset.block = i
    })
    if (!reset && memory.has(i)) draw(memory.get(i))
    else draw(null)
  }
  function visible(rect, bounds) {
    return (
      rect.bottom > bounds.top + 3 &&
      rect.top < bounds.bottom - 3 &&
      rect.right > bounds.left + 1 &&
      rect.left < bounds.right - 1
    )
  }
  function area() {
    return book()
      ? clip.getBoundingClientRect()
      : {
          top: quiet() ? 0 : $('#bar').offsetHeight,
          bottom: innerHeight,
          left: 0,
          right: innerWidth
        }
  }
  function anchor() {
    if (book() && pin) return pin
    if (!$('#text') || (book() ? page === 0 : scrollY < 16)) return null
    const bounds = area()
    for (const el of $$('#text>*')) {
      const r = Array.from(el.getClientRects()).find((a) => visible(a, bounds))
      if (!r) continue
      const id = Number(el.dataset.block)
      if (el.matches('.tab,pre,.astro-code'))
        return { id, dy: Math.max(-el.offsetHeight + 30, r.top - bounds.top) }
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let run = 0
      while (tw.nextNode()) {
        const t = tw.currentNode,
          range = document.createRange()
        range.selectNodeContents(t)
        const rr = Array.from(range.getClientRects()).find((a) => visible(a, bounds))
        if (rr && t.data.trim()) {
          let lo = 0,
            hi = t.length
          while (lo < hi) {
            const mid = (lo + hi) >> 1
            range.setEnd(t, mid + 1)
            if (Array.from(range.getClientRects()).some((a) => visible(a, bounds))) hi = mid
            else lo = mid + 1
          }
          return { id, n: run + Math.min(lo, t.length - 1), dy: Math.max(0, rr.top - bounds.top) }
        }
        run += t.length
      }
      return { id, dy: Math.max(0, r.top - bounds.top) }
    }
    return { id: Math.max(0, $$('#text>*').length - 1) }
  }
  function rectFor(el, n) {
    if (!el) return
    if (n == null) return el.getClientRects()[0]
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    while (tw.nextNode()) {
      const t = tw.currentNode
      if (n < t.length) {
        let r = document.createRange()
        r.setStart(t, n)
        r.setEnd(t, n + 1)
        return r.getClientRects()[0] || el.getClientRects()[0]
      }
      n -= t.length
    }
    return el.getClientRects()[0]
  }
  function draw(a) {
    const spread = requested && canBook()
    html.dataset.mode = spread ? 'book' : 'scroll'
    html.dataset.width = width
    html.dataset.face = face
    html.dataset.theme = theme
    html.style.setProperty('--fs', fontSize + 'px')
    html.style.setProperty('--leading', leading)
    flow.style.transform = 'none'
    nav()
    updateURL()
    if (spread) {
      scrollTo(0, 0)
      stride = flow.getBoundingClientRect().width + parseFloat(getComputedStyle(flow).columnGap)
      const box = clip.getBoundingClientRect()
      const tail = [...$('#text').getClientRects()].at(-1) || box
      total = Math.max(1, Math.floor((tail.left - box.left + 3) / stride) + 1)
      page = 0
      const r = a && rectFor($('#text').children[a.id], a.n)
      go(r ? Math.floor((r.left - box.left + 2) / stride) : 0, a)
    } else {
      page = 0
      if (a) {
        const e = $('#text').children[a.id]
        const rect = e && rectFor(e, a.n)
        if (rect) scrollBy(0, rect.top - area().top - Math.min(80, a.dy || 0))
        else scrollTo(0, 0)
      } else scrollTo(0, 0)
    }
    landmark = anchor()
  }
  function currentHeading() {
    let active = -1
    let panel = area()
    for (const [i, n] of headings().entries()) {
      const rect = n.getBoundingClientRect()
      if (
        book()
          ? (rect.left < panel.left + 5 && rect.top <= panel.top + 40) || rect.left < panel.left - 1
          : rect.top <= panel.top + 72
      )
        active = i
    }
    return active
  }
  function go(idx, exact = null) {
    pin = exact
    const to = Math.min(total - 1, Math.max(0, idx))
    page = to
    flow.style.transform = 'translateX(' + -page * stride + 'px)'
    $('#pageNo').textContent = page + 1 + ' / ' + total
    const prev = $('[data-go=prevPage]'),
      next = $('[data-go=nextPage]')
    prev.innerHTML = icon('left', 14) + '上一页'
    prev.disabled = page === 0
    next.innerHTML =
      page < total - 1
        ? '下一页' + icon('right', 14)
        : current === posts.length - 1
          ? '全部文章'
          : '下一篇' + icon('right', 14)
    const h = headings()[currentHeading()]
    $('#chapterName').textContent = h ? headingText(h) : parts(posts[current])[0]
    landmark = anchor()
  }
  function scrollByScreen(dir) {
    if (book()) {
      go(page + dir)
      return
    }
    scrollBy({
      top: (innerHeight - area().top - 42) * dir,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
  }
  function locate(id) {
    const e = id === 'first' ? null : id instanceof Element ? id : headings()[Number(id)]
    if (site && !(id instanceof Element)) {
      const url = new URL(location.href)
      url.hash = e?.id || ''
      history.replaceState(history.state, '', url)
    }
    closePanel()
    if (book()) {
      const rect = e?.getClientRects()[0]
      go(
        !e ? 0 : page + Math.floor((rect.left - area().left + 3) / stride),
        e ? { id: +e.closest('[data-block]').dataset.block, dy: 28 } : null
      )
    } else if (e) e.scrollIntoView({ block: 'start' })
    else scrollTo(0, 0)
  }
  function openHome() {
    if (!cover.hidden) return
    if (quiet()) focusMode()
    memory.set(current, anchor())
    closePanel()
    main.hidden = true
    cover.hidden = false
    html.classList.remove('quiet')
    scrollTo(0, 0)
    updateURL()
    if (!cover.srcdoc) {
      cover.onload = () => {
        const d = cover.contentDocument,
          w = cover.contentWindow,
          header = d.querySelector('header-component')
        let y = 0
        w.addEventListener('scroll', () => {
          header.classList.toggle('not-top', w.scrollY > 20)
          header.dataset.show = String(w.scrollY < 350 || w.scrollY < y)
          y = w.scrollY
        })
        d.addEventListener('click', (e) => {
          const it = e.target.closest('a,#toggleDarkMode,#toggleMenu')
          if (!it) return
          e.preventDefault()
          if (it.id === 'toggleMenu') {
            header.classList.toggle('expanded')
            return
          }
          if (it.id === 'toggleDarkMode') {
            it.dataset.theme = d.documentElement.classList.toggle('dark') ? 'dark' : 'light'
            return
          }
          const url = it.getAttribute('href'),
            index = posts.findIndex((p) => p.slug === url)
          if (index >= 0) article(index)
          else if (['/blog', '/search'].includes(url)) {
            article(current)
            showPanel('articles')
            if (url === '/search') $('#filter').focus()
          } else if (url === '/') w.scrollTo(0, 0)
          else message('封面预览中，点「文章」进入阅读器')
        })
        d.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') article(current)
        })
      }
      cover.srcdoc = originalHome
    } else cover.contentWindow.scrollTo(0, 0)
  }
  function closePanel() {
    if (!openPanel) return
    openPanel = ''
    drawer.hidden = true
    $('#shade').hidden = true
    drawer.innerHTML = ''
    main.inert = false
    html.classList.remove('panel-open')
    rail.querySelector('[aria-expanded=true]')?.removeAttribute('aria-expanded')
    if (tabNav && priorFocus) {
      const trigger = priorFocus.isConnected
        ? priorFocus
        : rail.querySelector('[data-go="' + priorFocus.dataset.go + '"]')
      trigger?.focus({ preventScroll: true })
    }
  }
  function showPanel(kind) {
    phoneRail(false)
    if (openPanel === kind) {
      closePanel()
      return
    }
    priorFocus = document.activeElement
    openPanel = kind
    const type = kind === 'type',
      toc = kind === 'toc',
      name = type ? '阅读设置' : toc ? '目录' : '全部文章'
    drawer.className = kind
    drawer.hidden = false
    $('#shade').hidden = false
    drawer.setAttribute('aria-label', name)
    drawer.innerHTML = panelHead(name, type) + '<div id="panelBody"></div>'
    html.classList.add('panel-open')
    main.inert = true
    rail.querySelector('[data-go="' + kind + '"]')?.setAttribute('aria-expanded', 'true')
    const pb = $('#panelBody')
    if (type) typeSettings()
    else {
      const h = currentHeading(),
        p = posts[current]
      pb.innerHTML =
        search(toc) +
        (toc ? '<div class="subject">' + escapeHTML(p.title) + '</div>' : '') +
        '<section id="matches"></section>'
      const items = toc
        ? [
            { t: '文章开头', id: 'first', on: h < 0 },
            ...headings().map((el, i) => ({
              t: headingText(el),
              id: i,
              on: h === i,
              sub: el.tagName !== 'H2' && !!$('#text h2')
            }))
          ]
        : posts.map((p, i) => ({
            t: p.title,
            id: i,
            on: current === i,
            extra: p.date.replaceAll('-', '.'),
            tags: p.tags.join(' ')
          }))
      const filter = () => {
        const term = $('#filter').value.trim().toLowerCase()
        $('#matches').innerHTML =
          items
            .filter((x) => (x.t + ' ' + (x.tags || '')).toLowerCase().includes(term))
            .map((x) => {
              if (site && !toc) {
                const entry = posts[x.id]
                return (
                  '<a class="item' +
                  (x.on ? ' on' : '') +
                  '" href="' +
                  escapeHTML(entry.url) +
                  '"' +
                  (x.on ? ' aria-current="page"' : '') +
                  '><time>' +
                  x.extra +
                  '</time><span>' +
                  escapeHTML(x.t) +
                  '</span></a>'
                )
              }
              return item(x, toc)
            })
            .join('') || '<p class="nores">没有匹配的内容</p>'
      }
      $('#filter').oninput = filter
      filter()
      const chosen = $('#matches .on')
      if (chosen && chosen.offsetTop > innerHeight - 100)
        pb.scrollTop = chosen.offsetTop - pb.clientHeight / 2
    }
    $('.close').focus({ preventScroll: true })
  }
  function typeSettings() {
    $('#panelBody').innerHTML = settings({
      theme,
      fontSize,
      spread: book(),
      face,
      leading,
      width,
      wide: innerWidth >= 970
    })
    $('[data-go=smaller]').disabled = fontSize <= 17
    $('[data-go=bigger]').disabled = fontSize >= 28
  }
  function setType(key, arg) {
    const a = anchor(),
      old = document.activeElement?.dataset?.go
    if (key === 'face') face = arg
    if (key === 'width') width = arg
    if (key === 'bigger') fontSize = Math.min(28, fontSize + 1)
    if (key === 'smaller') fontSize = Math.max(17, fontSize - 1)
    if (key === 'line') leading = Number(arg)
    if (key === 'paper') {
      theme = arg
      if (theme !== 'dark') lastTheme = theme
    }
    if (key === 'night') theme = theme === 'dark' ? lastTheme : 'dark'
    if (key === 'reset') {
      theme = lastTheme = 'light'
      face = 'sans'
      width = 'normal'
      fontSize = 20
      leading = 1.94
    }
    if (key === 'paper' || key === 'night') {
      html.dataset.theme = theme
      nav()
      savePreferences()
    } else draw(a)
    if (openPanel === 'type') {
      typeSettings()
      drawer.querySelector('[data-go="' + old + '"]')?.focus({ preventScroll: true })
    }
  }
  function showExit() {
    if (!quiet()) return
    clearTimeout(focusTimer)
    html.classList.add('reveal')
    focusTimer = setTimeout(() => html.classList.remove('reveal'), 1800)
  }
  function phoneRail(on) {
    html.classList.toggle('phoneopen', on)
    $('#phone').setAttribute('aria-expanded', String(on))
  }
  function focusMode() {
    phoneRail(false)
    closePanel()
    html.classList.toggle('quiet')
    $('#leave').tabIndex = quiet() ? 0 : -1
    rail.inert = quiet()
    $('#bar').inert = quiet()
    if (quiet()) {
      showExit()
    } else {
      html.classList.remove('reveal')
      $('#leave').blur()
    }
  }
  function turn(last) {
    if (book() && last && page === total - 1) {
      if (current === posts.length - 1) showPanel('articles')
      else article(current + 1)
      return
    }
    scrollByScreen(last ? 1 : -1)
  }
  document.addEventListener('click', (ev) => {
    if (
      ev.target.closest('#matches a[aria-current=page]') &&
      !ev.metaKey &&
      !ev.ctrlKey &&
      !ev.shiftKey
    ) {
      ev.preventDefault()
      closePanel()
      return
    }
    if (ev.target === $('#shade')) {
      closePanel()
      return
    }
    const b = ev.target.closest('[data-go]')
    if (!b) {
      phoneRail(false)
      if (!openPanel && quiet() && window.getSelection().isCollapsed) showExit()
      return
    }
    if (b.matches('a[href]')) {
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return
      ev.preventDefault()
    }
    const [k, v] = b.dataset.go.split(':')
    switch (k) {
      case 'phone':
        phoneRail(!html.classList.contains('phoneopen'))
        return
      case 'home':
        openHome()
        return
      case 'toc':
      case 'articles':
      case 'type':
        showPanel(k)
        return
      case 'close':
        closePanel()
        return
      case 'locate':
        locate(v)
        return
      case 'post':
        article(+v)
        return
      case 'mode':
        requested = !book()
        draw(anchor())
        return
      case 'focus':
        focusMode()
        return
      case 'prevPage':
      case 'nextPage':
        turn(k === 'nextPage')
        return
      default:
        setType(k, v)
    }
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') tabNav = true
    if (
      !reading() ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.isComposing ||
      document.querySelector('dialog[open]')
    )
      return
    if (e.key === 'Escape') {
      phoneRail(false)
      if (openPanel) closePanel()
      else if (quiet()) focusMode()
      return
    }
    if (openPanel) {
      if (e.key === 'Tab') {
        const arr = [...drawer.querySelectorAll('button:enabled,input,a[href]')]
        const idx = arr.indexOf(document.activeElement)
        if ((e.shiftKey && idx <= 0) || (!e.shiftKey && idx === arr.length - 1)) {
          e.preventDefault()
          arr[e.shiftKey ? arr.length - 1 : 0].focus()
        }
      }
      return
    }
    if (e.target.closest('input,textarea,select,[contenteditable=true],#discussion')) return
    if (e.repeat && ['t', 'f'].includes(e.key.toLowerCase())) return
    const key = e.key.toLowerCase()
    if (key === 'f') {
      focusMode()
      return
    }
    if (key === 't') {
      showPanel('toc')
      return
    }
    if (
      e.code === 'Space' &&
      tabNav &&
      document.activeElement.matches('button:focus-visible,a:focus-visible')
    )
      return
    if (
      key === 'arrowright' ||
      key === 'arrowleft' ||
      e.code === 'Space' ||
      key === 'pagedown' ||
      key === 'pageup'
    ) {
      e.preventDefault()
      scrollByScreen(key === 'arrowleft' || key === 'pageup' || e.shiftKey ? -1 : 1)
    } else if (book() && (e.key === 'Home' || e.key === 'End')) {
      e.preventDefault()
      go(e.key === 'End' ? total - 1 : 0)
    }
  })
  window.addEventListener(
    'wheel',
    (e) => {
      if (!book() || openPanel || e.ctrlKey || !reading() || document.querySelector('dialog[open]'))
        return
      const sc = e.target.closest('pre,.tab')
      if (
        sc &&
        (sc.scrollHeight > sc.clientHeight ||
          (Math.abs(e.deltaX) > Math.abs(e.deltaY) && sc.scrollWidth > sc.clientWidth))
      )
        return
      const amount = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      const t = Date.now(),
        gap = t - lastWheel
      lastWheel = t
      if (gap > 160) tagDelay = 0
      if (Math.abs(amount) > 1 && t > tagDelay) {
        go(page + Math.sign(amount))
        tagDelay = t + 500
      }
    },
    { passive: true }
  )
  window.addEventListener('pointermove', (e) => {
    if (e.clientY < 85 || e.clientX > innerWidth - 110) showExit()
  })
  window.addEventListener(
    'scroll',
    () => {
      if (reading() && !book() && !openPanel && !resizeTimer) landmark = anchor()
    },
    { passive: true }
  )
  window.addEventListener('resize', () => {
    if (!reading()) return
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      resizeTimer = 0
      draw(landmark)
      if (openPanel === 'type') typeSettings()
    }, 100)
  })
  $('#leave').tabIndex = -1
  if (site) loadSite()
  else article(posts[Number(q.get('post'))] ? Number(q.get('post')) : 0, true)
  if (!site && q.get('view') === 'home') openHome()
  let lastTop = scrollY
  window.addEventListener(
    'scroll',
    () => {
      const dy = scrollY - lastTop
      lastTop = scrollY
      if (Math.abs(dy) > 3) phoneRail(false)
      if (
        innerWidth > 958 ||
        scrollY < 42 ||
        dy < -2 ||
        scrollY + innerHeight > document.documentElement.scrollHeight - 10
      )
        html.classList.remove('going')
      else if (dy > 2) html.classList.add('going')
    },
    { passive: true }
  )

  document.addEventListener(
    'pointerdown',
    () => {
      tabNav = false
    },
    { capture: true }
  )
}
const blogIndex = document.getElementById('reader').dataset.entries
if (blogIndex) startReader(JSON.parse(blogIndex))
else startReader(posts, originalHome)
