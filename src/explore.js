import { wonogiriArea } from './wonogiri-layout.mjs'
import { southArea } from './sukoharjo-layout.mjs'
import { kartasuraArea } from './kartasura-layout.mjs'
import { heritageHint, inHeritage } from './heritage-layout.mjs'
import { inPasar, pasarHint } from './pasar-layout.mjs'
import { inCity, palaceArea, palaceLocal } from './map.mjs'
import { Box3 } from 'three'
import { cameraReach, followDistance } from './camera.mjs'
import { traveller } from './avatar'
import { clearance, exitPoint, footRadius as radius, stride } from './foot.mjs'
import { vehicle, fleet, modelling } from './vehicles'

const { sin, cos, hypot } = Math
const distance = (x, z, p) => hypot(p[0] - x, p[1] - z)
const closest = (list, dist) => list.reduce((a, b) => (dist(a) < dist(b) ? a : b))
const curb = -6.98

export function explore(scene, world, train, traffic, trips, soft) {
  const line = train.motion
  const avatar = traveller(scene)
  const follow = followDistance()
  const arrow = modelling.label(scene, 'PERON', 0, 0, 0, 1.18, 0.353, '#123c40', '#ffdf73')
  arrow.visible = arrow.castShadow = false
  // A separate rank at the curb leaves the existing becak driver jobs intact.
  const ranks = trips.points.map((point) => {
    const npc = vehicle(9)
    const start = point.X + 6
    const cab = {
      ...npc,
      point,
      start,
      X: start,
      half: 1.49,
      offset: curb,
      spd: 3.95,
      rank: true,
      returnIn: 0,
    }
    scene.add(npc.g)
    if (soft) npc.g.traverse((o) => (o.castShadow = false))
    traffic.push(cab)
    return cab
  })
  const state = {
    avatar,
    active: false,
    guide: null,
    free,
    transition: null,
    begin,
    advance,
    parked: null,
    taxi: null,
    first: false,
    stepDistance: 0,
    travel: 0,
    ranks,
    platform,
    position,
    walk,
    draw,
    action,
    park,
    unpark,
    ride,
    finish,
    exit,
  }
  // Keep simulation coordinates on the safe side of the door while the
  // visible character leans, steps over the sill and straightens up.
  function begin(x, z, vehicle, done = null) {
    const dx = vehicle.x - x,
      dz = vehicle.z - z
    const d = Math.max(0.001, hypot(dx, dz))
    const length = Math.min(1.24, d, clearance(vehicle, x, z) + 0.13)
    state.first = false
    state.transition = { dx: (dx * length) / d, dz: (dz * length) / d, t: 0, done }
  }
  function advance(dt) {
    const tr = state.transition
    if (!tr) return
    tr.t = Math.min(1, tr.t + dt / 0.56)
    if (tr.t === 1) {
      state.transition = null
      tr.done?.()
    }
  }
  function platform(x, z) {
    return closest(train.platforms, (p) => distance(x, z, p.center))
  }
  function nearestRank(x, z) {
    return closest(ranks, (r) => (r.returnIn ? Infinity : distance(x, z, world.mainAt(r.X, curb))))
  }
  function position(car) {
    if (car.branch || car.depart || car.change) {
      const { x, z } = car.g.position
      return { x, z, angle: car.g.rotation.y, half: car.half, width: car.half < 1 ? 0.42 : 1 }
    }
    const [x, z, a, b] = world.mainAt(car.X, car.offset)
    return {
      x,
      z,
      angle: Math.atan2(-a, -b),
      half: car.half,
      width: car.parts?.cab ? 0.76 : car.stops ? 1.22 : car.half < 1 ? 0.42 : 1,
    }
  }
  function park(id, x, z, angle, model, parts) {
    state.parked = { x, z, angle, half: fleet[id][3], width: fleet[id][4], model, parts }
    model.rotation.set(0, angle, 0)
    model.position.set(x, 0.036, z)
    model.visible = true
    if (parts.rider) parts.rider.visible = false
    // Read once after parking, including the tank and roof equipment.
    state.parked.roof = new Box3().setFromObject(model).max.y
  }
  function unpark() {
    state.transition = null
    state.parked = null
    state.active = false
    avatar.g.visible = arrow.visible = false
  }
  function free(x, z, height = 0) {
    if (!inCity(x, z)) return false
    const p = platform(x, z).sample(x, z)
    if (Math.abs(p.height - height) > 0.205 || p.furniture) return false
    if (p.deck || p.steps) return p.side > 1.88 && p.side < 4.95
    if (world.market.occupied(x, z, radius) || world.warung.occupied(x, z, radius)) return false
    if (world.furniture.blocked(x, z, radius) || world.nearPeople?.(x, z, radius)) return false
    if (line.blocks(x, z, radius) || world.blocked(x, z, radius)) return false
    if (state.parked && clearance(state.parked, x, z) < radius) return false
    if (
      traffic.some(
        (c) => !c.returnIn && (c.depart || Math.abs(c.X - x) < 12) && clearance(position(c), x, z) < radius,
      )
    )
      return false
    return !world.lights.crossings.some((c) => c.blocks(x, z, radius))
  }
  function exit(vehicle, curbFirst = !!state.taxi) {
    return exitPoint(vehicle, (x, z) => free(x, z), curbFirst)
  }
  function walk(dt, x, z, angle, yaw, w, d, run) {
    const [dx, dz] = stride(w, d, yaw, run)
    const u = x + dx * dt,
      v = z + dz * dt
    const p = platform(x, z)
    const height = p.sample(x, z).height
    let nx = x,
      nz = z
    if ((dx || dz) && free(u, v, height)) {
      nx = u
      nz = v
    } else if (dx || dz) {
      // Slide along the edge of a platform, even on the diagonal Solo track.
      const f = p.sample(u, v)
      if (f.height || height) {
        const here = p.sample(x, z)
        for (const q of [p.at(f.back, here.side), p.at(here.back, f.side)]) {
          if (distance(x, z, q) > 0.0001 && free(...q, height)) {
            ;[nx, nz] = q
            break
          }
        }
      } else if (world.market.inside(x, z) || world.warung.inside(x, z)) {
        // Slide parallel to the counter instead of drifting along a world axis.
        const shop = world.market.inside(x, z) ? world.market : world.warung
        const [a, b] = shop.local(x, z)
        const [across, depth] = shop.local(u, v)
        for (const q of [shop.at(across, b), shop.at(a, depth)]) {
          if (distance(x, z, q) > .0001 && free(...q, height)) {
            ;[nx, nz] = q
            break
          }
        }
      } else if (dx && free(u, z, height)) nx = u
      else if (dz && free(x, v, height)) nz = v
    }
    const length = hypot(nx - x, nz - z)
    state.travel += length
    state.stepDistance += length
    const turn = Math.atan2(-dx, -dz) - angle
    if (dx || dz) angle += Math.atan2(sin(turn), cos(turn)) * (1 - Math.exp(-19 * dt))
    return [nx, nz, angle, dt ? length / dt : 0]
  }
  function action(x, z) {
    const meal = world.market.action(x, z) ?? world.warung.action(x, z)
    if (meal && !meal.hint) return meal
    const p = platform(x, z),
      s = p.sample(x, z)
    if (s.deck) {
      const key = line.plans[train.preferredLine]?.includes(s.station) ? train.preferredLine
        : line.stations.includes(s.station) ? line.route : s.station === line.plans.back[0] ? 'back'
        : s.station.outline ? 'out' : 'city'
      if (s.station === line.plans[key].at(-1))
        return { label: 'Pilih peron keberangkatan', type: 'terminal' }
      if (key !== line.route) return {label: 'Tunggu • ' + line.plans[key].at(-1).name, type:'wait', station:s.station, key}
      if (line.current === s.station && line.closing) return { label: 'Kereta berangkat…' }
      if (line.current !== s.station) {
        if (line.next === s.station && line.remaining < 60)
          return { label: 'Kereta mendekat • ' + Math.ceil(line.remaining) + ' m' }
        return { label: 'Tunggu kereta', type: 'wait', station: s.station }
      }
      if (!line.canLeave) return { label: 'Pintu membuka…' }
      if (s.nearDoor)
        return { label: 'Naik Batara Kresna', type: 'train', station: s.station, door: s.door }
      return { label: 'Dekati pintu • ' + Math.ceil(distance(x, z, s.target)) + ' m' }
    }
    const cab = nearestRank(x, z)
    if (!cab.returnIn && clearance(position(cab), x, z) < 1.7)
      return { label: 'Naik becak → ' + cab.point.end, type: 'cab', cab }
    const boarding = world.busAction?.(x, z)
    // The end of a parked car can be within reach of the other, open door.
    if (!boarding?.atDoor && state.parked && clearance(state.parked, x, z) < 1.59) return { type: 'enter' }
    if (boarding) return boarding
    if (meal) return meal
    const stopDist = distance(x, z, s.target)
    if (stopDist < 36)
      return { hint: true, label: 'Tangga ' + s.station.name + ' • ' + Math.ceil(stopDist) + ' m' }
    const site = kartasuraArea(x,z) || southArea(x,z) || wonogiriArea(x,z)
    if (!state.guide && site) {
      const [u,v] = site.local(x,z)
      const inside = site.id === 'pasarKartasura' && Math.abs(u)<4 && v < -6
      return {hint:true, label:inside ? 'Los Pasar Kartasura' : site.name + ' • ' + Math.ceil(Math.hypot(u,v)) + ' m'}
    }
    if (!state.guide && inHeritage(x,z)) return {hint: true, label: heritageHint(x,z)}
    if (!state.guide && inPasar(x,z)) return {hint: true, label: pasarHint(x,z)}
    const area = !state.guide && palaceArea(x,z)
    if (area) {
      const [u,v] = palaceLocal(x,z)
      const [name,a,b] = area.id === 'keraton'
        ? (v < -111 ? ['Pagelaran',74,-174] : ['Kori Kamandungan Lor',74,38])
        : area.id === 'alunUtara'
          ? (v > -255 ? ['Pagelaran',74,-174] : ['Beringin kembar',74,-311])
          : (v > 645 ? ['Gapura Gading',45,710] : ['Beringin kembar',45,583])
      const metres = Math.round(hypot(u-a,v-b))
      return {hint: true, label: metres <= 6 ? name : name + ' • ' + metres + ' m'}
    }
    return { hint: true, label: 'Dekati kendaraan atau peron' }
  }
  function ride(cab) {
    state.taxi = cab
    state.active = false
    arrow.visible = false
    cab.parts.cab.add(avatar.g)
    avatar.g.scale.setScalar(0.926)
    avatar.g.position.set(0, 0.054, -0.536)
    avatar.g.rotation.set(0, 0, 0)
    avatar.pose(0, 0, 0, true)
    avatar.g.visible = true
  }
  function finish() {
    state.taxi.returnIn = 18
    state.taxi = null
    scene.add(avatar.g)
    avatar.g.scale.setScalar(1)
  }
  function draw(cam, x, z, angle, yaw, pitch, zoom, speed, time) {
    const { parked, taxi, first, active } = state
    if (parked) {
      // Garage previews temporarily borrow the same model.
      parked.model.position.set(parked.x, 0.036, parked.z)
      parked.model.rotation.set(0, parked.angle, 0)
      parked.model.visible = hypot(x - parked.x, z - parked.z) < 245
      if (parked.parts.rider) parked.parts.rider.visible = false
    }
    arrow.visible = false
    avatar.g.visible = (active || !!taxi) && !first
    if (!active && !taxi) return
    const p = platform(x, z).sample(x, z)
    const y = taxi ? 0 : p.height + 0.045
    if (active) {
      avatar.g.position.set(x, y, z)
      avatar.g.rotation.set(0, angle, 0)
      const tr = state.transition
      let lean = 0
      if (tr) {
        const t = tr.t * tr.t * (3 - 2 * tr.t)
        const offset = tr.done ? t : 1 - t
        lean = Math.sin(Math.PI * tr.t)
        avatar.g.position.x += tr.dx * offset
        avatar.g.position.z += tr.dz * offset
        avatar.g.position.y += 0.105 * offset
        const facing = Math.atan2(-tr.dx, -tr.dz)
        avatar.g.rotation.y += Math.atan2(sin(facing - angle), cos(facing - angle)) * offset
      }
      avatar.pose(speed, state.travel, time, false, lean)
      state.travel = 0
      const [u, v] = p.target
      if (
        !state.guide && !world.warung.near(x, z, 10) && !world.market.near(x, z, 10) &&
        ((!p.deck && distance(x, z, p.target) < 40) ||
          (p.deck && !p.nearDoor && line.current === p.station))
      ) {
        arrow.visible = true
        arrow.position.set(u, p.deck ? 2.4 : 1.82 + 0.07 * Math.sin(time * 3), v)
      }
    }
    if (first) {
      cam.position.set(x, y + 1.63, z)
      if (taxi) cam.position.set(x - sin(angle) * 0.69, 1.42, z - cos(angle) * 0.69)
      cam.rotation.set(0.18 - pitch, yaw, 0, 'YXZ')
    } else {
      const length = (taxi ? 5.5 : p.deck ? 2.62 : 3.85) * zoom
      const target = y + (taxi ? 1.16 : 1.14)
      const rise = Math.min((p.deck || p.steps ? 4.26 : 10) - target, 0.52 + pitch * length)
      const reach = cameraReach(
        world,
        x,
        target,
        z,
        sin(yaw) * length,
        rise,
        cos(yaw) * length,
        (u, h, v) => line.blocks(u, v, 0.14) || (parked && h < parked.roof + 0.155 && clearance(parked, u, v) < 0.155),
      )
      const d = follow(x, z, time, length * reach)
      if (d < 1) {
        avatar.g.visible = false
        cam.position.set(x, y + 1.63, z)
        cam.rotation.set(0.18 - pitch, yaw, 0, 'YXZ')
        return
      }
      cam.position.set(x + sin(yaw) * d, target + (rise * d) / length, z + cos(yaw) * d)
      cam.lookAt(x, target, z)
    }
    if (arrow.visible) arrow.lookAt(cam.position)
  }
  return state
}
