// Run after building. Pass docs/Numpak-Opo.html to verify the published copy too.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const build = readFileSync('dist/Numpak-Opo.html')
if (process.argv[2]) assert(readFileSync(process.argv[2]).equals(build), 'HTML berbeda dari hasil build')
const html = build.toString('utf8')
assert(html.includes(readFileSync('assets/CREDITS.txt', 'utf8')), 'Kredit dan lisensi tidak lengkap')
const assets = JSON.parse(html.split('window.localAssets=')[1].split(';\n')[0])
const clips = readdirSync('assets/sfx').filter((name) => name.endsWith('.mp3'))
const expected = ['gt.glb', 'etalase.webp', 'ruko.webp', 'trembesi.webp', 'solo.json', 'road.jpg', 'sky.jpg']
expected.push(...clips.map((name) => 'sfx/' + name))
assert.deepEqual(Object.keys(assets).sort(), expected.sort())
for (const [name, uri] of Object.entries(assets)) {
  assert(uri.startsWith('data:') && uri.includes(';base64,'), name)
  assert(Buffer.from(uri.split(',')[1], 'base64').equals(readFileSync('assets/' + name)), name)
}
const script = readFileSync('dist/game.js', 'utf8').replace(/<\/script/gi, '<\\/script')
assert(html.includes(script), 'Skrip gim berbeda dari hasil build')
const fonts = [...readFileSync('style.css', 'utf8').matchAll(/url\(assets\/([^)]+)\)/g)]
for (const [, file] of fonts) {
  const bytes = readFileSync('dist/assets/' + file)
  assert(html.includes('url(data:font/woff2;base64,' + bytes.toString('base64') + ')'), file)
}
assert(!/<(?:script|link)\b[^>]*(?:src|href)="(?:game\.js|style\.css|assets\/)/i.test(html))
console.log(
  build.length,
  'byte,',
  expected.length,
  'aset termasuk',
  clips.length,
  'MP3, ditambah',
  fonts.length,
  'font terverifikasi',
)
