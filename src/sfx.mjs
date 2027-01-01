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

// [clip name, gain, playback speed]. Interpolate adjacent takes as the engine revs.
export function layers(id, speed, ratio, throttle, siren) {
  const v = Math.abs(speed)
  const rolling = limit(v / 2)
  const mix = []
  function add(name, gain, rate = 1) {
    if (gain > 0.001) mix.push([name, gain, rate])
  }
  if (engines[id]) {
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
    add('skate', rolling * 0.48, 0.66 + ratio * 0.74)
  } else if (id === 5) {
    add('diesel', 0.41, 0.77 + ratio * 0.37)
    add('machine', throttle ? 0.29 : 0.12, 0.94 + ratio * 0.24)
    add('tracks', rolling * 0.27, 0.66 + ratio * 0.48)
  } else if (id === 6 || id === 7) {
    add(id === 6 ? 'fire' : 'tank', 0.38, (id === 6 ? 1 : 0.86) + 0.52 * ratio + (throttle ? 0.16 : 0))
    add('truck', 0.28 * rolling, 0.81 + 0.34 * ratio)
    if (id === 6 && siren) add('siren', 0.38)
  } else if (id === 'rail') {
    add('train', 0.18 + 0.11 * ratio, 0.93 + 0.22 * ratio)
    add('rail', 0.42 * rolling, 0.65 + ratio * 0.54)
  }
  if ([5, 6, 7].includes(id) && speed < -0.1) add('reverse', 0.18)
  return mix
}

export function soundscape(asset, onError) {
  const context = new AudioContext()
  const master = context.createGain()
  master.connect(context.destination)
  const buffers = new Map()
  const looping = new Map()
  let enabled = false,
    previous,
    door,
    stepDistance = 0,
    left = false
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
          .catch((err) => {
            console.error('Audio', name, err)
            onError(name)
          }),
      )
    }
    return buffers.get(name)
  }
  function play(buffer, volume, rate, loop) {
    const source = context.createBufferSource()
    const gain = context.createGain()
    source.buffer = buffer
    source.loop = loop
    source.playbackRate.value = rate
    gain.gain.value = volume
    source.connect(gain).connect(master)
    source.start()
    return { source, gain: gain.gain }
  }
  function once(name, volume) {
    const now = previous
    load(name).then((buffer) => {
      if (buffer && enabled && now === previous) play(buffer, volume, 1, false)
    })
  }
  function silence() {
    master.gain.setTargetAtTime(0, context.currentTime, 0.015)
  }
  function update(id, speed, ratio, throttle, siren, phase, distance) {
    if (!enabled) return
    const now = context.currentTime
    master.gain.setTargetAtTime(0.85, now, 0.04)
    if (previous !== id) {
      previous = id
      stepDistance = 0
      door = null
    }
    if (id === 'foot') {
      stepDistance += distance
      if (stepDistance >= (speed > 3 ? 1.34 : 0.76)) {
        stepDistance = 0
        left = !left
        once(left ? 'step-a' : 'step-b', 0.39)
      }
    } else if (id === 'rail' && door !== phase) {
      if (phase === 'Pintu membuka') once('open', 0.42)
      if (phase === 'Pintu menutup') once('close', 0.42)
      door = phase
    }
    const wanted = layers(id, speed, ratio, throttle, siren)
    for (const [name, item] of looping) {
      if (wanted.some(([clip]) => clip === name)) continue
      looping.delete(name)
      if (item.source) {
        item.gain.setTargetAtTime(0, now, 0.044)
        item.source.stop(now + 0.25)
      }
    }
    for (const [name, volume, rate] of wanted) {
      let item = looping.get(name)
      if (!item) {
        item = {}
        looping.set(name, item)
        load(name).then((buffer) => {
          if (!buffer || looping.get(name) !== item) return
          Object.assign(item, play(buffer, 0, item.rate, true))
          item.gain.setTargetAtTime(item.volume, context.currentTime, 0.06)
        })
      }
      item.volume = volume
      item.rate = rate
      if (item.source) {
        item.gain.setTargetAtTime(volume, now, 0.071)
        item.source.playbackRate.setTargetAtTime(rate, now, 0.087)
      }
    }
  }
  return {
    update,
    silence,
    enable(on) {
      enabled = on
      if (on) context.resume()
      else {
        silence()
        for (const item of looping.values()) item.source?.stop(context.currentTime + 0.1)
        looping.clear()
        previous = null
      }
    },
  }
}
