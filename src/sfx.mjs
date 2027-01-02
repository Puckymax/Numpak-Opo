// Each engine bank contains recordings at progressively higher speeds.
const engines = {
  0: [
    ['v12-idle', 'v12-low', 'v12-mid', 'v12-high'],
    [0.13, 0.22, 0.62, 1],
  ],
  1: [
    ['single0', 'single1', 'scooter'],
    [0.28, 0.62, 1],
  ],
  2: [
    ['r6-0', 'r6-1', 'r6-2'],
    [0.19, 0.36, 0.84],
  ],
  8: [
    ['cr85-0', 'cr85-1', 'cr85-2'],
    [0.28, 0.7, 1],
  ],
}
const limit = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n))

// Simulated four-speed centrifugal clutch. All callers supply m/s.
export function bebekGear(speed) {
  const kph = Math.abs(speed) * 3.6
  return kph < .6 ? 0 : kph < 21 ? 1 : kph < 40 ? 2 : kph < 63 ? 3 : 4
}

// The analogue instrument and HUD use the same thresholds as the audio.
// Reverse is a manoeuvring control, outside the four forward ratios.
export function bebekIndicator(speed) {
  const gear = bebekGear(speed)
  return gear === 0 ? 'N' : speed < 0 ? 'R' : String(gear)
}
export const bebekKph = speed => Math.floor(Math.abs(speed) * 3.6)

const bebekBands = [0, 21, 40, 63, 105]

// Gear limits in km/h. Low gears favour acceleration, sixth is for cruising.
const limits = [0, 24, 43, 60, 78, 96, 116]
export const trailTop = limits[6]
export function trailGear(speed) {
  const kph = Math.abs(speed) * 3.6
  if (kph < .6) return 0
  let i = 1
  while (i < 6 && kph >= limits[i]) i++
  return i
}
export function trailRevs(speed) {
  return Math.min(1, Math.abs(speed) * 3.6 / limits[trailGear(speed) || 1])
}
export function trailIndicator(speed) {
  const gear = trailGear(speed)
  return !gear ? 'N' : speed < 0 ? 'R' : String(gear)
}

// [clip name, gain, playback speed]. Interpolate adjacent takes as the engine revs.
export function layers(id, speed, ratio, throttle, siren) {
  ratio = limit(ratio)
  const v = Math.abs(speed)
  const rolling = limit(v / 2)
  const mix = []
  function add(name, gain, rate = 1) {
    if (gain > 0.001) mix.push([name, gain, rate])
  }
  if (id === 13) {
    // The three real two-stroke recordings crossfade at the power band.
    const rev = trailRevs(speed)
    const tone = Math.min(2, rev * (throttle ? 2.12 : 1.82))
    const load = throttle ? .39 : .25
    for (let i = 0; i < 3; i++) {
      const weight = Math.max(0, 1 - Math.abs(tone - i))
      add('cr85-' + i, load * Math.sqrt(weight), [.88, .65, .54][i] + .61 * rev)
    }
    add('road', .14 * limit(v / 14), .72 + .53 * ratio)
  } else if (id === 12) {
    // Blend the two CC0 single-cylinder takes in equal power. Keep a
    // little idle under load, with a pitch drop after each upshift.
    const gear = Math.max(1, bebekGear(speed))
    const rev = limit(v * 3.6 / bebekBands[gear])
    const load = throttle ? 1 : .48
    const blend = limit((rev - .16) * load + (throttle ? .08 : 0), 0, .94)
    add('single0', .44 * Math.sqrt(1 - blend), .88 + .59 * rev + .07 * load)
    add('single1', .42 * Math.sqrt(blend), .72 + .63 * rev + .05 * load)
    add('road', .115 * limit(v / 15), .81 + .4 * ratio)
  } else if (engines[id]) {
    const [clips, points] = engines[id]
    const gear = id === 1 ? 0 : Math.min(5, Math.floor(ratio * 6))
    const rpm = limit(
      points[0] +
        (1 - points[0]) * (throttle ? 0.16 : 0) +
        (ratio * (id === 1 ? 0.8 : 4.25)) / (1 + gear * 0.78),
      points[0],
    )
    let hi = 1
    while (hi < points.length - 1 && points[hi] < rpm) hi++
    const lo = hi - 1
    const blend = limit((rpm - points[lo]) / (points[hi] - points[lo]))
    const volume = (id === 8 ? 0.32 : 0.45) * (throttle ? 1 : 0.68)
    add(clips[lo], volume * Math.sqrt(1 - blend), limit(rpm / points[lo], 0.7, 1.7))
    add(clips[hi], volume * Math.sqrt(blend), limit(rpm / points[hi], 0.65, 1.5))
    add('road', 0.14 * limit(v / 15), 0.78 + ratio * 0.44)
  } else if (id === 3 || id === 9) {
    const pace = 0.7 + ratio * 0.68
    add('tyre', rolling * (id === 9 ? 0.26 : 0.16), pace)
    add('chain', rolling * (throttle ? 0.36 : 0.13), pace * (id === 9 ? 0.84 : 1))
    add('hub', rolling * (throttle ? 0.035 : 0.21), pace)
  } else if (id === 4) {
    add('skate', rolling * 0.69, 0.66 + ratio * 0.74)
  } else if (id === 5) {
    add('diesel', 0.41, 0.77 + ratio * 0.37)
    add('machine', throttle ? 0.32 : 0, 0.94 + ratio * 0.24)
    add('tracks', rolling * 0.27, 0.66 + ratio * 0.48)
  } else if ([6, 7, 10, 11].includes(id)) {
    add(id === 6 ? 'fire' : 'tank', 0.38, (id === 6 ? 1 : 0.86) + 0.52 * ratio + (throttle ? 0.16 : 0))
    add('truck', 0.28 * rolling, 0.81 + 0.34 * ratio)
    if (id === 6 && siren) add('siren', 0.38)
  } else if (id === 'bus') {
    add('bus', 0.38 - 0.21 * rolling, 0.92 + ratio * 0.21)
    add('bus-drive', rolling * 0.39, 0.79 + 0.5 * ratio)
    add('road', rolling * 0.13, 0.82 + 0.32 * ratio)
  } else if (id === 'rail') {
    add('train', 0.18 + 0.11 * ratio, 0.93 + 0.22 * ratio)
    add('rail', 0.42 * rolling, 0.65 + ratio * 0.54)
  }
  if ([5, 6, 7].includes(id) && speed < -0.1) add('reverse', 0.18)
  return mix
}

