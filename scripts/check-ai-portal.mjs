import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

// Run after the static build: node scripts/check-ai-portal.mjs
const root = resolve('dist')
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    return entry.isDirectory() ? htmlFiles(path) : entry.name.endsWith('.html') ? [path] : []
  })
}
function fileFor(pathname) {
  const path = join(root, decodeURIComponent(pathname))
  return pathname.endsWith('.html') || pathname.endsWith('.md') || pathname.endsWith('.webp')
    ? path
    : join(path, 'index.html')
}
for (const route of ['/ai', '/ai/product-workflow', '/ai/prd-example']) {
  assert.ok(existsSync(fileFor(route)), `Missing page: ${route}`)
}
let checked = 0
for (const path of htmlFiles(join(root, 'ai'))) {
  const html = readFileSync(path, 'utf8')
  const base = `https://blog.perche.cc/${path.slice(root.length + 1).replace(/index\.html$/, '')}`
  for (const [, value] of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)) {
    const url = new URL(value.replaceAll('&amp;', '&'), base)
    if (url.origin !== 'https://blog.perche.cc' || !url.pathname.startsWith('/ai')) continue
    const target = fileFor(url.pathname)
    assert.ok(existsSync(target), `Broken link in ${path}: ${value}`)
    if (url.hash && target.endsWith('.html')) {
      const content = readFileSync(target, 'utf8')
      const id = decodeURIComponent(url.hash.slice(1))
      assert.ok(
        content.includes(`id="${id}"`) || content.includes(`id='${id}'`),
        `Missing section: ${value}`
      )
    }
    checked++
  }
}
const guide = readFileSync(fileFor('/ai/product-workflow'), 'utf8')
for (const skill of [
  'product-roadmap',
  'review-feature',
  'write-prd',
  'change-review',
  'release-review'
]) {
  assert.ok(
    guide.includes(`data-copy="${skill}"`) && guide.includes(`id="prompt-${skill}"`),
    `Missing copyable prompt: ${skill}`
  )
}
console.log(`AI portal: ${checked} internal links/assets and all five prompt targets passed.`)
