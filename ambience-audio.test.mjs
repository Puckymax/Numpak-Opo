// Use the embedded recordings and the game's own mixer. Set DEMO_MP3 to
// export a stereo example with only the environmental channels audible.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { ambience, nearestSound } from './src/ambience.mjs'

const html = readFileSync('dist/Numpak-Opo.html', 'utf8')
const assets = Object.fromEntries(
  Object.entries(JSON.parse(html.split('window.localAssets=')[1].split(';\n')[0])).filter(([key]) =>
    key.startsWith('sfx/alam-'),
  ),
)
const code = readFileSync('src/sfx.mjs', 'utf8')
const side = (x) => nearestSound([[x, 0]], 0, 0, 1, 0, 120)
const wet = { minute: 840, rain: 1, water: 1, tyres: true, speed: 16 }
const sequence = [
  [0, { minute: 375 }],
  [4, { minute: 540, traffic: 0.52, market: side(-19) }],
  [8, { minute: 690, traffic: 0.39, station: side(19) }],
  [12, { minute: 810, rain: 0.25 }],
  [15, { minute: 825, rain: 0.6 }],
  [16, wet],
  [17, { ...wet, puddle: 1 }],
  [17.12, { ...wet, puddle: 0.7 }],
  [18, wet],
  [20, { ...wet, cabin: true }],
  [24, { minute: 1340 }],
  [28, null],
].map(([time, options]) => [time, options && ambience(options)])
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/chromium' })
try {
  const p = await browser.newPage()
  await p.context().setOffline(true)
  const result = await p.evaluate(
    async ({ code, assets, sequence, exportPCM }) => {
      const { soundscape } = await import(
        'data:text/javascript;charset=utf-8,' + encodeURIComponent(code)
      )
      const rate = 44100
      const files = Object.keys(assets).map((k) => k.slice(4, -4))
      // Pause while fetch/decode is outstanding. Resume immediately in a
      // different place. No old market source may start after the pause.
      const pending = new OfflineAudioContext(2, rate, rate)
      const requested = []
      const running = []
      const mixer = soundscape(
        (k) => {
          requested.push(k)
          return assets[k]
        },
        (n) => {
          throw Error(n)
        },
        pending,
      )
      const original = pending.createBufferSource.bind(pending)
      pending.createBufferSource = () => {
        const source = original()
        running.push(source)
        return source
      }
      const market = sequence[1][1]
      const night = sequence.at(-2)[1]
      mixer.environment(market)
      if (requested.length) throw Error('Memuat suara saat nonaktif')
      mixer.enable(true)
      mixer.update('foot', 0, 0, false, false)
      mixer.environment(market)
      mixer.silence()
      mixer.update('foot', 0, 0, false, false)
      mixer.environment(night)
      const ids = requested.map((k) => k.slice(4, -4))
      const loaded = await mixer.preload(ids)
      const playing = running.map((s) => ids[loaded.findIndex((c) => c.buffer === s.buffer)])
      if (
        playing.sort().join() !==
        night.layers
          .map((l) => l.name)
          .sort()
          .join()
      )
        throw Error(playing.join())
      if (new Set(ids).size !== ids.length) throw Error('Memuat klip berulang kali')
      await pending.startRendering()
      async function render(states, duration) {
        const ctx = new OfflineAudioContext(2, rate * duration, rate)
        const errors = []
        const mixer = soundscape(
          (k) => assets[k],
          (n) => errors.push(n),
          ctx,
        )
        const clips = await mixer.preload(files)
        if (errors.length) throw Error(errors.join(','))
        const make = ctx.createBufferSource.bind(ctx)
        const started = []
        ctx.createBufferSource = () => {
          const node = make()
          const start = node.start.bind(node)
          node.start = () => {
            started.push(files[clips.findIndex((c) => c.buffer === node.buffer)])
            start()
          }
          return node
        }
        mixer.enable(true)
        for (const [time, mix] of states) {
          ctx.suspend(time).then(async () => {
            if (mix) {
              mixer.update('foot', 0, 0, false, false)
              mixer.environment(mix)
            } else mixer.enable(false)
            await Promise.resolve()
            await ctx.resume()
          })
        }
        const out = await ctx.startRendering()
        const channels = [out.getChannelData(0), out.getChannelData(1)]
        const energy = (from, to) =>
          channels.map((data) => {
            let sum = 0
            for (let i = from * rate; i < to * rate; i++) sum += data[i] ** 2
            return sum
          })
        return { channels, energy, started }
      }
      const { channels, energy, started } = await render(sequence, 29)
      // Same station clip, same samples, no roof layer in dry weather.
      const station = sequence[2][1]
      const outside = await render([[0, station]], 2)
      const inside = await render([[0, { ...station, cabin: true }]], 2)
      const power = (out) => out.energy(1, 2).reduce((a, b) => a + b)
      let peak = 0,
        pcm = ''
      for (let i = 0; i < channels[0].length; i += 8192) {
        const frames = Math.min(8192, channels[0].length - i)
        const pairs = new Int16Array(2 * frames)
        for (let j = 0; j < frames; j++)
          for (let c = 0; c < 2; c++) {
            const v = channels[c][i + j]
            peak = Math.max(peak, Math.abs(v))
            pairs[2 * j + c] = Math.round(v * 32767)
          }
        if (exportPCM) pcm += String.fromCharCode(...new Uint8Array(pairs.buffer))
      }
      return {
        peak,
        market: energy(5, 8),
        station: energy(9, 12),
        tail: energy(28.5, 29),
        cabinDB: 10 * Math.log10(power(inside) / power(outside)),
        started,
        pcm: btoa(pcm),
      }
    },
    { code, assets, sequence, exportPCM: !!process.env.DEMO_MP3 },
  )
  const { pcm, ...stats } = result
  console.log('Stereo 5E', stats)
  assert(stats.market[0] > stats.market[1] * 2)
  assert(stats.station[1] > stats.station[0] * 2)
  assert(stats.cabinDB < -9 && stats.cabinDB > -30)
  assert.equal(stats.started.filter((n) => n === 'alam-percikan').length, 1)
  assert.equal(stats.started.filter((n) => n === 'alam-angin').length, 1)
  assert.equal(new Set(stats.started).size, 11)
  assert(stats.peak > 0 && stats.peak < 0.99)
  assert.deepEqual(stats.tail, [0, 0])
  if (process.env.DEMO_MP3)
    execFileSync(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-y',
        '-f',
        's16le',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-i',
        'pipe:0',
        '-af',
        'volume=' + 0.85 / stats.peak,
        '-codec:a',
        'libmp3lame',
        '-b:a',
        '160k',
        process.env.DEMO_MP3,
      ],
      { input: Buffer.from(pcm, 'base64') },
    )
} finally {
  await browser.close()
}
