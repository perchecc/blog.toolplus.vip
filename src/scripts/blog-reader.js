// Defer the comment thread, including its network requests, until it is requested.
const thread = document.querySelector('#discussion')
if (thread) {
  const load = () => {
    const template = thread.querySelector('template')
    if (thread.open && template) template.replaceWith(template.content)
  }
  thread.addEventListener('toggle', load)
  const openCommentLink = () => {
    if (!location.hash.startsWith('#waline')) return
    thread.open = true
    load()
    thread.scrollIntoView()
  }
  window.addEventListener('hashchange', openCommentLink)
  openCommentLink()
}

const share = document.querySelector('#share-link')
share.addEventListener('click', async () => {
  const link = location.origin + location.pathname
  try {
    await navigator.clipboard.writeText(link)
    share.textContent = '已复制'
    setTimeout(() => {
      share.textContent = '复制链接'
    }, 1800)
  } catch {
    window.prompt('复制文章链接', link)
  }
})

const photo = document.querySelector('#photo')
const image = photo.querySelector('img')
for (const img of document.querySelectorAll('#text img')) {
  if (img.closest('a')) continue
  img.tabIndex = 0
  img.setAttribute('role', 'button')
  img.setAttribute('aria-label', '查看大图 ' + img.alt)
  const open = () => {
    if (!img.naturalWidth) {
      window.open(img.src, '_blank', 'noopener,noreferrer')
      return
    }
    image.src = img.currentSrc || img.src
    image.alt = img.alt
    photo.showModal()
  }
  img.addEventListener('click', open)
  img.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.code === 'Space') {
      e.preventDefault()
      e.stopPropagation()
      open()
    }
  })
}
photo.addEventListener('click', () => photo.close())
