const themeButton = document.querySelector('#theme')
const root = document.documentElement
const key = 'whale:appearance'
function reflectTheme() {
  const label = root.dataset.theme === 'dark' ? '切换至日间模式' : '切换至夜间模式'
  themeButton.title = label
  themeButton.setAttribute('aria-label', label)
}
reflectTheme()
themeButton.addEventListener('click', () => {
  const night = root.dataset.theme !== 'dark'
  root.dataset.theme = night ? 'dark' : 'light'
  reflectTheme()
  try {
    const prefs = JSON.parse(sessionStorage.getItem(key) || '{}')
    prefs.theme = night ? 'dark' : prefs.lastTheme || 'light'
    sessionStorage.setItem(key, JSON.stringify(prefs))
  } catch {}
})
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return
  try {
    root.dataset.theme =
      JSON.parse(sessionStorage.getItem(key) || '{}').theme === 'dark' ? 'dark' : 'light'
    reflectTheme()
  } catch {}
})
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !document.querySelector('dialog[open]') &&
    !e.target.matches('input,select,textarea,[contenteditable]')
  ) {
    e.preventDefault()
    document.querySelector('#query').focus()
  }
})
