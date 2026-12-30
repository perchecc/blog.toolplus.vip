const fs = require('node:fs'),
  path = require('node:path')
const ui = require('../assets/components.js')
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')
function render(data) {
  const css = read('tokens.css') + '\n' + read('assets/reader.css')
  const js = read('assets/components.js') + '\n' + read('assets/reader.js')
  return read('source/reader.html')
    .replace('<!--header-->', () => ui.header)
    .replace('<!--pager-->', () => ui.pager)
    .replace('/*css*/', () => css)
    .replace('/*payload*/', () => data)
    .replace('/*js*/', () => js)
}
module.exports = render
if (require.main === module) {
  const [dataFile, out] = process.argv.slice(2)
  if (!out) throw Error('node source/render.cjs content.js reader.html')
  fs.writeFileSync(out, render(fs.readFileSync(dataFile, 'utf8')))
}
