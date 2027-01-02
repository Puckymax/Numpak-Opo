import { readFileSync, writeFileSync } from 'node:fs'
import { hornClip } from '../src/sfx.mjs'

const text = (file) => readFileSync(file, 'utf8')
const uri = (file, type) => 'data:' + type + ';base64,' + readFileSync(file).toString('base64')
const vehicles = [
  [0, 'Sport GT', 'Mobil sport', 'v12-high', 'Mesin V12'],
  [1, 'Motor Matic', 'Skuter', 'scooter', 'Mesin'],
  [2, 'Motor Balap', 'Motor sport', 'r6-2', 'Mesin'],
  [8, 'Motor Mberr', 'Motor dua tak', 'cr85-2', 'Mesin'],
  [3, 'Sepeda', 'Kayuh', 'chain', 'Rantai'],
  [4, 'Skateboard', 'Papan empat roda', 'skate', 'Roda'],
  [9, 'Becak Solo', 'Kayuh', 'hub', 'Roda bebas'],
  [5, 'Excavator', 'Alat berat', 'tracks', 'Rantai trek'],
  [6, 'Damkar', 'Darurat', 'fire', 'Mesin'],
  [7, 'Truk Tangki', 'Angkutan air', 'tank', 'Mesin'],
  [10, 'Truk Boks', 'Angkutan tertutup', 'tank', 'Mesin'],
  [11, 'Truk Bak', 'Angkutan terbuka', 'tank', 'Mesin'],
  [12, 'Motor Bebek', 'Laras 110 · 4 gigi', 'single1', 'Mesin'],
  [13, 'Motor Trail', 'Merapi 125 · 6 gigi', 'cr85-1', 'Mesin'],
  ['bus', 'Batik Solo Trans', 'Bus kota', 'bus-drive', 'Mesin'],
  ['rail', 'Batara Kresna', 'Kereta · ujung rangkaian', 'rail', 'Rel'],
]
const clip = (title, name) => ({ title, source: uri('assets/sfx/' + name + '.mp3', 'audio/mpeg') })
const data = vehicles.map(([id, name, type, sound, label]) => ({
  id,
  name,
  type,
  images: ['depan', 'belakang'].map((side) => uri('docs/armada/' + id + '-' + side + '.jpg', 'image/jpeg')),
  audio: [
    clip([3, 4, 9].includes(id) ? 'Bel' : 'Klakson', hornClip(id)),
    clip(label, sound),
    ...(id === 12 ? [clip('Langsam', 'single0')] : []),
    ...(id === 13 ? [clip('Langsam', 'cr85-0'), clip('Gas', 'cr85-2')] : []),
    ...(id === 6 ? [clip('Sirene', 'siren')] : []),
  ],
}))
const fonts = ['russo-one-latin-400-normal', 'barlow-latin-600-normal', 'barlow-condensed-latin-800-normal']
const faces = fonts
  .map(
    (file, i) =>
      '@font-face{font-family:' +
      ['Russo', 'Barlow', 'Condensed'][i] +
      ';src:url(' +
      uri('dist/assets/' + file + '.woff2', 'font/woff2') +
      ')}',
  )
  .join('\n')
const credits = ['CREDITS', 'russo-one-LICENSE', 'barlow-LICENSE', 'barlow-condensed-LICENSE']
  .map((name) => text('dist/assets/' + name + '.txt'))
  .join('\n')
const html = text('gallery/index.html')
  .replace('FLEET_COUNT', vehicles.length).replace('IMAGE_COUNT', vehicles.length * 2)
  .replace('/* styles */', () => faces + '\n' + text('gallery/style.css'))
  .replace(
    '/* content */',
    () =>
      'const vehicles=' +
      JSON.stringify(data) +
      '\nconst credits=' +
      JSON.stringify(credits).replace(/</g, '\\u003c') +
      '\n' +
      text('gallery/viewer.js'),
  )
writeFileSync('dist/Galeri-Armada.html', html)