// Overlap the decoded tail with the head, then start each repeat after the
// overlap. This also covers discontinuities introduced by MP3 decoding.
export function prepareClip(buffer, oneShot) {
  const n = Math.min(
    Math.floor(buffer.length / 8),
    Math.round(buffer.sampleRate * (oneShot ? 0.005 : 0.028)),
  )
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel)
    for (let i = 0; i < n; i++) {
      const j = samples.length - n + i
      const t = 0.5 - 0.5 * Math.cos((Math.PI * i) / (n - 1))
      if (oneShot) {
        samples[i] *= t
        samples[j] *= 1 - t
      } else samples[j] = samples[j] * (1 - t) + samples[i] * t
    }
  }
  return n / buffer.sampleRate
}

const horns = ['gt', 'matic', 'sport', 'sepeda', 'papan', 'exc', 'damkar', 'tangki', 'mberr', 'becak', 'tangki', 'tangki', 'matic', 'sport']
export function hornClip(id) {
  const name = id === 'bus' ? 'bst' : id === 'rail' ? 'rel' : horns[id]
  return name && 'klakson-' + name
}
const events = new Set(['bus-air', 'open', 'close', 'step-a', 'step-b', 'alam-percikan'])
export function soundscape(asset, onError, context = new AudioContext()) {
  const master = context.createGain()
  master.gain.value = 0
  master.connect(context.destination)
  const outside = context.createBiquadFilter()
  outside.type = 'lowpass'
  outside.frequency.value = 19000
  outside.Q.value = -3
  outside.connect(master)
  const field = new Map()
  const buffers = new Map(),
    looping = new Map(),
    shots = new Set()
  let enabled = false,
    previous,
    door,
    stepDistance = 0,
    left = false,
    generation = 0
  function load(name) {
    if (!buffers.has(name)) {
      buffers.set(
        name,
        fetch(asset('sfx/' + name + '.mp3'))
          .then((response) => {
            if (!response.ok) throw new Error(response.statusText)
            return response.arrayBuffer()
          })
          .then((bytes) => context.decodeAudioData(bytes))
          .then((buffer) => ({ buffer, start: prepareClip(buffer, events.has(name) || name.startsWith('klakson-')) }))
          .catch((err) => {
            console.error('Audio', name, err)
            onError(name)
            buffers.delete(name)
          }),
      )
    }
    return buffers.get(name)
  }
  function play({ buffer, start }, volume, rate, loop, ambient) {
    const source = context.createBufferSource()
    const node = context.createGain()
    source.buffer = buffer
    source.loop = loop
    if (loop) source.loopStart = start
    source.playbackRate.value = rate
    node.gain.value = volume
    source.connect(node)
    let panner
    if (ambient) {
      panner = context.createStereoPanner()
      node.connect(panner).connect(ambient === 'alam-kabin' ? master : outside)
    } else node.connect(master)
    const item = { source, gain: node.gain, panner }
    source.onended = () => {
      shots.delete(item)
      node.disconnect()
      panner?.disconnect()
    }
    source.start()
    return item
  }
  function once(name, volume) {
    const current = generation
    load(name).then((clip) => {
      if (clip && enabled && generation === current) shots.add(play(clip, volume, 1, false))
    })
  }
  function fade(item, duration = 0.012) {
    if (!item.source) return
    const now = context.currentTime
    item.gain.setTargetAtTime(0, now, duration)
    item.source.stop(now + 7 * duration)
  }
  let horn, lastHorn = -Infinity
  function honk(id) {
    const name = hornClip(id)
    if (!name || !enabled || context.currentTime - lastHorn < 0.13) return false
    // The first tap may enable audio between frames. Establish the vehicle
    // before requesting the clip so that the next update cannot cancel it.
    if (previous !== id) update(id, 0, 0, false, false)
    lastHorn = context.currentTime
    if (horn?.source) fade(horn)
    const request = (horn = {})
    load(name).then((clip) => {
      if (!clip || !enabled || horn !== request) return
      horn = play(clip, 0.62, 1, false)
      shots.add(horn)
    })
    return true
  }
  function reset() {
    horn = null
    lastHorn = -Infinity
    generation++
    for (const item of shots) fade(item)
    shots.clear()
    for (const item of looping.values()) fade(item)
    looping.clear()
    stepDistance = 0
  }
  // Keep the landscape continuous across vehicle changes. A late decode
  // must not restart a loop after leaving an area, muting or pausing.
  let inside = false, inWater = false, nextSplash = 0
  function tune(item, now) {
    item.gain.setTargetAtTime(item.volume, now, 0.11)
    item.panner.pan.setTargetAtTime(item.pan, now, 0.085)
    item.source.playbackRate.setTargetAtTime(item.rate, now, 0.09)
  }
  function environment({ layers, cabin, splash }) {
    if (!enabled) return
    const now = context.currentTime
    if (inside !== cabin) {
      inside = cabin
      outside.frequency.setTargetAtTime(cabin ? 1550 : 19000, now, 0.09)
    }
    for (const [name, item] of field) {
      if (layers.some(layer => layer.name === name)) continue
      field.delete(name)
      fade(item, 0.08)
    }
    for (const { name, gain, rate, pan } of layers) {
      let item = field.get(name)
      if (!item) {
        item = {}
        field.set(name, item)
        load(name).then(clip => {
          if (field.get(name) !== item) return
          if (!clip) return field.delete(name)
          Object.assign(item, play(clip, 0, item.rate, true, name))
          tune(item, context.currentTime)
        })
      }
      item.volume = gain * (cabin && name !== 'alam-kabin' ? 0.34 : 1)
      item.pan = pan
      item.rate = rate
      if (item.source) tune(item, now)
    }
    if (splash < 0.18) inWater = false
    if (!inWater && splash > 0.38) {
      inWater = true
      if (now >= nextSplash) {
        once('alam-percikan', 0.42 * splash * (cabin ? 0.34 : 1))
        nextSplash = now + 0.75
      }
    }
  }
  function silence() {
    for (const item of field.values()) fade(item)
    field.clear()
    inWater = false
    master.gain.setTargetAtTime(0, context.currentTime, 0.012)
    reset()
  }
  let bellAt = 0, high = false
  function update(id, speed, ratio, throttle, siren, phase, distance = 0, crossing = 0) {
    if (!enabled) return
    const now = context.currentTime
    master.gain.setTargetAtTime(0.85, now, 0.04)
    if (previous !== id) {
      reset()
      previous = id
      door = null
    }
    if (id === 'foot') {
      stepDistance += distance
      const stride = speed > 3 ? 1.34 : 0.76
      if (stepDistance >= stride) {
        stepDistance %= stride
        left = !left
        once(left ? 'step-a' : 'step-b', left ? 0.35 : 0.42)
      }
    } else if ((id === 'rail' || id === 'bus') && door !== phase) {
      if (id === 'bus' && phase === 'Pintu membuka') once('bus-air', 0.29)
      if (phase === 'Pintu membuka') once('open', 0.42)
      if (phase === 'Pintu menutup') once('close', 0.42)
      door = phase
    }
    // A short alternating warning tone, mixed through the normal mute and pause controls.
    if (crossing > 0 && now >= bellAt) {
      const tone = context.createOscillator(), gain = context.createGain()
      tone.frequency.value = high ? 820 : 610
      high = !high
      gain.gain.setValueAtTime(0,now)
      gain.gain.linearRampToValueAtTime(.18*crossing,now+.018)
      gain.gain.exponentialRampToValueAtTime(.0001,now+.38)
      tone.connect(gain).connect(master)
      tone.start(now)
      tone.stop(now+.4)
      bellAt=now+.4
    }
    const wanted = layers(id, speed, ratio, throttle, siren)
    for (const [name, item] of looping) {
      if (wanted.some(([clip]) => clip === name)) continue
      looping.delete(name)
      fade(item)
    }
    for (const [name, volume, rate] of wanted) {
      let item = looping.get(name)
      if (!item) {
        item = {}
        looping.set(name, item)
        load(name).then((clip) => {
          if (!clip || looping.get(name) !== item) return
          Object.assign(item, play(clip, 0, item.rate, true))
          item.gain.setTargetAtTime(item.volume, context.currentTime, 0.045)
        })
      }
      item.volume = volume
      item.rate = rate
      if (item.source) {
        item.gain.setTargetAtTime(volume, now, 0.052)
        item.source.playbackRate.setTargetAtTime(rate, now, 0.087)
      }
    }
  }
  return {
    update,
    environment,
    honk,
    silence,
    preload: (names) => Promise.all(names.map(load)),
    enable(on) {
      enabled = on
      if (on) {
        if (context.state === 'suspended' && !context.startRendering) context.resume()
      } else {
        silence()
        previous = null
      }
    },
  }
}
