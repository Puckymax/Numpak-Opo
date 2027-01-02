// Run the production mixer through Chromium's audio graph without a sound card.
import { ambience } from './src/ambience.mjs'
import { chromium } from 'playwright'
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
const files = readdirSync('assets/sfx')
  .filter((f) => f.endsWith('.mp3'))
  .map((f) => f.slice(0, -4))
try {
  const p = await browser.newPage()
  const offline = !!process.env.OFFLINE
  let assets
  if (offline) {
    await p.context().setOffline(true)
    const html = readFileSync('dist/Numpak-Opo.html', 'utf8')
    const manifest = JSON.parse(html.split('window.localAssets=')[1].split(';\n')[0])
    assets = Object.fromEntries(Object.entries(manifest).filter(([key]) => key.startsWith('sfx/')))
    for (const name of files)
      assert.equal(
        assets['sfx/' + name + '.mp3'],
        'data:audio/mpeg;base64,' + readFileSync('assets/sfx/' + name + '.mp3').toString('base64'),
      )
  } else await p.goto('http://localhost:3000/assets/CREDITS.txt')
  const result = await p.evaluate(
    async ({ assets, files, code, mixes }) => {
      const { soundscape, hornClip } = await import(
        'data:text/javascript;charset=utf-8,' + encodeURIComponent(code)
      )
      // Render the actual approach warning without engine audio or a sound card.
      const bell = new OfflineAudioContext(1, 44100, 44100)
      const warning = soundscape(()=>'',()=>{},bell)
      warning.enable(true)
      warning.update('foot',0,0,false,false,null,0,1)
      bell.suspend(.45).then(()=>{
        warning.update('foot',0,0,false,false,null,0,1)
        return bell.resume()
      })
      const samples = (await bell.startRendering()).getChannelData(0)
      for (const [start,hz] of [[.03,610],[.48,820]]){
        let count=0
        for(let i=Math.floor(start*44100);i<Math.floor((start+.1)*44100);i++)
          if(samples[i]<0 && samples[i+1]>=0)count++
        if(Math.abs(count*10-hz)>20)throw Error('Frekuensi alarm '+count*10)
      }
      const errors = [],
        states = []
      for (let id = 0; id < 14; id++) {
        for (const f of [
          0, 0.016, 0.07, 0.16, 0.21, 0.34, 0.48, 0.55, 0.71, 0.87, 1, 0.63, 0.27, 0, -0.15,
        ])
          states.push([id, f * (id === 13 ? 116 / 3.6 : 18), Math.abs(f), f > 0 && f !== 0.63 && f !== 0.27, id === 6 && f > 0.6])
      }
      states.push(
        ['rail', 0, 0, false, false, 'Pintu membuka'],
        ['rail', 0, 0, false, false, 'Pintu menutup'],
        ['rail', 12, 0.9],
        ['bus', 0, 0, false, false, 'Pintu membuka'],
        ['bus', 0, 0, false, false, 'Pintu menutup'],
        ['bus', 9, 0.82],
        ['foot', 2, 0, false, false, null, 0.89],
        ['foot', 5, 0, false, false, null, 1.4],
        ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 'bus', 'rail'].map(id => [id, 0, 0, false, false, 'horn']),
        ...mixes.map(mix => ['ambient', mix]),
        ['mute'],
      )
      const interval = 0.22,
        rate = 44100
      const ctx = new OfflineAudioContext(1, Math.ceil((states.length + 1) * interval * rate), rate)
      const mixer = soundscape(
        (key) => (assets ? assets[key] : '/assets/' + key),
        (n) => errors.push(n),
        ctx,
      )
      const clips = await mixer.preload(files)
      const seen = new Set()
      const make = ctx.createBufferSource.bind(ctx)
      ctx.createBufferSource = () => {
        const source = make(),
          start = source.start.bind(source)
        source.start = () => {
          const i = clips.findIndex((c) => c.buffer === source.buffer)
          seen.add(files[i])
          if (source.loop) {
            const a = source.buffer.getChannelData(0),
              j = Math.round(source.loopStart * rate)
            if (Math.abs(a.at(-1) - a[j - 1]) > 1e-5) errors.push('loop ' + files[i])
          }
          start()
        }
        return source
      }
      if (mixer.honk(0)) errors.push('muted horn')
      mixer.enable(true)
      if (mixer.honk('foot')) errors.push('horn on foot')
      for (const [i, args] of states.entries()) {
        ctx.suspend(i * interval).then(async () => {
          if (args[0] === 'mute') mixer.enable(false)
          else if (args[0] === 'ambient') {
            mixer.update('foot', 0, 0, false, false)
            mixer.environment(args[1])
          } else if (args[5] === 'horn') {
            if (!mixer.honk(args[0]) || mixer.honk(args[0])) errors.push('repeat ' + args[0])
            await Promise.resolve()
            if (!seen.has(hornClip(args[0]))) errors.push('horn ' + args[0])
          } else mixer.update(...args)
          await Promise.resolve()
          await ctx.resume()
        })
      }
      const a = (await ctx.startRendering()).getChannelData(0)
      let peak = 0,
        tail = 0
      const energy = {}
      for (let i = 0; i < a.length; i++) {
        const value = Math.abs(a[i])
        peak = Math.max(peak, value)
        if (i > a.length - interval * rate) tail = Math.max(tail, value)
        const id = states[Math.floor(i / (rate * interval))]?.[0]
        if (id != null) energy[id] = (energy[id] || 0) + value * value
      }
      return { peak, tail, missing: files.filter((n) => !seen.has(n)), errors, energy }
    },
    {
      assets, files, code: readFileSync('src/sfx.mjs', 'utf8'),
      mixes: [
        ambience({minute:380, market:{level:1, pan:-.6}, traffic:1}),
        ambience({minute:1380, station:{level:1, pan:.6}}),
        ambience({minute:620, rain:.25, water:.5, tyres:true, speed:13}),
        ambience({minute:600, rain:1, water:1, cabin:true, tyres:true, speed:15, puddle:1}),
      ],
    },
  )
  console.log(offline ? 'Offline' : 'HTTP', files.length, 'MP3', result)
  assert.deepEqual(result.errors, [])
  assert.deepEqual(result.missing, [])
  assert(result.peak < 0.99 && result.tail < 0.0001)
  for (const id of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 'rail', 'bus', 'foot']) assert(result.energy[id] > 1)
} finally {
  await browser.close()
}
