// In driver coordinates, -1 is left and +1 is right, in either lane.
// Use simulation seconds, independently of the rate of the solar clock.
export function lampState() {
  return {
    speed: null,
    hold: 0,
    brake: false,
    room: Infinity,
    side: 0,
    phase: 0,
    flash: 0,
    departure: 0,
    shift: 0,
    yieldTime: 0,
  }
}

export function updateLamps(state, dt, speed, room, manualBrake, side) {
  state.room = room
  if (dt <= 0) return
  // Ignore gentle engine braking on the manually driven BST.
  const slowing = state.speed !== null && state.speed - speed > 0.65 * dt
  state.speed = speed
  state.hold = slowing || speed < 0.1 || manualBrake ? 0.18 : Math.max(0, state.hold - dt)
  state.brake = state.hold > 0
  state.phase = side && side === state.side ? (state.phase + dt) % (2 / 3) : 0
  state.side = side
  state.flash = state.phase < 1 / 3 ? side : 0
}

// Announce departure while closing the doors. Clear the signal after
// pulling away, even when departure was delayed by a queue.
export function stopSignal(state, distance, stopped, closing, travel) {
  if (stopped) {
    state.departure = closing ? 15 : 0
    return closing ? 1 : 0
  }
  state.departure = Math.max(0, state.departure - travel)
  return state.departure ? 1 : distance >= 0 && distance < 32 ? -1 : 0
}

// Small in-lane movement only. Leave the lane ID used by the queue intact.
export function yieldSignal(state, dt, travel, emergency, limit) {
  state.yieldTime = emergency ? 1.2 : Math.max(0, state.yieldTime - dt)
  const target = state.yieldTime ? limit : 0
  const delta = target - state.shift
  if (!delta) return 0
  const side = delta > 0 ? -1 : 1
  const moving = state.shift > 0 && state.shift < limit
  if (state.side === side && (state.phase >= 0.2 || moving)) {
    const step = Math.min(travel * 0.04, dt * 0.32)
    state.shift = Math.abs(delta) <= step ? target : state.shift - side * step
  }
  return side
}

export function runningLights(elevation, rain, bike) {
  const t = Math.max(0, Math.min(1, elevation / 10))
  return Math.max(1 - t * t * (3 - 2 * t), rain ? 0.78 : bike ? 0.28 : 0)
}
