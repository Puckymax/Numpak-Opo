import { build } from 'esbuild'
import { mkdirSync, cpSync, copyFileSync } from 'node:fs'
mkdirSync('dist', { recursive: true })
cpSync('assets', 'dist/assets', { recursive: true })
copyFileSync('style.css', 'dist/style.css')
// Start fetching the largest resources while the browser parses the game bundle.
// The standalone HTML below reads the original template, with no network hints.
const preloads = ['gt.glb', 'solo.json', 'ruko.webp', 'trembesi.webp']
  .map((file) => `<link rel="preload" href="assets/${file}" as="${file.endsWith('.webp') ? 'image' : 'fetch'}" crossorigin>`)
  .join('\n    ')
writeFileSync('dist/index.html', readFileSync('index.html', 'utf8').replace('</head>', preloads + '\n  </head>'))
for (const [family, weights] of [
  ['barlow', [500, 600, 700, 800, 900]],
  ['barlow-condensed', [600, 700, 800, 900]],
  ['russo-one', [400]],
]) {
  const path = 'node_modules/@fontsource/' + family + '/'
  copyFileSync(path + 'LICENSE', 'dist/assets/' + family + '-LICENSE.txt')
  for (const weight of weights) {
    const file = family + '-latin-' + weight + '-normal.woff2'
    copyFileSync(path + 'files/' + file, 'dist/assets/' + file)
  }
}
copyFileSync('node_modules/three/LICENSE', 'dist/assets/three-LICENSE.txt')
copyFileSync('node_modules/lucide/LICENSE', 'dist/assets/lucide-LICENSE.txt')
const javanese = 'node_modules/@fontsource/noto-sans-javanese/'
copyFileSync(javanese + 'files/noto-sans-javanese-javanese-600-normal.woff2', 'dist/assets/jawa.woff2')
copyFileSync(javanese + 'LICENSE', 'dist/assets/jawa-LICENSE.txt')
await build({ entryPoints: ['src/main.js'], bundle: true, outfile: 'dist/game.js', minify: true })

// Portable copy for browsers that open local HTML without an HTTP server.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const dataURI = (name, mime) =>
  'data:' + mime + ';base64,' + readFileSync('dist/assets/' + name).toString('base64')
const localAssets = {
  'gt.glb': dataURI('gt.glb', 'model/gltf-binary'),
  'etalase.webp': dataURI('etalase.webp', 'image/webp'),
  'ruko.webp': dataURI('ruko.webp', 'image/webp'),
  'trembesi.webp': dataURI('trembesi.webp', 'image/webp'),
  'solo.json': dataURI('solo.json', 'application/json'),
}
for (const name of ['road.jpg', 'sky.jpg']) localAssets[name] = dataURI(name, 'image/jpeg')
let css = readFileSync('style.css', 'utf8').replace(
  /url\(assets\/([^)]+)\)/g,
  (_, file) => 'url(' + dataURI(file, 'font/woff2') + ')',
)
for (const name of readdirSync('dist/assets/sfx').filter((name) => name.endsWith('.mp3'))) {
  const file = 'sfx/' + name
  localAssets[file] = dataURI(file, 'audio/mpeg')
}
const licenses = readdirSync('dist/assets')
  .filter((n) => n.endsWith('.txt'))
  .map((n) => n + '\n' + readFileSync('dist/assets/' + n, 'utf8'))
  .join('\n')
const script = readFileSync('dist/game.js', 'utf8').replace(/<\/script/gi, '<\\/script')
const html = readFileSync('index.html', 'utf8')
  .replace('<link rel="stylesheet" href="style.css" />', () => '<style>' + css + '</style>')
  .replace(
    '<script src="game.js"></script>',
    () =>
      '<script type="text/plain" id="licenses">' +
      licenses +
      '</script><script>window.localAssets=' +
      JSON.stringify(localAssets) +
      ';\n' +
      script +
      '</script>',
  )
writeFileSync('dist/Numpak-Opo.html', html)

await import('./gallery/build.mjs')
