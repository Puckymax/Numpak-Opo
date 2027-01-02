import { visitorU } from './warung.mjs'
import { counterPose } from './warung-poses.mjs'
import { kawungShirts } from './kawung'
import { nguter, pasarKota, terminalGiri, giriKrida } from './wonogiri-layout.mjs'
import { mall, pasar as pasarSelatan, alun } from './sukoharjo-layout.mjs'
import { pasar as pasarBarat, terminal, petilasan } from './kartasura-layout.mjs'
import { heritagePoint, heritageAxis } from './heritage-layout.mjs'
import { pasarPoint, pasarAxis, pasarCarts, counters } from './pasar-layout.mjs'
import { vendors, benches as palaceBenches, promenades } from './keraton-layout.mjs'
import { seatRows, walkingLanes } from './balapan-layout.mjs'
import { runnerAt } from './manahan-track.mjs'
import { palaceAxis, palacePoint, balapanPoint, balapanAxis, stadiumPoint, stadiumAxis } from './map.mjs'
import { atPlatform } from './transit-sim.mjs'
import * as T from 'three'

// Tread, converse, serve or wait. Bodies, printed shirts and ground shadows share batches.
// Person local X points forward, Y up and Z to the right.
export function neighbourhood(scene, world) {
  const { mainAt, benches, stalls, stops } = world
  const people = []
  const add = (X, S, job, yaw = 0, speed = 0) => {
    const id = people.length
    people.push({ id, X, S, job, yaw, speed, scale: 0.93 + 0.095 * (0.5 + 0.5 * Math.sin(id * 123)) })
  }
  for (const [i, X] of stalls.entries()) {
    // Keep three IDs per cart. Customers stay out of both walking streams.
    const pour = [0, 2, 4, 6].includes(i)
    add(X, -14.05, pour ? 'stir' : 'pack', Math.PI / 2)
    add(X - 0.64, -12.14, ['order', 'screen', 'sip'][i % 3], -1.19)
    add(X + 0.66, -12.11, pour ? 'sip' : i % 2 ? 'taste' : 'order', -2.03)
  }
  const atCounter = people.length
  for (const [X, S] of stops) {
    const yaw = (-Math.sign(S) * Math.PI) / 2
    add(X - 1, S, 'sit', yaw)
    add(X + 1, S, 'phone', yaw)
    add(X + 2.24, S, 'talk', yaw + 0.3)
  }
  for (let i = 1; i < benches.length; i += 3) {
    add(benches[i] - 0.32, benches[i] < -820 ? 12.83 : 10.28, 'sit', -1.12)
    add(benches[i] + 0.41, benches[i] < -820 ? 12.83 : 10.28, 'phone', -2.01)
  }
  // Short local routes stay on one block. Keep opposite flows on separate tracks.
  for (let X = -1055; X < 930; X += 38) {
    for (const side of [-1, 1]) {
      const n = people.length,
        run = n % 7 === 2
      add(
        // End each walking loop before the active side streets.
        side < 0 && X === 237 ? 235 : X === 199 ? 188 : side < 0 && X === 351 ? 329 : X + side * 7,
        side < 0 ? -10.54 : X < -800 ? 13.55 : 11.37,
        run ? 'run' : 'walk',
        0,
        run ? 2.45 : 1.22 + 0.17 * Math.sin(n),
      )
    }
  }
  add(162, -10.54, 'walk', 0, 1.25)
  add(155, 11.14, 'walk', 0, 1.31)
  add(181, -11.39, 'run', 0, 2.33)
  add(-734, 10.98, 'walk', 0, 1.09)
  for (const crossing of world.lights.crossings) {
    for (const walker of crossing.walkers) {
      add(crossing.X, 0, 'cross')
      Object.assign(people.at(-1), { crossing, walker })
    }
  }
  for (const walker of world.lights.branch.walkers) {
    add(212, 0, 'cross')
    Object.assign(people.at(-1), { crossing: world.lights.branch, walker })
  }
  // Add station passengers last so the avenue keeps the same IDs, gait and clothing.
  const station = (x, z, job, yaw, speed = 0) => {
    add(x, z, job, yaw, speed)
    people.at(-1).balapan = true
  }
  for (const x of seatRows) {
    station(x - .64, -36, 'sit', Math.PI / 2)
    station(x + .64, -36, 'phone', Math.PI / 2)
  }
  for (const { centres, z, speed } of walkingLanes)
    for (const x of centres) station(x, z, 'walk', 0, speed)
  // Leave an unobstructed strip along platform 1 and the central exit.
  for (const x of [-15, -9, 7, 10]) station(x, -24.36, 'talk', -Math.PI / 2)
  for (const x of [-16, -8, 8]) {
    station(x, 3.1, 'talk', 0)
    station(x + 1.1, 3.1, 'talk', Math.PI)
  }
  for (const side of [-1, 1]) {
    station(side * 2.7, -6, 'talk', side < 0 ? Math.PI : 0)
    station(side * 2.7, -11, 'talk', side < 0 ? Math.PI : 0)
    station(side * 3, 5.4, 'talk', side < 0 ? 0 : Math.PI)
  }
  // Keep the centre aisle and both car exits clear. Runners each have a lane.
  function visitor(x, z, job, yaw, speed = 0, lane = 0) {
    add(x, z, job, yaw, speed)
    Object.assign(people.at(-1), { manahan: true, lane })
  }
  for (let lane = 1; lane <= 8; lane++)
    visitor(lane * 53, 0, 'run', 0, 2.4 + (lane % 4) * .35, lane)
  for (const side of [-1, 1]) {
    visitor(10 * side, 126, 'talk', side < 0 ? 0 : Math.PI)
    visitor(8.9 * side, 126, 'talk', side < 0 ? Math.PI : 0)
    visitor(34 * side, 141, 'walk', 0, 1.16)
    visitor(14 * side, 133, 'sit', Math.PI / 2)
    visitor(14.9 * side, 133, 'phone', Math.PI / 2)
    visitor(32 * side, 18, 'talk', side > 0 ? Math.PI : 0)
    visitor(32 * side, -7, 'talk', side > 0 ? Math.PI : 0)
  }
  const palaceVisitor = (...args) => {
    add(...args)
    people.at(-1).palace = true
  }
  for (const [x,z,dir] of vendors) {
    palaceVisitor(x+.38,z+dir*.91,'serve',-dir*Math.PI/2)
    palaceVisitor(x-.64,z-dir*1.13,'talk',dir*1.31)
    palaceVisitor(x+.58,z-dir*1.38,'eat',dir*1.89)
  }
  for (const [x,z] of palaceBenches) {
    palaceVisitor(x-.5,z,'sit',Math.PI/2)
    palaceVisitor(x+.4,z,'phone',Math.PI/2)
  }
  for (const [i, [x,z]] of promenades.entries()) palaceVisitor(x,z,'walk',0,1.04 + (i%6)*.064)
  const shopper = (...args) => {
    add(...args)
    people.at(-1).pasar = true
  }
  for (const [x,z] of pasarCarts) {
    shopper(x-.35,z-1,'serve',Math.PI/2)
    shopper(x-.66,z+1.2,'talk',-1.24)
    shopper(x+.53,z+1.14,'eat',-1.72)
  }
  for (const { side, z, menu } of counters) {
    shopper(side*4.38,z+Math.sin(menu*5)*1.27,'serve',side>0?Math.PI:0)
    shopper(side*2.04,z+Math.cos(menu*3.8)*1.14,menu%3?'talk':'eat',side>0?0:Math.PI)
  }
  for (const side of [-1,1]) {
    shopper(side*1.14,-64,'walk',0,1.09)
    shopper(side*7.3,-63,'walk',0,1.23)
    shopper(side*6.25,-68,'walk',0,1.04)
    shopper(side*4.34,-36,'phone',side>0?2.43:.36)
    shopper(side*6.8,-29.86,'talk',side>0?2.96:.2)
  }
  for (const [x,z,job,yaw,speed] of [
    [-4,24,'walk',0,1.15], [4.6,23,'walk',0,1.02], [5.7,44,'walk',0,1.22],
    [-8.2,15,'talk',.5], [-7.2,15.3,'talk',3.46], [7,6,'talk',2], [6.3,7,'talk',-1],
    [7.6,21,'talk',.1], [13.4,35,'eat',3], [-8,43,'talk',.3], [-7,43,'talk',3.52],
  ]) {
    add(x,z,job,yaw,speed)
    people.at(-1).heritage = true
  }
  function placeVisitor(place, ...args) {
    add(...args)
    people.at(-1).place = place
  }
  for (const s of [-1,1]) {
    for (let j=0;j<8;j++) {
      placeVisitor(pasarBarat,s*2.69,-8-j*6.1,'talk',s<0?Math.PI:0)
      placeVisitor(pasarBarat,s*(8.4+j*4.39),-.53,'serve',Math.PI/2)
    }
    placeVisitor(pasarBarat,s*1.76,-25,'walk',0,1.06+s*.09)
    placeVisitor(terminal,s*6,23,'talk',s>0?Math.PI:0)
    placeVisitor(terminal,s*6.95,23.3,'talk',s<0?Math.PI:0)
    placeVisitor(petilasan,s*6.5,6,'talk',s<0?Math.PI:0)
  }
  for (const x of [-12,12,19]) {
    placeVisitor(pasarBarat,x-.25,7.14,'serve',Math.PI/2)
    placeVisitor(pasarBarat,x+.41,9.18,'eat',-Math.PI/2)
  }
  for (const s of [-1,1]) {
    placeVisitor(alun,s*2,-46,'walk',0,1.31+s*.07)
    placeVisitor(alun,s*16,-6,'talk',0)
    placeVisitor(alun,s*16+1,-6,'talk',Math.PI)
    placeVisitor(mall,s*6,10,'talk',0)
    placeVisitor(mall,s*6+1,10,'talk',Math.PI)
    placeVisitor(pasarSelatan,s*1.75,-17,'walk',0,1.12)
    for(let j=0;j<5;j++) placeVisitor(pasarSelatan,s*3.3,-4-6*j,'talk',s<0?Math.PI:0)
  }
  for (const s of [-1,1]) {
    for (const site of [nguter,pasarKota]) {
      placeVisitor(site,s*1.5,-18,'walk',0,1.06+s*.1)
      for (let j=0;j<5;j++) placeVisitor(site,s*3.05,-4-j*6,'talk',s<0?Math.PI:0)
    }
    placeVisitor(terminalGiri,s*4.8,-6,'talk',0)
    placeVisitor(terminalGiri,s*4.8+1,-6,'talk',Math.PI)
    placeVisitor(terminalGiri,s*2.4,16,'walk',0,1.08+s*.08)
    placeVisitor(giriKrida,s*1.7,-36,'walk',0,1.44+s*.06)
    placeVisitor(giriKrida,s*8,-8,'talk',0)
    placeVisitor(giriKrida,s*8+1,-8,'talk',Math.PI)
  }
  const shop = { ...world.warung, axis: [world.warung.a, world.warung.b] }
  placeVisitor(shop, 0, 7.08, 'stir', Math.PI / 2)
  for (const s of [-1, 1]) placeVisitor(shop, 3.32 * s, 2.71, s < 0 ? 'sit' : 'phone', Math.PI / 2)
  placeVisitor(shop, visitorU, 0, 'walk', -Math.PI / 2)
  const market = world.market
  placeVisitor(market, 3.1, .71, 'serve', -Math.PI/2)
  for (const [i] of market.visitors.entries()) placeVisitor(market, i, 0, 'shopper')
  for (const [u,d,theta] of world.spbu.staff) placeVisitor(world.spbu,u,d,'serve',theta)
  const fabric = [
    0xae4132, 0xe2b346, 0x497674, 0x263c55, 0xe2d5bb, 0x297d52, 0x842f3d, 0x35414c, 0x6286a2, 0xd17b41,
    0x51405c,
  ]
  const cloth = new T.MeshLambertMaterial()
  const closePeople = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), cloth, 2304)
  const farPeople = new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), cloth, 2304)
  const shirts = kawungShirts()
  // Rounded, slightly tapered trouser legs instead of pinched joints.
  // Six rings of eight vertices, shared by thighs and calves.
  const trousers = new T.InstancedMesh(
    new T.LatheGeometry(
      [
        [0, -1],
        [0.96, -0.86],
        [1, -0.53],
        [0.86, 0.76],
        [0.79, 0.92],
        [0, 1],
      ].map((p) => new T.Vector2(...p)),
      8,
    ),
    cloth,
    4 * 80,
  )
  world.peopleMaterials = [cloth, shirts.material]
  let sphere
  const shadows = new T.InstancedMesh(
    new T.CircleGeometry(1, 12),
    new T.MeshBasicMaterial({ color: 0x241b17, transparent: true, opacity: 0.34, depthWrite: false }),
    80,
  )
  for (const mesh of [closePeople, farPeople, shirts, trousers, shadows]) {
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
  }
  closePeople.receiveShadow = farPeople.receiveShadow = shirts.receiveShadow = trousers.receiveShadow = true
  const col = new T.Color(),
    base = new T.Matrix4(),
    m = new T.Matrix4(),
    pos = new T.Vector3(),
    scale = new T.Vector3(),
    rot = new T.Quaternion(),
    axis = new T.Vector3(0, 1, 0),
    dir = new T.Vector3()
  function shape(c, x, y, z, rx, ry, rz, q) {
    m.compose(pos.set(x, y, z), q || rot.identity(), scale.set(rx, ry, rz)).premultiply(base)
    sphere.setMatrixAt(sphere.count, m)
    sphere.setColorAt(sphere.count++, col.set(c))
  }
  function limb(c, x, y, z, u, v, w, r) {
    dir.set(u - x, v - y, w - z)
    const h = dir.length() * 0.5
    shape(
      c,
      (x + u) / 2,
      (y + v) / 2,
      (z + w) / 2,
      r,
      h + 0.033,
      r,
      rot.setFromUnitVectors(axis, dir.normalize()),
    )
  }
  function tote(x, y, z) {
    for (const dx of [-0.093, 0.093]) limb(0x693e23, x, y, z, x + dx, y - 0.156, z, 0.012)
    shape(0xd5a359, x, y - 0.26, z, 0.164, 0.177, 0.084)
    shape(0x8b4d2b, x, y - 0.336, z, 0.154, 0.087, 0.081)
  }
  const nearby = []
  world.nearPeople = (x, z, r) => nearby.some(([u, v]) => (u - x) ** 2 + (v - z) ** 2 < (r + 0.214) ** 2)
  const frustum = new T.Frustum()
  const clip = new T.Matrix4()
  const bounds = new T.Sphere(new T.Vector3(), 1.65)
  return (time, cx, cz, camera) => {
    if (camera) {
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(
        clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      )
    }
    nearby.length = 0
    closePeople.count = farPeople.count = shadows.count = shirts.count = trousers.count = 0
    for (const {
      id,
      X,
      S,
      job,
      yaw,
      speed,
      scale: size,
      crossing,
      walker,
      balapan,
      manahan,
      palace,
      pasar,
      heritage,
      place,
      lane,
    } of people) {
      if (
        place
          ? Math.abs(cz - place.z) > 240
          : heritage
            ? cx > -6950 || cz > -1470
            : pasar
              ? cx < 1150 || cz > 80 || cz < -260
              : palace
                ? cz < 250 || cx < 380 || cx > 1220
                : manahan
                  ? cx > -1200 || cz > -1200
                  : balapan
                    ? cz > -1290
                    : Math.abs(cx - X) > 124
      )
        continue
      if (place === shop && !shop.near(cx, cz, 32)) continue
      if (place === world.spbu && !place.near(cx,cz,62)) continue
      if (place === market && !market.near(cx, cz, 30)) continue
      const visit = job === 'shopper' ? market.visitors[X] : place === shop && job === 'walk' ? world.warung.visitor : null
      const run = job === 'run',
        sit = job === 'sit' || job === 'phone',
        talk = job === 'talk' || job === 'serve'
      const t = time * speed + (X === 155 || X === 162 || X === 181 || X === -734 ? 0 : id * 7)
      const travel = (t + 16) % 64
      const x0 = X + (speed ? (travel < 32 ? travel - 16 : 48 - travel) : 0)
      if (
        !place &&
        !heritage &&
        !pasar &&
        !palace &&
        !manahan &&
        !balapan &&
        !walker &&
        S > 0 &&
        atPlatform(x0)
      )
        continue
      const [x, z, a, b] = lane
        ? runnerAt(lane, X + time * speed)
        : place && speed
          ? [...place.at(X, S + x0 - X), -place.axis[1], place.axis[0]]
          : place
            ? [...place.at(visit?.u ?? X, visit?.d ?? S), ...place.axis]
            : heritage && speed
              ? [...heritagePoint(X, S + x0 - X), -heritageAxis[1], heritageAxis[0]]
              : heritage
                ? [...heritagePoint(X, S), ...heritageAxis]
                : pasar && speed
                  ? [...pasarPoint(X, S + x0 - X), -pasarAxis[1], pasarAxis[0]]
                  : pasar
                    ? [...pasarPoint(X, S), ...pasarAxis]
                    : palace
                      ? [...palacePoint(x0, S), ...palaceAxis]
                      : manahan
                        ? [...stadiumPoint(x0, S), ...stadiumAxis]
                        : balapan
                          ? [...balapanPoint(x0, S), ...balapanAxis]
                          : walker
                            ? crossing.at(walker.d, walker.s)
                            : mainAt(x0, S)
      const distance2 = (cx - x) ** 2 + (cz - z) ** 2
      if (distance2 > 10000) continue
      if (!walker && !visit && Math.abs(x - cx) < 35) nearby.push([x, z])
      if (shadows.count >= shadows.instanceMatrix.count) continue
      sphere = distance2 < 16 * 16 ? closePeople : farPeople
      if (sphere.count > sphere.instanceMatrix.count - 72) continue
      // Keep off-screen pedestrians in the proximity test, but skip posing them.
      if (camera) {
        bounds.center.set(x, 1, z)
        if (!frustum.intersectsSphere(bounds)) continue
      }
      const turn =
        speed && !lane
          ? Math.PI * (T.MathUtils.smoothstep(travel, 31.45, 32.55) + T.MathUtils.smoothstep(travel, 63, 64))
          : 0
      const theta = Math.atan2(b, a) + yaw + turn + (visit?.turn ?? 0) + (walker ? (walker.dir * Math.PI) / 2 : 0)
      const moving = visit?.walk || speed || walker?.walking
      const phase = visit ? visit.phase : walker ? walker.s * 4.86 : t * (run ? 3.91 : 4.86),
        swing = moving ? Math.sin(phase) : 0
      const idle = Math.sin(time * 3 + id)
      // The station paving is above the ballast. Keep shoes and contact
      // shadows above it, including the raised markings at the edge.
      const floor = balapan && S <= -23.8 ? 0.06 : 0.035
      base.makeRotationY(-theta).scale(scale.setScalar(size)).setPosition(x, floor, z)
      m.makeRotationX(-Math.PI / 2)
        .scale(scale.set(0.38, 0.215, 1))
        .setPosition(x + 0.09, floor + 0.007, z + 0.07)
      shadows.setMatrixAt(shadows.count++, m)
      const skin = [0xc48660, 0x9d5e3f, 0xd1a076, 0xb77551][id % 4],
        hair = [0x231d1b, 0x2e211a, 0x191819, 0x403329][id % 4]
      const vendor = job === 'stir' || job === 'pack'
      const uniform = place === world.spbu
      const batik = !uniform && !run && !vendor && (id < atCounter ? id % 3 === 2 : id % 4 === 1)
      const printed = batik && sphere === closePeople
      const veil = [0xd9b79c, 0x923c51, 0x417675, 0xc68c4f, 0x495774][Math.floor(id / 5) % 5]
      const shirt = uniform ? 0xdd1f26 : batik
          ? [0xc88e54, 0x79a9bb, 0xc56c54][Math.floor(id / 3) % 3]
          : fabric[id % fabric.length],
        pants = [0x25272d, 0x313e50, 0x594838][id % 3],
        scarf = !uniform && !run && id % 5 === 1
      const hip = sit ? 0.627 : 0.91 + (run ? 0.078 : 0.033) * swing * swing,
        lean = run ? 0.13 : vendor ? 0.075 + 0.014 * idle : sit ? 0.062 : 0.026
      const head = hip + 0.657 + 0.009 * idle - (job === 'phone' ? 0.035 : 0)
      const glance = (talk ? 0.032 : 0.01) * Math.sin(time * 1.7 + id)
      for (const side of [-1, 1]) {
        const step = swing * side,
          lift = moving ? Math.max(0, side * Math.cos(phase)) : 0
        const foot = sit ? 0.441 : step * (run ? 0.439 : 0.316),
          level = 0.082 + lift * (run ? 0.347 : 0.144)
        const knee = sit ? 0.433 : foot * 0.52 + lift * 0.235,
          ky = sit ? 0.562 : 0.481 + lift * 0.08
        const k = side * 0.101
        const body = sphere
        if (body === closePeople) sphere = trousers
        limb(pants, 0, hip, k, knee, ky, k, 0.102)
        limb(pants, knee, ky, k, foot, level, k, 0.085)
        sphere = body
        shape(run ? 0xf6e8c4 : hair, foot + 0.053, level, k, 0.148, 0.071, 0.076)
        shape(0xcac1b3, foot + 0.054, level - 0.043, k, 0.139, 0.021, 0.072)
        const l = side * 0.199
        const pose = place === market
          ? job === 'serve' || !moving || side === -1 ? counterPose('order',side,time,id) : null
          : id < atCounter || (place === shop && vendor) ? counterPose(job, side, time, id) : null
        const elbow = pose ? pose[0] * 0.46 : lean - step * 0.178 - (run ? 0.09 : 0),
          ey = hip + (pose ? 0.16 + pose[1] * 0.27 : 0.2)
        const hand = pose
          ? pose[0]
          : sit
            ? job === 'phone'
              ? 0.306
              : 0.366
            : talk
              ? 0.255 + 0.072 * idle
              : job === 'eat'
                ? 0.239 - 0.124 * idle
                : elbow + 0.084 - step * 0.145 + (run ? 0.184 : 0)
        const hy = pose
          ? hip + pose[1]
          : sit
            ? hip + (job === 'phone' ? 0.35 : 0.18)
            : talk
              ? hip + 0.32 + 0.102 * idle
              : job === 'eat'
                ? hip + 0.389 + 0.204 * idle
                : ey + (run ? 0.09 : -0.234) + 0.066 * step * step
        limb(shirt, lean, hip + 0.485, l, elbow, ey, l * 1.19, 0.073)
        const hz = pose ? pose[2] : l * 0.76
        limb(scarf ? shirt : skin, elbow, ey, l * 1.19, hand, hy, hz, 0.052)
        shape(skin, hand, hy, hz, 0.059, 0.069, 0.052)
        if (distance2 < 16 * 16) {
          switch (pose?.[3]) {
            case 'glass':
              shape(0xc66a25, hand - 0.038, hy + 0.014, hz, 0.05, 0.087, 0.05)
              shape(0xffedc7, hand - 0.038, hy + 0.09, hz, 0.056, 0.012, 0.056)
              break
            case 'skewer':
              limb(0xedc288, hand + 0.02, hy - 0.064, hz, hand - 0.046, hy + 0.095, hz - 0.031, 0.008)
              for (let k = 0; k < 3; k++)
                shape(
                  k === 1 ? 0x883d21 : 0xce7735,
                  hand - 0.026 - 0.014 * k,
                  hy + 0.042 + 0.031 * k,
                  hz - 0.022,
                  0.029,
                  0.024,
                  0.026,
                )
              break
            case 'bag':
              if (place !== market || job !== 'serve') tote(hand, hy, hz)
              break
            case 'bowl':
              shape(0xf7e5c7, hand, hy + 0.053, hz, 0.123, 0.065, 0.123)
              shape(0xae632c, hand, hy + 0.096, hz, 0.106, 0.016, 0.106)
              break
            case 'parcel':
              shape(0x697439, hand, hy + 0.031, hz, 0.077, 0.054, 0.066)
              break
            case 'spoon':
              limb(0xc8bdb0, hand, hy + 0.051, hz + 0.067, hand, hip + 0.35, -0.07, 0.012)
              break
            case 'screen':
              shape(0x192938, hand, hy + 0.061, hz, 0.019, 0.088, 0.051)
              shape(0x90c9dc, hand - 0.015, hy + 0.066, hz, 0.009, 0.072, 0.044)
              break
          }
          if (job === 'walk' && id % 4 === 3 && side === 1) tote(hand, hy, 0.304)
        }
      }
      shape(pants, 0, hip, 0, 0.14, 0.129, 0.201)
      if (printed) {
        m.compose(
          pos.set(0, hip, 0),
          rot.setFromAxisAngle(dir.set(0, 0, 1), -lean * 2),
          scale.set(0.171, 1, 0.218),
        ).premultiply(base)
        shirts.setMatrixAt(shirts.count, m)
        shirts.setColorAt(shirts.count++, col.set(shirt))
      } else {
        limb(shirt, 0, hip + 0.054, 0, lean, hip + 0.454, 0, 0.177)
        shape(shirt, lean * 0.5, hip + 0.28, 0, 0.161, 0.304, 0.213)
        shape(shirt, lean, hip + 0.456, 0, 0.135, 0.099, 0.249)
      }
      shape(skin, lean, hip + 0.529, 0, 0.079, 0.119, 0.083)
      shape(skin, lean + 0.037, head, 0, 0.117, 0.15, 0.116)
      shape(scarf ? veil : hair, lean, head + 0.055, 0, 0.134, 0.127, 0.128)
      if (scarf) shape(veil, lean - 0.063, head - 0.061, 0, 0.115, 0.192, 0.165)
      else if (uniform || run || id % 4 === 0) {
        shape(shirt, lean + 0.018, head + 0.11, 0, 0.154, 0.091, 0.139)
        shape(shirt, lean + 0.163, head + 0.082, 0, 0.114, 0.016, 0.132)
      }
      if (distance2 < 16 * 16) {
        if (!scarf && !run && id % 4 !== 0) {
          for (const s of [-1, 1]) shape(hair, lean + 0.045, head + 0.086, s * 0.069, 0.091, 0.068, 0.068)
        }
        if (uniform) {
          shape(0xe6e5da, lean+.146, hip+.34, 0,.035,.026,.2)
          shape(0x2e3852, lean+.16, hip+.27, -.09,.022,.04,.053)
        } else if (vendor || job === 'serve') {
          shape(vendor && id % 2 ? 0x884023 : 0x325e58, lean + 0.129, hip + 0.248, 0, 0.063, 0.23, 0.171)
          shape(0xe3c699, lean + 0.19, hip + 0.199, 0, 0.008, 0.049, 0.088)
        }
        // Small facial and clothing details only occupy instances near the camera.
        shape(skin, lean + 0.151, head - 0.004, 0, 0.025, 0.034, 0.024)
        shape(0x723a32, lean + 0.146, head - 0.048, 0, 0.009, 0.009, 0.031)
        for (const side of [-1, 1]) {
          shape(
            hair,
            lean + 0.145,
            head + 0.023,
            0.044 * side + glance * 0.36,
            0.012,
            Math.sin(time * 2 + id) > 0.997 ? 0.003 : 0.012,
            0.009,
          )
          shape(hair, lean + 0.141, head + 0.046, 0.046 * side, 0.01, 0.008, 0.028)
          if (!scarf) shape(skin, lean + 0.008, head - 0.024, side * 0.115, 0.032, 0.047, 0.023)
          if (!run && !vendor && id % 3 === 0) {
            shape(0x242c34, lean + 0.146, head + 0.021, 0.052 * side, 0.022, 0.033, 0.052)
            limb(
              hair,
              lean + 0.154,
              head + 0.024,
              0.087 * side,
              lean + 0.021,
              head + 0.007,
              0.118 * side,
              0.008,
            )
          }
          if (!run) {
            limb(
              shirt,
              lean + 0.056,
              hip + 0.52,
              0.077 * side,
              lean + 0.128,
              hip + 0.419,
              0.046 * side,
              0.032,
            )
            if (id % 2)
              limb(
                0xf7da9a,
                lean + 0.143,
                hip + 0.38,
                0.119 * side,
                lean + 0.14,
                hip + 0.379,
                0.039 * side,
                0.011,
              )
          }
        }
        if (scarf) shape(veil, lean - 0.055, head - 0.192, 0, 0.147, 0.119, 0.219)
        if (!run && !printed && id % 2 === 0) {
          shape(0x382e24, lean * 0.4, hip + 0.083, 0, 0.166, 0.039, 0.201)
          shape(0xc1ab78, lean * 0.4 + 0.164, hip + 0.083, 0, 0.017, 0.023, 0.038)
        }
      }
      if (job === 'sit') shape(0xd0b694, 0.385, hip + 0.196, 0, 0.06, 0.019, 0.155)
      if (job === 'phone') {
        shape(0x242933, 0.327, hip + 0.365, 0, 0.019, 0.095, 0.056)
        shape(0x8fb6c8, 0.311, hip + 0.367, 0, 0.008, 0.078, 0.047)
      }
      if (job === 'walk' && id % 2 === 0) {
        shape(0x693f24, -0.156, hip + 0.263, 0, 0.12, 0.216, 0.174)
        for (let side of [-1, 1])
          limb(0x6c4931, -0.113, hip + 0.481, 0.119 * side, 0.121, hip + 0.39, 0.14 * side, 0.019)
      }
    }
    // Upload only the visible prefix. A paused frame can pose more than once
    // before drawing, so replace any pending range rather than appending.
    for (const mesh of [closePeople, farPeople, shirts, trousers, shadows]) {
      mesh.visible = mesh.count > 0
      if (!mesh.visible) continue
      for (const buffer of [mesh.instanceMatrix, mesh.instanceColor]) {
        if (!buffer) continue
        buffer.clearUpdateRanges()
        buffer.addUpdateRange(0, mesh.count * buffer.itemSize)
        buffer.needsUpdate = true
      }
    }
  }
}
