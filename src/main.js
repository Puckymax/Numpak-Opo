import { arrivalSlot, danarHadi, innerOccupied, jawaGambir, passingZone } from './passing-zones.mjs'
import { advanceChange, changeRoom, planChange, roadBody, sharesLane } from './lane-change.mjs'
import { trafficDemand } from './density.mjs'
import { arrive, advanceBranch, advanceExit, exitBlocked, follow } from './junction.mjs'
import { burn, fuelMeter, grades, litres, specs } from './fuel.mjs'
import { fuelPanel } from './fuel-panel'
import { lane as pumpLane, entry as pumpEntry } from './spbu.mjs'
import { shopping } from './market-panel'
import { orderMeal } from './warung-panel'
import { weatherControls } from './weather-panel'
import { npcOptics } from './npc-optics'
import { lampState, updateLamps, stopSignal, yieldSignal } from './npc-lamps.mjs'
import { cityLights } from './city-lights'
import { clockLabel } from './solar.mjs'
import { timePanel } from './time-panel'
import { catalog } from './dealer.mjs'
import { showroom } from './showroom'
import { available, soloDay } from './daily.mjs'
import { freightService, roadPose } from './freight.mjs'
import { freightBoard, freightHud } from './freight-job'
import { freightView } from './freight-view'
import { operatorService } from './operator.mjs'
import { operatorBoard, operatorHud } from './operator-job'
import { operatorView } from './operator-view'
import { fireService } from './fire.mjs'
import { fireBoard, fireHud } from './fire-job'
import { fireView } from './fire-view'
import { parkingEntry } from './foot.mjs'
import { courierService } from './courier.mjs'
import { courierBoard } from './courier-job'
import { courierView } from './courier-view'
import { ojekService } from './ojek.mjs'
import { ojekBoard } from './ojek-job'
import { ojekView, orderMarker } from './ojek-view'
import { railJob } from './rail-job'
import { bstJob } from './bst-job'
import { clockText, shiftPay } from './shift.mjs'
import { jobBoard } from './jobs'
import { rupiah } from './economy.mjs'
import { prepareRail, crossingVisuals } from './batara-south'
import batara from './batara-data.json'
import { wonogiriPoint, wonogiriStops, wonogiriShortcut, wonogiriArea } from './wonogiri-layout.mjs'
import { southPoint, southStops, southShortcut, southArea } from './sukoharjo-layout.mjs'
import { drawSouth } from './sukoharjo-map'
import { kartasuraStops, kartasuraArea } from './kartasura-layout.mjs'
import { heritagePoint, heritageAxis, heritageArrival, inHeritage } from './heritage-layout.mjs'
import { inPasar, pasarPoint, pasarAxis, pasarArrival, pasarLocal, westHalls } from './pasar-layout.mjs'
import { palaceAxis, palacePoint, palaceArea, palaceStops } from './map.mjs'
import { atBalapan, onBalapanApron, balapanAxis, balapanPoint, footprint, inCity, inStadium, stadiumAxis, stadiumPoint, stadiumLocal, mapPoint, overview, stationPoint, stationShortcut } from './map.mjs'
import { vehicleShadows } from './mobile-shadows'
import { renderSize } from './resolution.mjs'
import { performanceTest } from './performance.mjs'
import { vehicleCamera } from './camera.mjs'
import { roadMist } from './atmosphere'
import { graphics, lighting, qualities } from './lighting'
import { sunlight } from './shadows'
import { weather } from './weather'
import { transitBus } from './bus'
import {
  busService,
  busStops,
  timetable,
  busLane,
  stopCenter,
  blockedBerth,
  parkingRoom,
  curbPoints,
  nearestDoor,
} from './bus-sim.mjs'
import { ambience, nearestSound, streetSound } from './ambience.mjs'
import { trailDrive } from './trail-motion.mjs'
import { trailIndicator, bebekIndicator, bebekKph, soundscape } from './sfx.mjs'
import { explore } from './explore'
import { transferGuide, busLanding, doorClear, shelterPoint } from './transfer.mjs'
import { doorOffset } from './foot.mjs'
import { coachPitch, service } from './transit-sim.mjs'
import { bataraKresna, stands, becakTraffic, palaceCabs } from './transit'
import { neighbourhood } from './activity'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import * as T from 'three'
import {
  createIcons,
  Fuel,
  Wallet,
  CloudSun,
  BusFront,
  CarFront,
  TrainFront,
  VolumeX,
  Volume2,
  Camera,
  Maximize,
  Pause,
  Keyboard,
  Expand,
  MapPin,
  X,
  ChevronUp,
} from 'lucide'
import { PI, V, sin, cos, clamp, texture, nearest, makeCity } from './world'
import { vehicle, fleet, cityBus } from './vehicles'
const $ = (s) => document.querySelector(s),
  game = $('#game'),
  modal = $('body > dialog'),
  ctx = $('#radar').getContext('2d')
const asset = (file) => window.localAssets?.[file] || 'assets/' + file
const icons = () =>
  createIcons({
    icons: {
      Fuel,
      Wallet,
      CloudSun,
      BusFront,
      CarFront,
      TrainFront,
      VolumeX,
      Volume2,
      Camera,
      Maximize,
      Pause,
      Keyboard,
      Expand,
      MapPin,
      X,
      ChevronUp,
    },
  })
icons()
let messageTimer
function toast(t) {
  clearTimeout(messageTimer)
  $('#notice').textContent = t
  $('#notice').style.opacity = 1
  messageTimer = setTimeout(() => ($('#notice').style.opacity = 0), 2400)
}
async function main() {
  const renderer = new T.WebGLRenderer({ canvas: game, antialias: true, alpha: true })
  const gl = renderer.getContext(),
    dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const soft = dbg && /SwiftShader|llvmpipe|software/i.test(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL))
  const quality = graphics(soft)
  const requestedSize = new URLSearchParams(window.location.search).get('resolution')
  const resolution = ['720p', '1080p'].includes(requestedSize) ? requestedSize : 'auto'
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(55, 1, 0.05, 460),
    loader = new T.TextureLoader()
  const [data, sky, asphalt, shops, foliage, gt, interiors] = await Promise.all([
    fetch(asset('solo.json')).then((r) => r.json()),
    ...['sky', 'road'].map((k) => loader.loadAsync(asset(k + '.jpg'))),
    loader.loadAsync(asset('ruko.webp')),
    loader.loadAsync(asset('trembesi.webp')),
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(asset('gt.glb')),
    loader.loadAsync(asset('etalase.webp')),
    document.fonts.load('32px Jawa'),
  ])
  const assetsReady = performance.now()
  interiors.colorSpace = shops.colorSpace = foliage.colorSpace = T.SRGBColorSpace
  sky.colorSpace = asphalt.colorSpace = T.SRGBColorSpace
  sky.mapping = T.EquirectangularReflectionMapping
  const env = texture(1024, 512, (c) => {
    c.drawImage(sky.image, 0, 0, 1024, 512)
    c.fillStyle = '#393937'
    c.fillRect(0, 256, 1024, 256)
    c.drawImage(
      shops.image,
      0,
      shops.image.height / 2,
      shops.image.width,
      shops.image.height / 4,
      0,
      163,
      1024,
      112,
    )
    for (let i = 0; i < 9; i++) c.drawImage(foliage.image, i * 123 - 44, 121, 174, 151)
    c.fillStyle = '#2b333e80'
    c.fillRect(0, 157, 1024, 135)
  })
  env.mapping = T.EquirectangularReflectionMapping
  scene.fog = new T.FogExp2(0xd6e1e7, 0.00495)
  const hemi = new T.HemisphereLight(0xd7e9ff, 0xeacbaa, 1.48),
    sun = new T.DirectionalLight(0xffeccf, 3.05)
  scene.add(hemi, sun, sun.target)
  sun.castShadow = true
  sun.shadow.mapSize.set(quality.size, quality.size)
  Object.assign(sun.shadow.camera, { left: -59, right: 59, top: 59, bottom: -59, near: 1, far: 240 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00021
  sun.shadow.normalBias = 0.027
  const shadowMode = sunlight(renderer, sun, quality.shadow, quality.mobile)
  const pipeline = lighting(renderer, scene, cam, quality)
  data.roads.push(...data.west.roads, ...data.east.roads, ...data.north.roads, ...data.manahan.roads, ...data.keraton.roads, ...data.pasarGede.roads, ...data.heritage.roads, ...data.kartasura.roads, ...data.sukoharjo.roads, ...data.wonogiri.roads)
  const network = prepareRail(data)
  const world = makeCity(scene, data, asphalt, shops, foliage, interiors, network, quality.mobile || quality.level < 2)
  const showGates = crossingVisuals(scene, network.gates)
  const multisample = pipeline.effects ? pipeline.samples > 0 : gl.getContextAttributes().antialias
  for (const key of ['trees', 'canopy']) world.materials[key].alphaToCoverage = multisample
  const showCabs = palaceCabs(scene, world, soft)
  const activity = neighbourhood(scene, world)
  const vehicles = fleet.map((_, i) => vehicle(i, undefined, false, gt.scene))
  const trips = service(world.mainAt)
  const tank = fuelMeter(trips.account)
  let filling = null, lastDuty, dutyFuel
  const ojek = ojekService(world.mainAt, trips.account)
  const courier = courierService(world.mainAt, trips.account)
  const motorJob = () => courier.current ? courier : ojek.current ? ojek : null
  const orderStatus = () => courier.current ? parcels.status() : orders.status()
  const showOrderMarker = orderMarker(scene, ojek, courier)
  // Keep one passenger and one cargo set. Parenting under the active rider
  // makes them lean with that bike and hides them in first-person view.
  const motorSeat = new T.Group()
  const showCourier = courierView(scene, motorSeat, world, courier, soft)
  const showOjek = ojekView(scene, motorSeat, world.mainAt, ojek, soft)
  const showStands = stands(scene, trips, vehicles[9].parts.cab, soft)
  const train = bataraKresna(scene, network, world.lights.crossings, soft)
  const line = train.motion
  const views = ['Kabin', 'Gerbong', 'Luar', 'Pintu', 'Jendela']
  let railView = 0,
    requestedStop = false
  let id = 0,
    player,
    model,
    x,
    z,
    angle,
    velocity = 0,
    turn = 0,
    mode = 0,
    clock = 0,
    heading = 0,
    location,
    drag = false,
    az = 0,
    el = 0.24,
    zoom = 1,
    free = new V(),
    last = performance.now(),
    prevMap = 0
  let keys = {},
    sound = false,
    sounds,
    siren = false
  const names = ['Kejar', 'Pengemudi', 'Sinematik', 'Bebas']
  const traffic = []
  for (let i = 0; i < 30; i++) {
    let dir = i % 5 === 1 ? -1 : 1
    let bike = i % 3 === 2
    const { g, brake } = vehicle(
      bike ? 1 : 0,
      [0xd6d9d8, 0x313d46, 0xa8292b, 0x314863, 0xefe8d9][i % 5],
      true,
    )
    if (soft) g.traverse((o) => (o.castShadow = false))
    scene.add(g)
    traffic.push({
      g,
      brake,
      lampKind: bike ? 'bike' : 'car',
      half: bike ? 0.95 : 2.17,
      X: i === 1 ? 179 : i === 2 ? 191 : i === 3 ? 219 : -1080 + i * 71,
      offset: dir < 0 ? 1.55 : bike ? -5.35 : -2.05,
      spd: dir * (6 + Math.random() * 5),
    })
  }
  const coach = transitBus(soft)
  const bus = busService({ ...coach, lampKind: 'bst', X: -652, half: 4.18, offset: busLane, spd: 11.11, stops: [] })
  scene.add(coach.g)
  traffic.push(bus.car)
  {
    // The westbound city bus continues to use the opposite-side stops.
    const { g, brake } = cityBus()
    if (soft) g.traverse((o) => (o.castShadow = false))
    scene.add(g)
    const stops = world.stops
      .filter(([, s]) => s > 0)
      .map(([X]) => X)
      .sort((a, b) => b - a)
    traffic.push({
      g,
      brake,
      lampKind: 'bus',
      half: 4.2,
      X: 222,
      offset: 1.55,
      spd: -9.6,
      stops,
      pause: 0,
      served: null,
    })
  }
  becakTraffic(scene, traffic, soft)
  const foot = explore(scene, world, train, traffic, trips, soft)
  const { branch, exit } = world.lights
  // Reuse models and the regular traffic list for lights, sound and collision.
  // Only the approach uses a separate path. Once merged, follow the next BST.
  for (let i = 0; i < 12; i++) {
    const bike = i % 3 !== 0
    const { g, brake } = vehicle(bike ? 1 : 0, [0x314863, 0xa8292b, 0xd6d9d8, 0xefe8d9][i % 4], true)
    if (soft) g.traverse((o) => (o.castShadow = false))
    scene.add(g)
    const car = {
      g,
      brake,
      feeder: true,
      right: i >= 8,
      toTeuku: i < 8 && i % 2 === 0,
      lampKind: bike ? 'bike' : 'car',
      half: bike ? 0.95 : 2.17,
      spd: 7.6 + (i % 4) * 0.69,
      X: 0,
      offset: 0,
      returnIn: 0,
    }
    if (i >= 8) arrive(car, [-32, -48, -65, -90][i - 8])
    else if (i < 3) arrive(car, [-26, -45, -69][i])
    else {
      car.returnIn = 12 + (i - 3) * 17
      g.visible = false
    }
    traffic.push(car)
  }
  const fire = fireService(world.mainAt, trips.account, (u,v) =>
    !world.blocked(u,v,.6) && !world.furniture.blocked(u,v,.6))
  const freight = freightService(trips.account)
  const showFreight = freightView(scene, vehicles)
  const operator = operatorService(trips.account)
  const showOperator = operatorView(scene, vehicles[5].parts)
  const showFire = fireView(scene, fire, foot, soft)
  function fireBlocked() {
    if (fire.current?.phase !== 'fire' || fire.current.refilling || !foot.parked) return false
    const [u,v] = fire.current.job.fire
    return parkingEntry(foot.parked,x,z,u-x,v-z,.08) !== Infinity
  }
  if (quality.mobile && !soft) vehicleShadows(vehicles[0].g, train.cabins, traffic)
  const climate = weather(
    renderer,
    scene,
    sky,
    env,
    sun,
    hemi,
    world.materials,
    quality.level < 2,
    [coach.g, ...train.cabins],
    world.warung,
    world.market,
    world.spbu,
  )
  const illuminateCity = cityLights(scene, world, climate)
  const illuminateTraffic = npcOptics(scene, world, climate, traffic, cam, quality)
  world.illuminate = (x, z) => {
    illuminateCity(x, z)
    illuminateTraffic()
  }
  const mist = roadMist(scene, quality.level < 2)
  const daylight = climate.daylight
  const density = trafficDemand(traffic, world, daylight.minute)
  let displayedMinute = -1
  function updateTime() {
    const minute = Math.floor(daylight.minute)
    if (minute === displayedMinute) return
    displayedMinute = minute
    if (climate.current === 1 && minute >= 540) {
      climate.choose(0)
      skyMenu.refresh()
    }
    const label = clockLabel(minute)
    $('#solarTime time').textContent = label
    $('#solarTime').classList.toggle('night', climate.elevation < -4)
    $('#solarTime').classList.toggle('frozen', daylight.rate === 0)
    $('#solarTime').setAttribute('aria-label','Waktu Solo '+label+' WIB, atur waktu')
  }
  function openTime() {
    timePanel({
      clock:daylight, dialog, close,
      apply(){
        displayedMinute = -1
        if (climate.current === 1) {
          climate.choose(0)
          skyMenu.refresh()
        }
        toast(clockLabel(daylight.minute)+' WIB • '+(daylight.rate ? daylight.rate+'×' : 'Jam dibekukan')+
          (daylight.saved ? '' : ' • Hanya sesi ini'))
      },
    })
  }
  $('#solarTime').onclick = openTime
  window.addEventListener('pagehide',daylight.persist)
  const firstDoor = coachPitch / 2 + doorOffset
  let boardedDoor = firstDoor
  function park() {
    if (foot.parked) return
    siren = false
    trips.cancel()
    foot.park(id, x, z, angle, model, player.parts)
  }
  function onFoot(u, v, yaw) {
    stopFill()
    selectGuide(null)
    foot.transition = null
    park()
    keys = {}
    foot.active = true
    foot.first = false
    driver.visible = false
    document.body.classList.remove('onRail', 'manualRail', 'byCab')
    document.body.classList.add('onFoot')
    x = u
    z = v
    angle = heading = yaw
    velocity = turn = az = mode = 0
    zoom = 1
    el = 0.24
    frameCamera()
    $('#notice').style.opacity = 0
  }
  function enterParked() {
    const parked = foot.parked
    x = parked.x
    z = parked.z
    angle = parked.angle
    keys = {}
    select(id)
    toast('Naik ' + fleet[id][0])
  }
  function goPlatform(index) {
    const p = train.platforms[index]
    onFoot(...p.at(firstDoor), p.heading + (p.station.outline ? PI - .14 : PI / 2))
    toast('Peron ' + p.station.name + ' • X untuk berinteraksi')
  }
  function interact() {
    if (filling) return toast("Ketuk Batal sebelum turun")
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) return fireAction()
    if (motorJob()) return orderStatus()
    if (foot.transition) return
    if (bus.role) return leaveBus()
    if (line.role) return alight()
    if (foot.taxi) {
      const taxi = foot.position(foot.taxi)
      const point = foot.exit(taxi)
      if (!point) return toast('Belum ada ruang untuk turun')
      const stop = foot.taxi.point
      const arrived = foot.taxi.X >= stop.Y - 0.001
      foot.finish()
      onFoot(...point, angle)
      foot.begin(x, z, taxi)
      if (arrived) toast('Tiba di ' + stop.end)
      return
    }
    if (!foot.active) {
      if (Math.abs(velocity) > 0.15) return toast('Berhenti dulu untuk turun')
      if (train.onTrack(x, z, fleet[id][4]) || foot.platform(x, z).sample(x, z).height)
        return toast('Parkir di luar jalur kereta')
      if (trips.ride) return toast('Antar penumpang terlebih dahulu')
      const point = foot.exit({ x, z, angle, width: fleet[id][4], half: fleet[id][3] })
      if (!point) return toast('Cari ruang kosong untuk turun')
      onFoot(...point, angle)
      foot.begin(x, z, foot.parked)
      return
    }
    const action = foot.action(x, z)
    switch (action.type) {
      case 'shelf':
      case 'checkout':
        return shopping(action, world.market.cart, trips.account, dialog, close, updateWallet)
      case 'meal':
        return orderMeal(trips.account, dialog, close, updateWallet)
      case 'rideBus':
        if (bus.board(action.stop)) rideBus(action.door)
        return
      case 'terminalBus':
        return busMenu()
      case 'waitBus':
        if (bus.wait(action.stop)) clearBerth()
        return
      case 'enter':
        return foot.begin(x, z, foot.parked, enterParked)
      case 'terminal':
        return trainMenu()
      case 'wait':
        line.waitAt(action.station, action.key)
        return toast('Menunggu kedatangan Batara Kresna')
      case 'train':
        if (line.boardAt(action.station)) rideTrain(action.door)
        return
      case 'cab':
        foot.begin(x, z, foot.position(action.cab), () => {
          foot.ride(action.cab)
          ;({ x, z, angle } = foot.position(action.cab))
          keys = {}
          velocity = az = 0
          foot.first = false
          document.body.classList.remove('onFoot')
          document.body.classList.add('byCab')
        })
        return
      default:
        toast(action.label)
    }
  }
  $('#interact').onclick = interact
  function serve() {
    if (freight.current) {
      const c = freight.current
      if (freight.action()) {
        keys = {}
        velocity = 0
      } else if (c.phase === 'drive') toast(c.job.meters - c.meters <= 6 ? 'Rem hingga berhenti' : 'Bongkar di ' + c.job.to)
      return
    }
    if (operator.current) {
      if (!operator.current.motion && !operator.action()) toast('Belum siap • Ikuti tombol kuning')
      return
    }
    if (foot.active || foot.taxi || line.role || bus.role || modal.open) return
    const ride = motorJob()
    if (ride) {
      const result = ride.act(x, z, velocity)
      if (typeof result === 'string') return toast(result)
      $('#fare').hidden = true
      updateWallet()
      motorSeat.removeFromParent()
      return ride === courier ? parcels.receipt(result) : jobs.receipt()
    }
    if (id !== 9) return
    const active = trips.current
    const message = trips.act(x, z, velocity, clock)
    if (active && !trips.current) {
      updateWallet()
      jobs.receipt()
    } else toast(message)
  }
  $('#fare').onclick = serve
  // Include mirrors beyond the nominal traffic width. Reserve the full
  // reach of the excavator arm separately from the tracks.
  function clipsShelter(u, v, yaw, i = id, swivel = vehicles[i].parts.base?.rotation.y) {
    const [, , , half, width] = fleet[i]
    if (world.spbu.blocked(u,v,yaw,half,width)) return true
    if (world.market.near(u, v, 21)) {
      const n = Math.ceil(half / width)
      for (let j = -n; j <= n; j++) {
        const d = j * half / n
        const [across, depth] = world.market.local(u + sin(yaw) * d, v + cos(yaw) * d)
        if (Math.abs(across) < 5.73 + width && depth > -1.3 - width && depth < 9.55 + width) return true
      }
    }
    if (world.warung.near(u, v, 18)) {
      const n = Math.ceil(half / width)
      for (let j = -n; j <= n; j++) {
        const d = j * half / n
        const [across, depth] = world.warung.local(u + sin(yaw) * d, v + cos(yaw) * d)
        if (Math.abs(across) < 5 + width && depth > -1.25 - width && depth < 8.5 + width) return true
      }
    }
    const market = inPasar(u,v)
    if (market) {
      const [across,depth] = pasarLocal(u,v)
      // The middle passage between the bollards is only for pedestrians.
      if (Math.abs(across) < 4 + width && Math.abs(depth + 34) < .2 + half) return true
    }
    let checkObstacles = v >= 1800 || !!kartasuraArea(u,v) || inHeritage(u, v) || market || !!palaceArea(u, v)
    // Gate A at Manahan is also pedestrian only.
    if (u < -1200 && v < -1200) {
      const [along, across] = stadiumLocal(u, v)
      if (Math.abs(along) < 8 + width && Math.abs(across - 116) < 7.2 + half) return true
      checkObstacles ||= along > -300 && along < 160 && Math.abs(across) < 180
    }
    if (checkObstacles) {
      // Cover long vehicles with overlapping discs at the stadium and palace gates.
      const count = Math.ceil(half / width)
      for (let j = -count; j <= count; j++) {
        const d = j * (half - width * .5) / count
        const x = u + sin(yaw) * d, z = v + cos(yaw) * d
        if (world.furniture.blocked(x, z, width + .12) || world.blocked(x, z, width + .12)) return true
      }
    }
    if (i !== 5) return world.shelterBlocked(u, v, yaw, half, width + 0.17)
    const arm = yaw + swivel
    return world.shelterBlocked(u, v, yaw, 2.2, 1.55) ||
      world.shelterBlocked(u - sin(arm) * 2.4, v - cos(arm) * 2.4, arm, 4.4, 1.6)
  }
  function resetAt(X = 148) {
    const [u, v, a, b] = world.mainAt(X, -2.05)
    spawn(u, v, a, b)
  }
  function spawn(u, v, a, b) {
    stopFill()
    if (trips.ride) {
      trips.cancel()
      toast('Perjalanan dibatalkan • Pindah lokasi')
    }
    x = u
    z = v
    angle = heading = Math.atan2(-a, -b)
    velocity = turn = 0
    az = 0
    el = 0.24
    zoom = 1
    location = nearest(x, z, world.roads)
    mode = 0
  }
  function select(i) {
    stopFill()
    if (foot.active) {
      document.body.classList.remove('onFoot')
      foot.unpark()
    }
    if (model) scene.remove(model)
    if (i !== 9 && trips.ride) {
      trips.cancel()
      toast('Perjalanan dibatalkan • Ganti kendaraan')
    }
    $('#fare').hidden = i !== 9
    siren = false
    id = i
    player = vehicles[i]
    model = player.g
    if (soft) model.traverse((o) => (o.castShadow = false))
    scene.add(model)
    velocity = turn = 0
    heading = angle
    mode = az = 0
    zoom = 1
    el = 0.24
    $('#current').innerHTML = fleet[i][0] + ' <i data-lucide="chevron-up"></i>'
    icons()
    excavatorControls()
    if (id === 5 && !operator.current) toast('Q / E putar kabin • J / K angkat dan turunkan lengan')
  }
  function excavatorControls() {
    const extra = $('#extra')
    if (id !== 5) extra.innerHTML = ''
    else if (operator.current) {
      const labels = ['Kiri', 'Kanan', 'Angkat', 'Turun']
      extra.innerHTML = ['q', 'e', 'j', 'k'].map((k, i) =>
        '<button data-key="' + k + '"><kbd>' + k.toUpperCase() + '</kbd>' + labels[i] + '</button>'
      ).join('') + '<button id="opAction"><kbd>B</kbd><span>Gali</span></button>'
      $('#opAction').onclick = serve
    } else {
      extra.innerHTML = '<button data-key="q">Q ↶</button><button data-key="e">E ↷</button><button data-key="j">J ↑</button><button data-key="k">K ↓</button>'
    }
    bindPads()
  }
  function bindPads() {
    document.querySelectorAll('[data-key]').forEach((b) => {
      b.onpointerdown = (e) => {
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        keys[b.dataset.key] = 1
      }
      b.onlostpointercapture = b.onpointerup = () => (keys[b.dataset.key] = 0)
    })
  }
  function frameCamera() {
    cam.fov = cam.aspect < 1 ? 74 : 55
    if (bus.role) {
      cam.fov = cam.aspect < 1 ? 94 : 76
    } else if (line.role) {
      cam.fov = cam.aspect < 1 ? 89 : 77
      // Fit the instrument panel across narrow portrait screens.
      if (railView === 0 && cam.aspect < 1)
        cam.fov = clamp(T.MathUtils.radToDeg(2 * Math.atan(0.66 / cam.aspect)), 89, 115)
    }
    cam.updateProjectionMatrix()
  }
  function sizeFor(mode) {
    return renderSize(innerWidth, innerHeight, devicePixelRatio, quality.pixels, mode)
  }
  function resize() {
    if (!innerWidth || !innerHeight) return
    // Project for the CSS viewport even when its aspect differs from the buffer.
    cam.aspect = innerWidth / innerHeight
    frameCamera()
    const [width, height] = sizeFor(resolution)
    if (game.width !== width || game.height !== height) renderer.setDrawingBufferSize(width, height, 1)
    if ($('#resolution')) updateGraphics()
  }
  window.onresize = resize
  resize()
  resetAt()
  select(trips.account.garage.active ?? 0)
  az = -0.069
  el = 0.181
  const gauge = []
  for (let i = 0; i < 54; i++) {
    let a = ((-214 + i * 4.66) * PI) / 180,
      r = i % 5 ? 95 : 90
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    for (let [k, n] of [
      ['x1', 115 + r * cos(a)],
      ['x2', 115 + 106 * cos(a)],
      ['y1', 112 + r * sin(a)],
      ['y2', 112 + 106 * sin(a)],
      ['stroke-width', 4],
    ])
      line.setAttribute(k, n)
    $('#ticks').append(line)
    line.setAttribute('stroke', i > 46 ? '#ff6748' : '#ffffffe0')
    gauge.push(line)
  }
  function audio() {
    sounds ??= soundscape(asset, (name) => toast('Gagal memuat suara ' + name))
    sound = !sound
    sounds.enable(sound)
    if (sound) sounds.preload(['step-a', 'step-b', 'open', 'close', 'siren'])
    if (!sound) siren = false
    $('#audio').innerHTML = '<i data-lucide="' + (sound ? 'volume-2' : 'volume-x') + '"></i>'
    icons()
    toast(sound ? 'Suara aktif' : 'Suara mati')
  }
  function hornVehicle() {
    if (bus.role) return bus.role === 'driver' ? 'bus' : null
    if (line.role) return line.role === 'driver' ? 'rail' : null
    return foot.active || foot.taxi || foot.transition ? null : id
  }
  function honk() {
    const vehicle = hornVehicle()
    if (vehicle == null || document.hidden || modal.open || inspection) return
    if (!sound) audio()
    sounds.honk(vehicle)
  }
  $('#horn').onclick = honk
  function toggleSiren() {
    if (id !== 6 || foot.parked) return
    if (!sound) audio()
    siren = !siren
    toast(siren ? 'Sirene damkar aktif' : 'Sirene damkar mati')
  }
  $('#siren').onclick = toggleSiren
  function trace(c, points) {
    points.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)))
  }
  function mapFrame(c, scale, X, Z, background = true) {
    if (background) {
      c.fillStyle = '#19232c'
      c.fillRect(0, 0, c.canvas.width, c.canvas.height)
    }
    c.save()
    c.translate(c.canvas.width / 2, c.canvas.height / 2)
    c.scale(scale, scale)
    c.translate(-X, -Z)
    c.lineJoin = c.lineCap = 'round'
  }
  function streets(c, full) {
    if (!full && z > 1650) {
      c.strokeStyle = '#4385aa'
      c.lineWidth = 10
      c.beginPath()
      for (const district of [data.sukoharjo,data.wonogiri])
        for (const river of district.rivers) trace(c,river)
      c.stroke()
    }
    c.fillStyle = '#284e41'
    c.beginPath()
    for (let p of data.parks) trace(c, p)
    c.fill()
    c.save()
    for (const [id, path] of Object.entries(data.heritage.factory)) {
      c.beginPath()
      trace(c, path)
      c.closePath()
      c.fillStyle = id === '327001630' ? '#425942' : '#c3a982'
      c.fill()
    }
    for (const [name,points] of Object.entries(data.kartasura.sites)) {
      if(points.length<3) continue
      c.fillStyle = name==='walls' ? '#6d9359' : name==='market' ? '#c27b46' : '#698797'
      c.beginPath()
      trace(c,points)
      c.fill()
    }
    c.translate(...pasarPoint(0, 0))
    c.rotate(Math.atan2(pasarAxis[1], pasarAxis[0]))
    c.fillStyle = '#bb8654'
    c.fillRect(-11, -93, 22, 54)
    c.fillRect(-24, -83, 48, 32)
    for (const [x,z,w,d] of westHalls) c.fillRect(x - w/2, z - d/2, w, d)
    c.fillStyle = '#ecd6a1'
    c.beginPath()
    c.arc(0, 0, 9, 0, 2*PI)
    c.fill()
    c.restore()
    c.save()
    c.translate(...palacePoint(0, 0))
    c.rotate(Math.atan2(palaceAxis[1], palaceAxis[0]))
    c.fillStyle = '#518763'
    c.fillRect(-18, -409, 184, 202)
    c.fillRect(-16, 475, 130, 194)
    c.fillStyle = '#bb8654'
    c.fillRect(38, -168, 72, 50)
    c.fillRect(-36, 41, 189, 211)
    c.restore()
    c.save()
    c.translate(...stadiumPoint(0, 0))
    c.rotate(Math.atan2(stadiumAxis[1], stadiumAxis[0]))
    c.beginPath()
    c.ellipse(0, 0, 85, 120, 0, 0, 2 * PI)
    c.fillStyle = '#4b8a64'
    c.fill()
    c.lineWidth = full ? 12 : 4
    c.strokeStyle = '#fdbe83'
    c.stroke()
    if (!full) {
      c.strokeStyle = '#c4edce'
      c.lineWidth = 1.3
      c.strokeRect(-34, -52.5, 68, 105)
      c.strokeRect(-34, 0, 68, .2)
    }
    c.restore()
    for (let w of [0, 7, 10]) {
      c.lineWidth = full ? [5, 9, 14][[0, 7, 10].indexOf(w)] : w === 10 ? 11 : w === 7 ? 7 : 3.2
      c.strokeStyle = w === 0 ? '#495762' : w === 7 ? '#75818b' : '#abb5ba'
      c.beginPath()
      for (const [, width, points] of data.roads) {
        if (width >= w) trace(c, points)
      }
      c.stroke()
    }
    c.strokeStyle = '#8cc9df'
    c.lineWidth = full ? 2.5 : 1.4
    c.beginPath()
    for (const path of data.north.rails) trace(c, path)
    c.stroke()
    c.strokeStyle = full ? '#f5c794' : '#101c24'
    c.lineWidth = full ? 6 : 2
    c.setLineDash(full ? [14, 9] : [4, 5])
    c.beginPath()
    for (let p of data.rails) trace(c, p)
    trace(c, batara.route)
    c.stroke()
    c.setLineDash([])
  }
  // Cache only the static base. The extra border lets the player move about
  // 88 metres before retracing the city's roads. Markers remain live.
  const radarBase = document.createElement('canvas')
  const margin = 128
  radarBase.width = ctx.canvas.width + 2 * margin
  radarBase.height = ctx.canvas.height + 2 * margin
  const radarContext = radarBase.getContext('2d')
  let centerX = Infinity, centerZ = Infinity
  function mapDraw(c, full) {
    if (full) {
      mapFrame(c, c.canvas.width / overview.width, overview.x, overview.z)
      c.fillStyle = '#23323e'
      for (const [x, z, right, bottom] of footprint) c.fillRect(x, z, right - x, bottom - z)
      streets(c, true)
      // The lower left is outside the playable area.
      c.fillStyle = '#ffcc28'
      c.font = '174px R'
      c.fillText('SOLO  •  KARTASURA', -7280, 115)
      c.fillStyle = '#c1d2df'
      c.font = 'bold 132px Arial'
      c.fillText('Gembongan  →  Purwosari  →  Solo Kota', -7280, 352)
      c.fillRect(-7280, 626, 500, 19)
      c.fillText('500 m', -6690, 680)
    } else {
      const scale = 1.46
      if (Math.max(Math.abs(x - centerX), Math.abs(z - centerZ)) * scale > margin) {
        centerX = x
        centerZ = z
        mapFrame(radarContext, scale, x, z)
        streets(radarContext, false)
        radarContext.restore()
      }
      const left = margin + Math.round((x - centerX) * scale)
      const top = margin + Math.round((z - centerZ) * scale)
      const { width, height } = c.canvas
      c.drawImage(radarBase, left, top, width, height, 0, 0, width, height)
      mapFrame(c, scale, x, z, false)
    }
    if (full) {
      c.lineWidth = 12
      c.strokeStyle = '#151d25'
      c.fillStyle = 'white'
      for (let [name, a, b] of [
        ...kartasuraStops.map(site => [site.name, ...site.label]),
        ['Jl. Jogja – Solo', -10270, -1420],
        ['Jl. Akses Terminal', -10280, -2880],
        ['Singopuran', -8490, -2680],
        ['Jl. Jenderal Ahmad Yani', -6060, -1280],
        ['The Heritage Palace', -7140, -1765],
        ['Pabelan', -6510, -865],
        ['Jl. Samratulangi', -3830, -838],
        ['Manahan', -1700, -1550],
        ['Jl. Adi Sucipto', -2380, -1580],
        ['Solo Balapan', -8, -1300],
        ['Gilingan', 275, -1720],
        ['Purwosari', -2760, -1005],
        ['Jl. Slamet Riyadi', -2070, -765],
        ['Jl. KH. Agus Salim', -2650, -530],
        ['Sriwedari', -985, -184],
        ['Mangkunegaran', 170, -401],
        ['Ngarsopuro', -192, -104],
        ['Pasar Triwindu', 291, -171],
        ['Gladag', 895, 355],
        ['Pasar Gede', 1325, -58],
        ...palaceStops.map(stop => [stop.name, ...stop.label]),
        ['Solo Kota', 1660, 757],
        ['Sangkrah', 1600, 366],
        ['Singosaren', 0, 400],
        ['Jl. Veteran', 175, 1455],
        ['Monumen Pers', -389, -621],
      ]) {
        c.font = a < -2830 ? 'bold 98px Arial' : 'bold 72px Arial'
        c.strokeText(name, a, b)
        c.fillText(name, a, b)
      }
    }
    function dot([u, v], color, size) {
      c.beginPath()
      c.arc(u, v, size, 0, 2 * PI)
      c.fillStyle = color
      c.fill()
      c.strokeStyle = '#132029'
      c.lineWidth = 3
      c.stroke()
    }
    for (const stop of palaceStops) dot(palacePoint(stop.x, stop.z), '#ffdc82', full ? 16 : 4)
    for(const site of kartasuraStops) dot(site.at(0,0), '#ffdc82', full ? 33 : 4)
    dot(heritagePoint(...heritageArrival), '#ffdc82', full ? 23 : 4)
    dot(pasarPoint(...pasarArrival), '#ffdc82', full ? 16 : 4)
    dot(world.spbu.at(0,0),'#ff4844',full?22:5)
    if (!full && world.spbu.near(x,z,85)) {
      c.font='bold 10px Arial'
      c.fillStyle='#fff'
      c.fillText('SPBU', world.spbu.x+7, world.spbu.z)
    }
    dot(balapanPoint(0, 0), '#ffedd3', full ? 16 : 4)
    for (const platform of train.platforms) dot(platform.center, '#ffedd3', full ? 15 : 4)
    for (const stop of busStops) dot(waitingPoint(stop), '#f29843', full ? 10 : 4)
    if (foot.parked) dot([foot.parked.x, foot.parked.z], '#66aaff', full ? 14 : 7)
    if (foot.active || foot.taxi)
      for (const r of foot.ranks)
        if (!r.returnIn && r !== foot.taxi) dot(world.mainAt(r.X, r.offset), '#4fdfcf', full ? 14 : 7)
    if (foot.active && destination) {
      c.strokeStyle = '#ffcc28'
      c.lineWidth = full ? 5 : 2
      c.setLineDash([5, 5])
      c.beginPath()
      c.moveTo(x, z)
      c.lineTo(destination.at[0], destination.at[1])
      c.stroke()
      c.setLineDash([])
      dot(destination.at, '#ffcc28', full ? 15 : 7)
    }
    if (freight.current && !full) {
      const { job, meters } = freight.current
      c.strokeStyle = '#5fffe1'
      c.lineWidth = 3.2
      c.beginPath()
      const end = Math.min(job.meters, meters + 260)
      for (let i = meters; i < end; i += 5) {
        const [u,v] = roadPose(job,i)
        c.lineTo(u,v)
      }
      const [u,v] = roadPose(job,end)
      c.lineTo(u,v)
      c.stroke()
      if (end === job.meters) dot([u,v], '#5fffe1', 8)
    }
    dot(train.position(), '#ff7355', full ? 13 : 7)
    const ride = motorJob()
    if (fire.current || ride || (!line.role && !bus.role && !foot.active && !foot.taxi && id === 9)) {
      const trip = fire.status(x,z,velocity) ?? ride?.status(x, z, velocity) ?? trips.status(x, z, clock)
      if (!fire.current && !ride && !trips.ride)
        for (const p of trips.points) if (clock >= p.ready) dot(p.curb, '#4fdfcf', full ? 13 : 6)
      if (trip.at) {
        c.beginPath()
        c.moveTo(x, z)
        const color = fire.current ? '#ff503c' : ride && !ride.onboard ? '#4fdfcf' : '#ffc82d'
        if (ride || fire.current?.phase==='drive') {
          const end = ride ? trip.X : fire.current.job.X-8
          if (x > -900 && x < 950 && Math.abs(z - world.mainAt(x)[1]) < 35) {
            const dx = x < end ? 8 : -8
            for (let u = x; Math.abs(end-u) > 8; u += dx) {
              const [a,b] = world.mainAt(u, -2.05)
              c.lineTo(a,b)
            }
          }
        }
        c.lineTo(...trip.at.slice(0, 2))
        c.strokeStyle = color
        c.lineWidth = full ? 6 : 2
        c.setLineDash([9, 6])
        c.stroke()
        c.setLineDash([])
        dot(trip.at, color, full ? 15 : 8)
      }
    }
    c.translate(x, z)
    c.rotate(-angle)
    if (full) c.scale(1.8, 1.8)
    c.fillStyle = '#ffc82d36'
    c.beginPath()
    c.arc(0, 0, 24, 0, 2 * PI)
    c.fill()
    c.beginPath()
    trace(c, [
      [0, -20],
      [14, 15],
      [0, 9],
      [-14, 15],
    ])
    c.closePath()
    c.lineWidth = 6
    c.strokeStyle = '#111921'
    c.stroke()
    c.fillStyle = '#ffcd28'
    c.fill()
    c.restore()
  }
  function dialog(title, body) {
    stopFill()
    benchmark.suspend()
    keys = {}
    $('#inspect')?.remove()
    $('h2').textContent = title
    $('#content').innerHTML = body
    if (!modal.open) modal.showModal()
    sounds?.silence()
  }
  const close = () => {
    modal.close()
    keys = {}
    last = performance.now()
  }
  const skyMenu = weatherControls({ climate, dialog, close, toast })
  function updateWallet() {
    $('#work b').textContent = rupiah(trips.account.data.balance)
    $('#work').classList.toggle('rewardReady',available(trips.account.daily)>0)
  }
  const jobBike = () => (trips.account.garage.active ?? id) === 12 ? 12 : 1
  const motorControls = ride => ({
    bikeName: () => fleet[jobBike()][0],
    ride, dialog, close, back: () => jobs.board(),
    begin(job) {
      if (trips.current || motorJob() || bus.role || line.role || foot.taxi || foot.transition) return
      const bike = jobBike()
      const [, , , half, width] = fleet[bike]
      const berth = [45, 52, 38, 60, 31, 68, 25].map(dx => world.mainAt(job.X - dx, -2.05))
        .find(([u,v,a,b]) => !clipsShelter(u,v,Math.atan2(-a,-b),bike) && !world.blocked(u,v,width) &&
          !world.lights.crossings.some(c => c.blocks(u,v,half)) &&
          !innerOccupied(traffic, u - 2.05 * b, 2.4, 2.3))
      close()
      if (!berth) return toast('Jalan padat • Coba lagi setelah jalan kosong')
      if (!ride.start(job)) return
      select(bike)
      spawn(...berth)
      motorSeat.position.set(0, bike === 12 ? .045 : 0, bike === 12 ? .035 : 0)
      player.parts.rider.add(motorSeat)
      $('#fare').hidden = false
      toast(ride === courier ? 'Ambil paket • ' + job.from : 'Jemput ' + job.passenger + ' • ' + job.from)
    },
    cancel() {
      ride.cancel()
      motorSeat.removeFromParent()
      $('#fare').hidden = true
      $('#fare').classList.remove('pickup')
      close()
      toast('Order dibatalkan • Tanpa bayaran')
    },
  })
  const orders = ojekBoard(motorControls(ojek))
  const parcels = courierBoard({
    ...motorControls(courier), account: trips.account,
    history: back => jobs.board(2, back),
  })
  function finishFire(){
    fire.cancel()
    siren = false
    keys = {}
    document.body.classList.remove('fireDuty','hosing')
    $('#fireHud').hidden = $('#hose').hidden = true
    $('#notice').style.opacity = 0
    showFire(clock,cam,x,z)
  }
  function fireAction(){
    if (foot.transition || modal.open) return
    const c=fire.current
    const target=fire.status(x,z,velocity)
    if (c.phase==='drive') {
      if (target.meters>8) return toast('Berhenti dalam jarak 8 m dari lingkaran')
      if (!target.ready) return toast('Berhenti dulu untuk turun')
      if (train.onTrack(x,z,fleet[6][4])) return toast('Parkir di luar jalur kereta')
      const point=foot.exit({x,z,angle,width:fleet[6][4],half:fleet[6][3]},true)
      if (!point) return toast('Geser damkar agar pintu bebas')
      if (!fire.deploy(x,z,velocity)) return
      onFoot(...point,angle)
      foot.begin(x,z,foot.parked)
      return
    }
    if (c.phase==='fire') return toast(c.refilling?'Tahan B di dekat mobil':'Tahan B atau Semprot')
    if (!target.ready) return toast('Dekati warga hingga 4 m')
    const result=fire.rescue(x,z)
    if (!result) return toast('Warga aman • Dekati warga berikutnya')
    finishFire()
    updateWallet()
    brigade.receipt(result)
  }
  const brigade = fireBoard({
    fire, account: trips.account, dialog, close, back: () => jobs.board(),
    history: back => jobs.board(2, back),
    begin(job) {
      if (trips.current || motorJob() || fire.current || bus.role || line.role || foot.taxi || foot.transition) return
      const berth=[0,-9,9,-18,18,-27,27,-36,36].map(dx=>world.mainAt(job.start+dx,-2.05))
        .find(([u,v,a,b])=>!clipsShelter(u,v,Math.atan2(-a,-b),6) && !world.blocked(u,v,1.31) &&
          !world.lights.crossings.some(c=>c.blocks(u,v,4.1)) &&
          !innerOccupied(traffic, u - 2.05 * b, 5))
      close()
      if (!berth) return toast('Lajur penuh • Coba lagi setelah jalan kosong')
      if (!fire.start(job)) return
      select(6)
      spawn(...berth)
      selectGuide(null)
      document.body.classList.add('fireDuty')
      $('#fireHud').hidden=false
      toast('Panggilan damkar • '+job.area)
    },
    cancel(){
      finishFire()
      close()
      toast('Tugas dibatalkan • Tanpa gaji')
    },
  })
  $('#fireHud').onclick = () => { if (fire.current && !foot.transition) brigade.status() }
  function finishOperator() {
    operator.cancel()
    showOperator(null)
    document.body.classList.remove('operatorDuty')
    az = 0
    el = 0.24
    zoom = 1
    excavatorControls()
    $('#notice').style.opacity = 0
  }
  const earthworks = operatorBoard({
    operator, account: trips.account, dialog, close, back: () => jobs.board(),
    history: back => jobs.board(2, back),
    begin(job) {
      if (trips.current || motorJob() || fire.current || bus.role || line.role || foot.taxi || foot.transition) return
      if (!operator.start(job)) return
      close()
      select(5)
      spawn(job.x, job.z, 0, -1)
      selectGuide(null)
      $('#notice').style.opacity = 0
      document.body.classList.add('operatorDuty')
      operatorHud(operator.current, writeText)
    },
    cancel() {
      finishOperator()
      close()
      toast('Kontrak dibatalkan • Tanpa upah')
    },
  })
  $('#operatorHud').onclick = earthworks.status
  function finishFreight() {
    freight.cancel()
    showFreight(null)
    $('#fare').hidden = true
    $('#fare').classList.remove('braking', 'ready')
    document.body.classList.remove('freightDuty')
    velocity = turn = az = 0
    el = .24
    zoom = 1
  }
  const shipping = freightBoard({
    service: freight, account: trips.account, dialog, close, back: () => jobs.board(),
    history: back => jobs.board(2, back),
    begin(job) {
      if (trips.current || motorJob() || operator.current || fire.current || bus.role || line.role || foot.taxi || foot.transition) return
      if (!freight.start(job)) return
      close()
      select(job.truck)
      spawn(...roadPose(job, 0))
      selectGuide(null)
      $('#notice').style.opacity = 0
      $('#fare').hidden = false
      $('#fare').classList.remove('pickup')
      document.body.classList.add('freightDuty')
      freightHud(freight.current, writeText)
    },
    cancel() {
      finishFreight()
      close()
      toast('Pengiriman dibatalkan • Tanpa upah')
    },
  })
  const jobs = jobBoard({
    updateWallet,
    openFreight: shipping.list,
    openOperator: earthworks.list,
    openFire: brigade.list,
    ojek, openOjek: orders.list, openCourier: parcels.list,
    trips, dialog, close, time: () => clock, openBST: () => paidBus.overview(),
    openRail: () => paidRail.overview(),
    begin(job) {
      if (trips.ride || job.point.ready > clock) return
      // Find space in the eastbound lane inside the normal pickup radius.
      const berth = [0, 3, -3, 5, -5, 7, -7].map(dx => world.mainAt(job.point.X + dx, -2.05))
        .find(([u,v,a,b]) => Math.hypot(u-job.point.start[0], v-job.point.start[1]) <= 8 &&
          !clipsShelter(u,v,Math.atan2(-a,-b),9) && !world.blocked(u,v,.81) &&
          !world.lights.crossings.some(c => c.blocks(u,v,1.79)) &&
          !innerOccupied(traffic, u - 2.05 * b, 2.4, 2.3))
      close()
      if (!berth) return toast('Pangkalan padat • Coba lagi setelah jalan kosong')
      select(9)
      spawn(...berth)
      trips.start(job,clock)
      toast(job.passenger + ' • Ke ' + job.end)
    },
  })
  function workMenu() {
    if (foot.transition || foot.taxi || bus.role || line.role) return
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) return brigade.status()
    if (motorJob()) return orderStatus()
    jobs.board()
  }
  updateWallet()
  // Keep an open board in sync at midnight and after claims in another tab.
  let calendar = soloDay()
  function syncWallet() {
    calendar = soloDay()
    trips.account.refresh()
    updateWallet()
    dealer.refresh()
    if (!modal.open) return
    if ($('#dayClaim')) return jobs.daily()
    if ($('#jobDaily')) jobs.board(Number($('.jobTabs [aria-pressed=true]').dataset.pane))
  }
  window.addEventListener('storage', syncWallet)
  setInterval(() => { if (calendar !== soloDay()) syncWallet() }, 1000)
  $('#work').onclick = workMenu
  const titles = ['Rendah', 'Sedang', 'Tinggi', 'Ultra']
  const graphicsLabel =
    titles[quality.level] + ' · ' + shadowMode.toUpperCase() + (pipeline.effects ? ' · SSAO + Bloom' : '')
  function testContext() {
    let vehicle = fleet[id][0], camera = names[mode], route = location?.n || 'Jalan lokal'
    if (bus.role || line.role) {
      const service = bus.role ? bus : line
      vehicle = bus.role ? 'BST 01' : 'Batara Kresna'
      camera = bus.role ? busViews[busView] : views[railView]
      route = service.current?.name ?? (service.next ? 'Menuju ' + service.next.name : 'Akhir rute')
    } else if (foot.active || foot.taxi) {
      vehicle = foot.taxi ? 'Becak pangkalan' : 'Jalan kaki'
      camera = foot.first ? 'Orang pertama' : 'Orang ketiga'
    }
    return [vehicle, route, camera, climate.label, sound ? 'Suara aktif' : 'Suara mati']
  }
  const benchmark = performanceTest({
    dialog, close, toast, canvas: game, context: testContext, assetsReady, resolutionMode: resolution,
    graphics: graphicsLabel + ' · ' + (resolution === 'auto' ? 'Otomatis' : resolution) +
      (quality.mobile ? ' · Prioritas FPS' : ' · Detail penuh'),
  })
  $('#close').onclick = close
  modal.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  modal.onclick = (e) => {
    if (e.target === modal && e.clientX < modal.getBoundingClientRect().left) close()
  }
  const busViews = ['Kabin', 'Interior', 'Luar', 'Jendela']
  let busView = 1,
    stopRequested = false
  const berths = new Map(busStops.map((stop) => [stop, curbPoints(world.mainAt, stop)]))
  const waitingPoints = (stop) => berths.get(stop)
  const waitingPoint = (stop) => waitingPoints(stop)[0]
  let busDoor = 0
  const parkedVehicle = () => foot.parked ?? { x, z, angle, half: fleet[id][3], width: fleet[id][4] }
  function berthFree(stop) {
    return !blockedBerth(world.mainAt(stopCenter(stop), busLane), parkedVehicle())
  }
  const accessiblePoints = (stop) => waitingPoints(stop).filter((p) => doorClear(p, foot.parked))
  const guide = transferGuide({
    stops: busStops,
    waitingPoints: accessiblePoints,
    berthFree,
    ranks: foot.ranks,
    mainAt: world.mainAt,
    platforms: train.platforms,
  })
  let destination = null
  const choices = [...document.querySelectorAll('#connections button')]
  function selectGuide(mode) {
    foot.guide = mode
    destination = null
    for (const button of choices)
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode))
  }
  for (const button of choices)
    button.onclick = () => selectGuide(foot.guide === button.dataset.mode ? null : button.dataset.mode)
  function guideHud(p, action) {
    destination = guide(foot.guide, x, z, heading + az, p)
    const info = $('#bearing')
    info.hidden = !foot.guide
    if (!foot.guide) return
    const reached = destination?.reached || (foot.guide === 'cab' && action.type === 'cab')
    $('#bearing i').style.transform = 'rotate(' + (destination?.angle || 0) + 'rad)'
    $('#bearing i').hidden = reached || !destination
    $('#bearing span').textContent = destination
      ? destination.name + ' · ' + (reached ? 'Tiba' : destination.metres + ' m')
      : 'Belum tersedia'
  }
  const groundStop = (u, v) =>
    busStops.find((stop) => nearestDoor(waitingPoints(stop), u, v) >= 0)
  world.busAction = (u, v) => {
    const stop = groundStop(u, v)
    if (!stop) return
    if (stop === busStops.at(-1)) {
      const atDoor = accessiblePoints(stop).some(([x, z]) => Math.hypot(x - u, z - v) < 0.75)
      return { label: 'Halte akhir • Pilih rute', type: 'terminalBus', atDoor }
    }
    if (!berthFree(stop)) return { label: 'Pindahkan kendaraan dari halte' }
    const points = accessiblePoints(stop)
    const index = nearestDoor(points, u, v)
    if (index < 0) return { label: points.length ? 'Dekati pintu lain' : 'Kedua pintu terhalang' }
    const [dx, dz] = points[index]
    const atDoor = Math.hypot(dx - u, dz - v) < 0.75
    if (bus.current !== stop) return { label: 'Tunggu BST • ' + stop.name, type: 'waitBus', stop, atDoor }
    if (!bus.ready) return { label: bus.phase }
    const door = waitingPoints(stop).indexOf(points[index])
    return { label: 'Naik BST • Pintu ' + (door ? 'tengah' : 'depan'), type: 'rideBus', stop, door, atDoor }
  }
  function changeBusView(i) {
    busView = i
    frameCamera()
    az = el = 0
    zoom = 1
    $('#railCamera').textContent = busViews[i] + ' · C'
  }
  function rideBus(door = 0) {
    busDoor = door
    park()
    keys = {}
    velocity = 0
    stopRequested = foot.active = foot.first = driver.visible = false
    document.body.classList.remove('onFoot')
    document.body.classList.add('onRail')
    $('#current').textContent = 'Batik Solo Trans'
    changeBusView(bus.role === 'driver' ? 0 : 1)
  }
  const paidBus = bstJob({
    bus, account: trips.account, dialog, close,
    hasFare: () => !!trips.current,
    leave: () => leaveBus(),
    history: back => jobs.board(2, back),
    start() {
      if (trips.current || bus.role || line.role || foot.taxi || foot.transition) return
      const parked = parkedVehicle()
      // A parked player vehicle must not strand the guided bus en route.
      const from = stopCenter(busStops[0]), end = stopCenter(busStops.at(-1))
      for (let u = Math.max(from,parked.x-20); u <= Math.min(end,parked.x+20); u+=1) {
        if (blockedBerth(world.mainAt(u,busLane),parked)) {
          close()
          return toast('Kendaraanmu menghalangi lajur BST • Pindahkan dulu')
        }
      }
      if (!berthFree(busStops[0]) || !bus.startShift()) return
      close()
      clearBerth()
      rideBus()
    },
  })
  function leaveBus(retry = false) {
    if (bus.shift) return paidBus.overview()
    if (!retry && (stopRequested || !bus.ready)) {
      stopRequested = !stopRequested
      return
    }
    const point = busLanding(waitingPoints(bus.current), busDoor, foot.free, foot.parked)
    if (!point) {
      if (!retry) toast('Menunggu ruang kosong di halte')
      stopRequested = true
      return
    }
    if (!bus.leave()) return
    stopRequested = false
    onFoot(...point)
    toast('Turun di halte ' + bus.current.name)
  }
  function busMenu() {
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) return brigade.status()
    if (motorJob()) return orderStatus()
    if (bus.shift) return paidBus.overview()
    if (foot.taxi || foot.transition || line.role) return toast('Turun dahulu untuk berganti moda')
    if (bus.role) {
      dialog(
        'Batik Solo Trans',
        '<p>Bus mengikuti jalur tetap. Tahan W untuk berangkat setelah pintu menutup. S untuk rem, Spasi untuk rem darurat. Tekan H untuk berganti peran.</p><div class="row"><button class="yellow" id="resumeBus">Lanjut</button><button id="exitBus">Turun di halte</button><button id="backToStop">Kembali ke halte terakhir</button><button id="performance"></button></div>',
      )
      benchmark.menu($('#performance'))
      $('#resumeBus').onclick = close
      $('#exitBus').textContent = stopRequested ? 'Batal turun' : 'Turun di halte'
      $('#backToStop').onclick = () => {
        close()
        const stop = bus.lastStop
        const point = shelterPoint(waitingPoints(stop), foot.free, foot.parked)
        if (!point) return toast('Belum ada ruang aman di halte')
        bus.returnToStop()
        stopRequested = false
        onFoot(...point)
        toast('Kembali ke halte ' + stop.name)
      }
      $('#exitBus').onclick = () => {
        close()
        leaveBus()
      }
      return
    }
    const starts = busStops.slice(0, -1)
    let start = starts.reduce((a, b) => (Math.abs(a.X - x) < Math.abs(b.X - x) ? a : b))
    const time = (sec) => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')
    dialog(
      'Batik Solo Trans',
      `
       <div class="railIntro">01 &nbsp; / &nbsp; SRIWEDARI → GLADAG</div>
       <p>Rute simulasi satu arah. Pilih halte awal. Waktu perkiraan dari Sriwedari dalam menit dan detik, di luar antrean.</p>
       <div class="route bst">${busStops.map((s, i) => '<button data-bst="' + i + '" ' + (i === starts.length ? 'disabled' : '') + ' aria-pressed="' + (s === start) + '">' + s.name + '<small>' + time(timetable[i]) + '</small></button>').join('')}</div>
       <button id="visitBus">Jalan kaki di halte</button>
       <div class="roles"><button id="rideBus"><strong>Naik sebagai penumpang</strong><small>Perjalanan otomatis • C ganti kamera</small></button><button id="driveBus" class="yellow"><strong>Jadi pengemudi</strong><small>W maju • S rem • Jalur terpandu</small></button></div>
       <button class="bstLink" id="shiftMenu"><b>BST 01</b> Shift sopir <span>Hingga Rp55.000 ›</span></button>`,
    )
    $('#shiftMenu').onclick = paidBus.overview
    const options = document.querySelectorAll('[data-bst]')
    options.forEach(
      (button, i) =>
        (button.onclick = () => {
          start = starts[i]
          options.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
        }),
    )
    $('#visitBus').onclick = () => {
      close()
      const point = shelterPoint(waitingPoints(start), foot.free, parkedVehicle())
      if (!point) return toast('Belum ada ruang aman di halte')
      onFoot(point[0], point[1], point[2] - PI / 2)
    }
    for (const [button, role] of [
      ['#rideBus', 'passenger'],
      ['#driveBus', 'driver'],
    ]) {
      $(button).onclick = () => {
        if (!berthFree(start)) {
          close()
          return toast('Halte terhalang kendaraanmu • Pilih halte lain')
        }
        if (!bus.start(start, role)) return
        close()
        clearBerth()
        rideBus()
      }
    }
  }
  // A fast travel can start when a bike occupies the berth. Put it at the
  // western map entrance, outside the player's view, rather than inside the bus.
  function clearBerth() {
    for (const c of traffic) {
      if (
        c === bus.car ||
        c.returnIn ||
        c.rank ||
        Math.abs(c.offset - busLane) > 1 ||
        Math.abs(c.X - bus.car.X) > c.half + 5
      )
        continue
      let u = -1075
      while (traffic.some((v) => v !== c && !v.returnIn && Math.abs(v.offset - busLane) < 1 && Math.abs(v.X - u) < 6))
        u += 7
      c.X = u
    }
  }
  $('#bus').onclick = busMenu
  const paidRail = railJob({
    line, trips, dialog, close, leave: alight,
    history: back => jobs.board(2, back),
    start(code) {
      if (trips.current || bus.role || foot.taxi || foot.transition || !line.startDuty(code)) return
      train.preferredLine = line.route
      close()
      rideTrain(firstDoor)
    },
  })
  $('#holdPower').onclick = () => line.togglePower()
  $('#closeDoors').onclick = () => line.closeDoors()
  function trainMenu() {
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) return brigade.status()
    if (motorJob()) return orderStatus()
    if (line.duty) return paidRail.overview()
    if (bus.role) return busMenu()
    if (foot.transition) return
    if (foot.taxi) return toast('Turun dari becak terlebih dahulu')
    if (line.role) {
      dialog(
        'Batara Kresna',
        '<p>Perjalanan dijeda. Tekan C untuk berpindah kamera atau seret untuk menoleh. Tekan N untuk membuka menu ini.</p><p>Tekan H untuk berganti peran. Masinis mengatur traksi dengan W, mengerem dengan S atau Spasi. Sistem membantu berhenti di peron. Penumpang dapat menikmati perjalanan otomatis.</p><div class="row"><button class="yellow" id="resumeRail">Lanjut</button><button id="callStop">Turun di stasiun</button><button id="performance"></button></div>',
      )
      benchmark.menu($('#performance'))
      $('#resumeRail').onclick = close
      $('#callStop').onclick = () => {
        close()
        alight()
      }
      return
    }
    const nearest = foot.platform(x,z).station
    let key = train.preferredLine && line.plans[train.preferredLine].includes(nearest) ? train.preferredLine
      : nearest === line.plans.out.at(-1) ? 'back' : nearest.outline ? 'out' : 'city'
    let start, stops
    dialog('Batara Kresna', `
      <div class="route trainLines">
        <button data-line="city">Lintas kota</button>
        <button data-line="out">Ke Wonogiri</button>
        <button data-line="back">Ke Purwosari</button>
      </div>
      <div class="railIntro" id="itinerary"></div>
      <div class="route" id="railStops"></div>
      <div class="row"><button id="visitPlatform">Jalan kaki di peron</button>
      <button id="returnTrip" aria-pressed="false">Pulang pergi</button></div>
      <div class="roles">
        <button id="ride"><strong>Naik sebagai penumpang</strong><small>Otomatis • C ganti kamera</small></button>
        <button class="yellow" id="drive"><strong>Jadi masinis</strong><small>W maju • S rem • Spasi rem darurat</small></button>
      </div>
      <button class="bstLink" id="railJob"><b>KA</b> Dinas masinis <span>Gaji hingga Rp500.000 ›</span></button>
      <p id="railHint"></p>
      <p>Tekan E untuk turun atau meminta berhenti di stasiun berikutnya.${trips.ride ? ' Naik kereta membatalkan perjalanan becak.' : ''}</p>`)
    const round = $('#returnTrip')
    const roundTrip = () => !round.hidden && round.getAttribute('aria-pressed') === 'true'
    $('#railJob').onclick = () => paidRail.overview(key + (roundTrip() ? 'PP' : ''))
    function choose(i) {
      start = i
      const terminal = i === stops.length-1
      $('#drive').disabled = $('#ride').disabled = terminal
      round.hidden = key === 'city' || i !== 0
      round.setAttribute('aria-pressed','false')
      $('#railHint').textContent = terminal ? 'Stasiun akhir. Pilih arah lain untuk berangkat.'
        : key==='city' ? 'Lima perhentian antara Purwosari dan Solo Kota merupakan simulasi.'
        : round.hidden ? 'Untuk pulang pergi, mulai dari stasiun pertama.' : 'Pulang pergi mengganti kabin di stasiun akhir setelah 12 detik.'
      for (const button of document.querySelectorAll('[data-stop]'))
        button.setAttribute('aria-pressed', String(Number(button.dataset.stop) === i))
    }
    function route(name, initial=false) {
      key = name
      stops = line.plans[key]
      for (const button of document.querySelectorAll('[data-line]'))
        button.setAttribute('aria-pressed',String(button.dataset.line===key))
      const km = (Math.abs(stops.at(-1).s-stops[0].s)/1000).toFixed(2).replace('.',',')
      $('#itinerary').textContent = stops[0].name+' → '+stops.at(-1).name+'  •  '+km+' km'
      $('#railStops').innerHTML = stops.map((p,i)=>'<button data-stop="'+i+'">'+p.name+'</button>').join('')
      for(const button of document.querySelectorAll('[data-stop]')) button.onclick=()=>choose(Number(button.dataset.stop))
      choose(initial ? Math.max(0,stops.indexOf(nearest)) : 0)
    }
    for(const button of document.querySelectorAll('[data-line]')) button.onclick=()=>route(button.dataset.line)
    round.onclick=()=>round.setAttribute('aria-pressed',String(round.getAttribute('aria-pressed')!=='true'))
    route(key,true)
    $('#visitPlatform').onclick = () => {
      train.preferredLine = key
      close()
      goPlatform(train.platforms.findIndex(p=>p.station===stops[start]))
    }
    function board(mode) {
      if (!line.board(start,mode,key,roundTrip())) return
      train.preferredLine = key
      close()
      rideTrain(firstDoor)
    }
    $('#ride').onclick = () => board('passenger')
    $('#drive').onclick = () => board('driver')
  }
  function rideTrain(door) {
    park()
    foot.active = false
    foot.first = false
    keys = {}
    boardedDoor = door
    requestedStop = false
    motionView(line.role === 'driver' ? 0 : 1)
    velocity = 0
    driver.visible = false
    document.body.classList.remove('onFoot')
    document.body.classList.add('onRail')
    $('#current').textContent = 'Batara Kresna'
    $('#notice').style.opacity = 0
  }
  function motionView(index) {
    railView = index
    frameCamera()
    az = el = 0
    zoom = 1
    $('#railCamera').textContent = views[railView] + ' · C'
  }
  function changeDuty() {
    if (line.duty) return paidRail.overview()
    if (bus.shift) return paidBus.overview()
    if (bus.role) {
      bus.change()
      return changeBusView(bus.role === 'driver' ? 0 : 1)
    }
    if (!line.role) return
    line.switchRole()
    motionView(line.role === 'driver' ? 0 : 1)
  }
  function alight() {
    if (line.duty) return paidRail.overview()
    if (bus.role) return leaveBus()
    if (!line.role) return
    if (!line.leave()) {
      requestedStop = !requestedStop
      return
    }
    const p = train.platforms.find((p) => p.station === line.current)
    train.preferredLine = line.route
    onFoot(...p.at(boardedDoor), p.heading + PI / 2)
    toast('Turun di ' + line.current.name)
  }
  $('#rail').onclick = trainMenu
  $('#railCamera').onclick = camera
  $('#switchDuty').onclick = changeDuty
  const alightButton = $('#alight')
  alightButton.onclick = alight
  // Chromium may suppress the click immediately after an orbit swipe.
  // Consume touchend so a tap never toggles the stop request twice.
  alightButton.addEventListener('touchend', (event) => {
    event.preventDefault()
    if (event.touches.length || event.changedTouches.length !== 1) return
    const { clientX, clientY } = event.changedTouches[0]
    if (document.elementFromPoint(clientX, clientY) === alightButton) alight()
  }, { passive: false })
  const currentQuality = qualities.includes(quality.requested) ? quality.requested : 'auto'
  function updateGraphics() {
    const mode = $('#resolution').value
    const dimensions = mode === 'auto' ? 'Mengikuti layar' : sizeFor(mode).join(' × ')
    $('#renderHint').textContent = dimensions + (mode === '1080p' ? ' • Beban GPU lebih tinggi' : '')
    $('#currentQuality').textContent = 'Aktif • ' + graphicsLabel + ' • ' + game.width + ' × ' + game.height
    $('#applyQuality').disabled =
      $('#quality').value === currentQuality && mode === resolution &&
      $('#preferFPS').checked === quality.mobile &&
      !new URLSearchParams(window.location.search).has('shadows')
  }
  function pause() {
    if (bus.role) return busMenu()
    if (line.role) return trainMenu()
    dialog(
      'Jeda',
      '<div class="row"><button class="yellow" id="resume">Lanjut main</button><button id="how">Kontrol</button><button id="reset">Kembali ke awal</button><button id="performance"></button></div>' +
        '<button id="openWeather">Atur cuaca</button><section class="graphics"><div class="displayOptions">' +
        '<label for="quality">Grafis<select id="quality"><option value="auto">Otomatis</option></select></label>' +
        '<label for="resolution">Resolusi<select id="resolution" aria-describedby="renderHint">' +
        '<option value="auto">Otomatis</option><option value="720p">HD 720p</option>' +
        '<option value="1080p">Full HD 1080p</option></select></label></div>' +
        '<small id="renderHint" aria-live="polite"></small>' +
        '<label class="fpsOption"><input type="checkbox" id="preferFPS">Prioritaskan FPS</label>' +
        '<button class="yellow" id="applyQuality">Terapkan &amp; mulai ulang</button>' +
        '<small id="currentQuality"></small></section><p>Solo • Eksplorasi bebas</p><p>Jalan dan bentuk dasar bangunan mengikuti OpenStreetMap. Detail kota, rambu dan lalu lintas merupakan simulasi.</p><a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors • ODbL</a> · <a id="mapData" download="solo.json">Unduh data peta</a>',
    )
    const picker = $('#quality')
    for (const [i, key] of qualities.entries()) picker.add(new Option(titles[i], key))
    const sizes = $('#resolution')
    picker.value = currentQuality
    sizes.value = resolution
    $('#preferFPS').checked = quality.mobile
    $('#preferFPS').onchange = sizes.onchange = picker.onchange = updateGraphics
    updateGraphics()
    $('#applyQuality').onclick = () => {
      const url = new URL(window.location.href)
      if ($('#preferFPS').checked !== quality.mobile)
        url.searchParams.set('performance', $('#preferFPS').checked ? 'mobile' : 'quality')
      url.searchParams.delete('shadows')
      if (picker.value === 'auto') url.searchParams.delete('quality')
      else url.searchParams.set('quality', picker.value)
      if (sizes.value === 'auto') url.searchParams.delete('resolution')
      else url.searchParams.set('resolution', sizes.value)
      window.location.assign(url.href)
    }
    $('#mapData').href = asset('solo.json')
    benchmark.menu($('#performance'))
    $('#resume').onclick = close
    $('#how').onclick = help
    $('#openWeather').onclick = skyMenu.open
    if (fire.current || motorJob()) $('#reset').textContent = fire.current ? 'Tugas damkar' : 'Order aktif'
    if (freight.current) $('#reset').textContent = 'Pengiriman aktif'
    if (operator.current) $('#reset').textContent = 'Kontrak aktif'
    $('#reset').onclick = () => {
      if (freight.current) return shipping.status()
      if (operator.current) return earthworks.status()
      if (fire.current) return brigade.status()
      if (motorJob()) return orderStatus()
      if (foot.taxi) interact()
      else resetAt()
      close()
    }
  }
  function help() {
    dialog(
      'Kontrol',
      '<div class="help">' +
        [
          ['W / ↑', 'Gas'],
          ['S / ↓', 'Rem dan mundur'],
          ['A D / ← →', 'Belok'],
          ['Spasi', 'Rem tangan'],
          ['X', 'Turun, masuk kendaraan atau naik di peron'],
          ['Shift', 'Tahan untuk lari • WASD berjalan'],
          ['5', 'Waktu Solo dan laju simulasi'],
          ['6', 'Atur cuaca • tahan ikon cuaca'],
          ['7', 'Tangki, SPBU dan bantuan BBM'],
          ['1 / 2 / 3', 'Cerah, pagi atau hujan • ikon cuaca'],
          ['Z', 'Klakson atau bel saat mengemudi • panduan saat berjalan'],
          ['Y', 'Batik Solo Trans • penumpang atau pengemudi'],
          ['N', 'Batara Kresna • penumpang atau masinis'],
          ['H', 'Sirene damkar • B tahan selang'],
          ['4', 'Pekerjaan dan dompet'],
          ['K', 'Tutup pintu saat dinas masinis'],
          ['B', 'Becak, ojek, kurir • Ambil / antar'],
          ['C', 'Kejar, pengemudi, sinematik, bebas'],
          ['T', 'Lihat 360° • A / D untuk memilih'],
          ['Seret / gulir', 'Putar kamera / zoom'],
          ['I J K L / U O', 'Kamera bebas • gerak / tinggi'],
          ['G / M', 'Garasi / peta dan pindah lokasi'],
          ['R / Esc', 'Kembali ke jalan / jeda'],
          ['V / F', 'Suara / layar penuh'],
          ['Q E / J K', 'Excavator • putar / naik turun'],
        ]
          .map(([k, v]) => '<b>' + k + '</b><span>' + v + '</span>')
          .join('') +
        '</div>',
    )
  }
  const duty = () => motorJob()?.current || freight.current || fire.current || operator.current
  const driving = () => specs[id] && !foot.active && !foot.taxi && !foot.transition && !line.role && !bus.role
  const dry = () => specs[id] && !duty() && !tank.amount(id)
  const pumpHint = () => world.spbu.bay(x,z,angle)
  function useFuel(dt, previous, job) {
    const hydraulics = id === 5 && (keys.q || keys.e || keys.j || keys.k || keys.a || keys.d || operator.current?.motion)
    const load = freight.current?.phase === 'drive' ? freight.current.job.tons :
      id === 7 ? 5 : id === 6 ? 3 : ojek.onboard ? .08 : 0
    // Work vehicles use a separate employer-paid tank, including on return from a job.
    if (job) {
      if (job !== lastDuty) {
        lastDuty = job
        dutyFuel = specs[id].capacity
      }
      dutyFuel -= burn(id,dt,previous,velocity,load,hydraulics)
      if (dutyFuel <= 0) dutyFuel = specs[id].capacity
      return
    }
    const start = tank.amount(id)
    tank.move(id,dt,previous,velocity,load,hydraulics)
    const left = tank.amount(id), low = specs[id].capacity / 10
    if (start && !left) toast('BBM habis • Berhenti lalu ketuk indikator BBM')
    else if (start > low && left <= low) toast('BBM menipis • Tekan 7 atau ketuk indikator')
  }
  function stopFill() {
    tank.flush()
    if (!filling) return
    ;({az,el,zoom,mode} = filling.camera)
    filling = null
    world.spbu.readout(0,grades.ron92.rate)
    player.parts.filler?.open(false)
    world.spbu.connect(null)
    $('#fuelProgress').hidden = true
    keys = {}
  }
  function fuelMenu() {
    if (!driving()) return
    if (duty()) return toast('BBM kendaraan dinas ditanggung pemberi kerja')
    if (filling) {
      stopFill()
      return toast('Pengisian dibatalkan • Saldo tetap')
    }
    tank.flush()
    trips.account.refresh()
    updateWallet()
    fuelPanel({id,name:fleet[id][0],expected:tank.amount(id),account:trips.account,
      hint:pumpHint(),stopped:Math.abs(velocity)<.05,dialog,visitPump,order:startFill})
  }
  function startFill(order) {
    if (!modal.open || filling || order.id !== id || !driving() || duty() || Math.abs(velocity)>=.05) return
    close()
    $('#notice').style.opacity = 0
    velocity = 0
    if (order.grade === 'aid') return settleFuel(order)
    if (pumpHint() !== 'Isi BBM') return
    filling = {...order, elapsed:0, duration:2.8+Math.min(7,order.ml/3800), camera:{az,el,zoom,mode}}
    const [u,d] = world.spbu.local(x,z)
    const [, , ,half,width] = fleet[id]
    const port = player.parts.filler
    port?.open(true)
    const side = port?.side ?? width*.91, back = port?.back ?? half*(width<.6 ? -.16 : width>1.1 ? -.17 : .49)
    const height = port ? port.height + .036 : width>1.1 ? 1.04 : .84
    const delta = angle-world.spbu.yaw
    world.spbu.connect([u+side*cos(delta)+back*sin(delta),height,d+back*cos(delta)-side*sin(delta)],order.grade,delta,port?.tilt)
    mode = 0
    az = (port ? .79 : .49)-delta
    el = port ? .41 : width>1.1 ? .11 : .259
    zoom = port ? (innerWidth < innerHeight ? .78 : .62) : width>1.1 ? .9 : .93
    $('#fuelProgress').hidden = false
    writeText('#fuelProgress b',grades[order.grade].name+' • Jalur 01')
    advanceFill(0)
  }
  function advanceFill(dt) {
    const f = filling
    if (id !== f.id || pumpHint() !== 'Isi BBM' || !driving() || duty()) return stopFill()
    f.elapsed += dt
    if (f.elapsed >= f.duration) {
      stopFill()
      return settleFuel(f)
    }
    const progress = f.elapsed/f.duration
    const pumped = Math.floor(progress*f.ml)
    if (f.last === pumped) return
    // Keep canvas uploads below 10 Hz even on a 120 Hz screen.
    if (f.lastFrame !== Math.floor(f.elapsed*10)) {
      f.lastFrame = Math.floor(f.elapsed*10)
      world.spbu.readout(pumped, grades[f.grade].rate)
    }
    f.last = pumped
    $('#fuelProgress progress').value = progress
    writeText('#fuelProgress span',litres(pumped)+' • '+rupiah(pumped*grades[f.grade].rate))
  }
  function settleFuel({id,grade,ml,expected,serial}) {
    const result = trips.account.refuel(id,grade,ml,expected,serial)
    updateWallet()
    if (result !== 'bought') return toast('Pengisian gagal • Periksa saldo dan tangki')
    if (grade === 'aid') return toast('Bantuan darurat • '+litres(ml)+' gratis')
    const {name,rate} = grades[grade]
    world.spbu.readout(ml,rate)
    dialog('SPBU Manahan',`<section class="fuelPanel" id="fuelDone">
      <div class="fuelLine"><b>Lunas • Jalur 01</b><span>${fleet[id][0]}</span></div>
      <p>${name} • ${litres(ml)} × ${rupiah(1000*rate)} / L</p>
      <div class="fuelLine">Total dibayar<strong>${rupiah(ml*rate)}</strong></div>
      <div class="fuelLine">Isi tangki<b>${litres(tank.amount(id))}</b></div>
      <div class="fuelLine">Sisa saldo<b>${rupiah(trips.account.data.balance)}</b></div>
      <button class="yellow" id="fuelLeave">Lanjut berkendara</button></section>`)
    $('#fuelLeave').onclick = close
  }
  function fuelHud() {
    const visible = !!driving(), gauge = $('#fuel')
    if (gauge.hidden === visible) gauge.hidden = !visible
    if (!visible) return
    const job = duty()
    const ml = job ? (job === lastDuty ? dutyFuel : specs[id].capacity) : tank.amount(id)
    const pct = Math.ceil(ml*100/specs[id].capacity)
    const hint = pumpHint()
    const title = job ? 'Dinas '+pct+'%' : filling ? 'Mengisi…' : !ml ? 'Habis' :
      hint === 'Isi BBM' && Math.abs(velocity)>=.05 ? 'Berhenti' : hint || pct+'%'
    writeText('#fuel b',title)
    if (gauge.dataset.pct !== String(pct)) {
      gauge.dataset.pct = pct
      gauge.style.setProperty('--fill',pct+'%')
      gauge.classList.toggle('low',pct<=10)
    }
    gauge.classList.toggle('ready',title==='Isi BBM')
  }
  $('#fuel').onclick = $('#fuelProgress button').onclick = fuelMenu
  window.addEventListener('pagehide',stopFill)
  function visitPump() {
    close()
    if (foot.active) select(id)
    const s = world.spbu
    spawn(...s.at(pumpLane,pumpEntry),s.b,-s.a)
    el = .067
    az = -.095
    zoom = id === 0 ? 1.57 : 1.2
    toast('SPBU Manahan • Berhenti di jalur 01')
  }
  function bigmap() {
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) {
      const c=fire.current
      const target=fire.status(x,z,velocity)
      const label=c.phase==='drive'?'Parkir damkar':c.phase==='rescue'?'Evakuasi warga':c.refilling?'Isi ulang':'Titik api'
      dialog('Peta damkar',`<canvas id="bigmap" width="${overview.width/4}" height="${overview.height/4}"></canvas>
        <p>${label} • ${c.job.area} · ${Math.ceil(target.meters)} m. Ikuti garis merah. Pindah lokasi dinonaktifkan selama tugas.</p>
        <div class="row"><button id="callInfo">Detail tugas</button><button class="yellow" id="callResume">Lanjut</button></div>`)
      mapDraw($('#bigmap').getContext('2d'),true)
      $('#callInfo').onclick=brigade.status
      $('#callResume').onclick=close
      return
    }
    const ride = motorJob()
    if (ride) {
      const trip = ride.status(x, z, velocity)
      dialog('Peta order', `<canvas id="bigmap" width="${overview.width/4}" height="${overview.height/4}"></canvas>
        <p>${trip.action} • ${trip.label} · ${Math.ceil(trip.distance)} m. Pindah lokasi dinonaktifkan selama order.</p>
        <div class="row"><button id="orderInfo">Detail order</button><button class="yellow" id="rideOn">Lanjut</button></div>`)
      mapDraw($('#bigmap').getContext('2d'), true)
      $('#orderInfo').onclick = orderStatus
      $('#rideOn').onclick = close
      return
    }
    if (foot.transition) return
    if (foot.taxi) return toast('Turun dari becak terlebih dahulu')
    if (bus.role) return busMenu()
    if (line.role) return trainMenu()
    dialog(
      'Peta Solo',
      '<canvas id="bigmap" width="' + overview.width / 4 + '" height="' + overview.height / 4 + '"></canvas><div class="stations"><button id="purwosari" class="yellow">Stasiun Purwosari</button><button id="soloKota" class="yellow">Stasiun Solo Kota</button><button id="balapan" class="yellow">Stasiun Solo Balapan</button><button id="manahan" class="yellow">Stadion Manahan</button></div><p>Biru muda: rel Balapan • Merah: Batara Kresna • Krem: stasiun • Jingga: halte BST • Toska: pangkalan becak • Kuning: tujuan. Klik peta untuk pindah lokasi. Pindah lokasi membatalkan perjalanan aktif.</p><div class="row"><button>Sriwedari</button><button>Ngarsopuro</button><button>Gladag</button><button>Pasar Triwindu</button><button>Radya Pustaka</button><button id="danarHadi">Danar Hadi</button><button>Pasar Pon</button><button>Zebra Cross</button><button>City Walk</button><button id="jawaGambir">Jawa 4–Gambir Anom</button></div><div class="shortcuts"><button class="yellow" id="goWarung">Warung Sari</button><button id="goMarket">Minimarket Laras</button><button id="goSpbu">SPBU Manahan</button><button id="rank">Pangkalan becak Ngarsopuro</button><button id="platform">Peron terdekat</button><button id="returnCar">Kendaraan saya</button></div>',
    )
    $('#purwosari').onclick = () => {
      spawn(-2640, -898, 0, -1)
      el = 0.036
      zoom = 1.32
      close()
    }
    $('#soloKota').onclick = () => {
      spawn(...stationPoint(1, 36), -0.589, 0.808)
      el = 0.056
      zoom = 1.35
      close()
    }
    $('#balapan').onclick = () => {
      const [a, b] = balapanAxis
      spawn(...balapanPoint(0, 21), b, -a)
      el = 0.055
      zoom = 1.35
      close()
    }
    $('#manahan').onclick = () => {
      const [a, b] = stadiumAxis
      spawn(...stadiumPoint(0, 154), b, -a)
      el = .045
      zoom = cam.aspect < 1 ? 2.48 : 1.4
      close()
    }
    for (const { id, name, x, z, dir } of palaceStops) {
      const button = document.createElement('button')
      button.id = id
      button.textContent = name
      button.className = 'yellow'
      button.onclick = () => {
        const [a, b] = palaceAxis
        spawn(...palacePoint(x, z), -dir * b, dir * a)
        el = .07
        zoom = cam.aspect < 1 ? 2.25 : 1.45
        close()
      }
      $('.stations').append(button)
    }
    const pasarButton = document.createElement('button')
    pasarButton.id = 'pasarGede'
    pasarButton.className = 'yellow'
    pasarButton.textContent = 'Pasar Gede'
    pasarButton.onclick = () => {
      const [a,b] = pasarAxis
      spawn(...pasarPoint(...pasarArrival), b, -a)
      // Raise the portrait view above the island, keeping the roof in frame.
      el = cam.aspect < 1 ? .226 : .032
      zoom = cam.aspect < 1 ? 2.65 : 1.76
      close()
    }
    $('.stations').append(pasarButton)
    const heritageButton = document.createElement('button')
    heritageButton.id = 'heritage'
    heritageButton.className = 'yellow'
    heritageButton.textContent = 'The Heritage Palace'
    heritageButton.onclick = () => {
      const [a,b] = heritageAxis
      spawn(...heritagePoint(...heritageArrival), b, -a)
      el = cam.aspect < 1 ? .134 : .058
      zoom = cam.aspect < 1 ? 2.62 : 1.52
      close()
    }
    $('.stations').append(heritageButton)
    function stopButtons(stops) {
      const destinations = document.createElement('div')
      destinations.className = 'kartasura-stops'
      for (const site of stops) {
        const button = document.createElement('button')
        button.id = site.id
        button.className = 'yellow'
        button.textContent = site.name
        button.onclick = () => {
          const [a,b] = site.axis
          spawn(...site.at(...site.arrival), b, -a)
          el = cam.aspect < 1 ? .19 : .1
          zoom = cam.aspect < 1 ? 2.55 : 1.55
          if (stops === wonogiriStops) {
            el = cam.aspect < 1 ? .16 : .075
            zoom = Math.min(cam.aspect < 1 ? 2.7 : 1.65, 19 / fleet[id][6])
          }
          if (stops === southStops) {
            // Keep the lens off the opposite shopfront on narrow approaches.
            el = cam.aspect < 1 ? .135 : .058
            if (site.id !== 'parkMall') zoom = Math.min(zoom, (site.id === 'jamu' ? 13 : 8) / fleet[id][6])
          }
          close()
        }
        destinations.append(button)
      }
      return destinations
    }
    const destinations = stopButtons(kartasuraStops)
    const southern = stopButtons(southStops)
    const eastern = stopButtons(wonogiriStops)
    $('.stations').after(destinations,southern,eastern)
    if (atBalapan(x, z)) $('#platform').textContent = 'Peron Solo Balapan'
    $('#platform').onclick = () => {
      if (atBalapan(x, z)) {
        close()
        onFoot(...balapanPoint(1, -25.6), Math.atan2(-balapanAxis[0], -balapanAxis[1]))
        return
      }
      const index = train.platforms.indexOf(foot.platform(x, z))
      close()
      goPlatform(index)
    }
    $('#goSpbu').onclick = visitPump
    $('#goMarket').onclick = () => {
      close()
      onFoot(...world.market.at(0, -5), world.market.yaw)
      el = .02
      zoom = cam.aspect < 1 ? 1.85 : 1.52
    }
    $('#goWarung').onclick = () => {
      close()
      onFoot(...world.warung.at(0, -4.6), world.warung.yaw)
      el = .03
      zoom = cam.aspect < 1 ? 1.85 : 1.48
    }
    $('#rank').onclick = () => {
      const cab = foot.ranks[2]
      const [u, v, a, b] = world.mainAt(cab.start, -9)
      close()
      onFoot(u, v, Math.atan2(-a, -b) - PI / 2)
    }
    $('#returnCar').hidden = !foot.parked
    $('#returnCar').onclick = () => {
      const point = foot.exit(foot.parked)
      if (!point) return
      close()
      onFoot(...point, foot.parked.angle)
    }
    const cv = $('#bigmap')
    const tabs = document.createElement('div')
    tabs.className = 'map-regions'
    tabs.innerHTML = '<button id="cityView">Solo &amp; Kartasura</button><button id="southView">Solo → Sukoharjo</button><button id="wonogiriView">Sukoharjo → Wonogiri</button>'
    cv.before(tabs)
    const info = $('#content p')
    const legend = info.textContent
    let region
    function showRegion(value) {
      region = value
      destinations.hidden = region !== 'city'
      southern.hidden = region !== 'south'
      eastern.hidden = region !== 'wonogiri'
      for (const name of ['city','south','wonogiri'])
        $('#'+name+'View').setAttribute('aria-pressed', region === name)
      const c = cv.getContext('2d')
      if (region === 'city') mapDraw(c, true)
      else drawSouth(c, data, footprint, x, z, angle, region === 'wonogiri')
      info.textContent = region === 'city' ? legend : (region === 'south'
        ? 'Utara di kiri. Garis kuning menunjukkan jalan dari Gading ke Sukoharjo.'
        : 'Ikuti garis kuning dari Jl. Veteran melalui Nguter ke pusat Wonogiri.')
        + ' Ketuk jalan untuk pindah dan membatalkan perjalanan aktif.'
    }
    for (const name of ['city','south','wonogiri']) $('#'+name+'View').onclick = () => showRegion(name)
    showRegion(z >= 12900 ? 'wonogiri' : z >= 1800 ? 'south' : 'city')
    cv.onclick = (e) => {
      const rect = cv.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width, py = (e.clientY - rect.top) / rect.height
      const destination = region === 'wonogiri' ? wonogiriShortcut(px,py) : region === 'south' && southShortcut(px,py)
      if (destination) return $('#'+destination).click()
      const [u, v] = ({south:southPoint, wonogiri:wonogiriPoint, city:mapPoint})[region](px,py)
      if (!inCity(u, v, 0)) {
        $('#content p').textContent = 'Di luar area permainan. Pilih ruas jalan pada peta.'
        return
      }
      const shortcut = stationShortcut(u, v)
      if (shortcut) return $('#' + shortcut).click()
      const r = nearest(u, v, world.roads)
      if (!inCity(r.u, r.v) || foot.platform(r.u, r.v).sample(r.u, r.v).height) {
        $('#content p').textContent = 'Pilih jalan di dalam batas peta dan di luar peron.'
        return
      }
      if (train.motion.blocks(r.u, r.v, fleet[id][4])) {
        $('#content p').textContent = 'Kereta sedang melintas. Pilih jalan lain.'
        return
      }
      if (world.blocked(r.u, r.v, fleet[id][4]) || clipsShelter(r.u, r.v, Math.atan2(-r.a, -r.b))) {
        $('#content p').textContent = 'Ruas terlalu sempit. Pilih jalan lain.'
        return
      }
      spawn(r.u, r.v, r.a, r.b)
      close()
    }
    document.querySelectorAll('.row button').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (b.id === 'jawaGambir' || b.id === 'danarHadi') {
            const zone = b.id === 'jawaGambir' ? jawaGambir : danarHadi
            // Stay on the sidewalk on foot. Face approaching traffic from
            // the front of the player's vehicle without moving any NPC.
            if (foot.active) {
              // Avoid narrow storefronts and leave room to start walking.
              const pavement = zone === jawaGambir ? -195 : zone.arrival
              const spot = [0, -1, 1, -2, -3, 2, 3].map(dx => world.mainAt(pavement + dx, -9.2))
                .find(([u, v, tx, tz]) => foot.free(u, v) && foot.free(u - tx, v - tz))
              if (!spot) {
                close()
                return toast('Trotoar sedang padat. Coba lagi sebentar.')
              }
              const [u, v, tx, tz] = spot
              onFoot(u, v, Math.atan2(tx, tz) + .48)
              // Keep the lens in front of the shop awnings.
              foot.first = true
              el = .23
            } else {
              const X = arrivalSlot(zone, traffic, fleet[id][3])
              if (X === null) {
                close()
                return toast(b.textContent + ' sedang padat. Coba lagi sebentar.')
              }
              resetAt(X)
              az = zone === jawaGambir ? PI - .23 : -PI / 2 + .29
              el = zone === jawaGambir ? .29 : .165
              zoom = zone === jawaGambir ? 1.17 : .96
            }
          } else if (i === 3) {
            spawn(242, -95, 0.969, 0.247)
            el = 0.046
            zoom = 1.19
          } else if (i === 0 || i === 4) {
            resetAt(i === 0 ? -729 : -595)
            // Move the chase camera clear of the rank directly behind the car.
            az = -PI / 2 + (i === 0 ? 0.18 : 0.29)
            el = 0.165
            zoom = i === 0 ? 0.86 : 0.96
          } else if (i === 6) {
            resetAt(264)
            az = 0.85
            el = 0.093
          } else if (i === 7) {
            resetAt(193)
            el = 0.245
            zoom = 1.04
          } else if (i === 8) {
            const [u, v, a, b] = world.mainAt(264, -4.25)
            spawn(u, v, a, b)
            az = 2.05
            el = 0.455
            zoom = 1.08
          } else resetAt(i === 1 ? 148 : 850)
          close()
        }),
    )
  }
  let photos
  function chooseVehicle(i, career) {
    if (!foot.active && clipsShelter(x,z,angle,i)) return toast('Beri jarak dari halte sebelum mengganti kendaraan')
    if (!trips.account.equip(career ? i : null)) return toast('Kendaraan belum dimiliki')
    if (foot.active) {
      const r = nearest(x, z, world.roads)
      if (
        world.blocked(r.u, r.v, fleet[i][4]) ||
        clipsShelter(r.u, r.v, Math.atan2(-r.a, -r.b), i) ||
        line.blocks(r.u, r.v, fleet[i][4]) ||
        foot.platform(r.u, r.v).sample(r.u, r.v).height
      )
        resetAt()
      else spawn(r.u, r.v, r.a, r.b)
    }
    select(i)
    toast(career ? 'Mode karier • '+fleet[i][0] : 'Mode bebas • '+fleet[i][0])
  }
  function garage() {
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) return brigade.status()
    if (motorJob()) return orderStatus()
    if (foot.transition) return
    if (foot.taxi) return toast('Turun dari becak terlebih dahulu')
    if (bus.role) return busMenu()
    if (line.role) return trainMenu()
    if (!photos) {
      const s = new T.Scene(),
        c = new T.PerspectiveCamera(35, 1.82, 0.05, 100),
        can = document.createElement('canvas')
      can.width = 360
      can.height = 198
      s.environment = env
      s.add(new T.HemisphereLight(0xffffff, 0xffe1db, 1.92))
      const l = new T.DirectionalLight(0xffffea, 2.2)
      s.add(l)
      l.position.set(4, 6, -2)
      renderer.setPixelRatio(1)
      renderer.setSize(360, 198, false)
      photos = vehicles.map(({ g, parts }, i) => {
        if (parts.rider) parts.rider.visible = false
        s.add(g)
        g.visible = true
        g.position.set(0, 0, 0)
        g.rotation.set(0, 0, 0)
        const h = [0.59,0.64,0.61,0.55,0.115,2.59,1.71,1.71,0.63,0.88,1.85,1.7,.64,.715][i]
        const d = [5.51, 2.49, 2.45, 2.23, 1.17, 11.26, 8.93, 8.93, 2.53, 3.56, 9.35, 9.35, 2.49, 2.87][i]
        c.position.set(d * 0.78, h + d * (i === 4 ? .55 : .26), -d * 0.63)
        c.lookAt(0, h, i === 5 ? -1 : 0)
        renderer.render(s, c)
        can.getContext('2d').clearRect(0, 0, 360, 198)
        can.getContext('2d').drawImage(game, 0, 0)
        s.remove(g)
        if (parts.rider) parts.rider.visible = true
        return can.toDataURL()
      })
      scene.add(model)
      resize()
      view(0)
      pipeline.draw()
    }
    dealer.board()
  }
  const dealer = showroom({
    account:trips.account, fleet, dialog, photos:()=>photos, current:()=>id,
    updateWallet, preview:inspect,
    drive(i,career) {
      if (inspection) leaveStudio()
      else close()
      chooseVehicle(i,career)
    },
  })
  // Reuse the game's renderer, switching to a small studio without reloading the models.
  const studio = new T.Scene(),
    studioCam = new T.PerspectiveCamera(35, 1, 0.04, 80)
  const spotlight = new T.DirectionalLight(0xfff5df, 2.6),
    rim = new T.DirectionalLight(0xc6dcff, 2.7)
  spotlight.position.set(-3, 5, -4)
  rim.position.set(4, 3, 6)
  studio.add(spotlight, rim, new T.HemisphereLight(0xfffffe, 0x77859b, 1.48))
  // Large reflected strip lights describe the curvature of paint and glass.
  // This environment is uploaded only when the turntable is opened.
  const softboxes = texture(1024,512,(ctx,w,h)=>{
    const grad=ctx.createLinearGradient(0,0,0,h)
    for(const [p,color] of [[0,'#d3dbe2'],[.34,'#4b5666'],[.5,'#17212f'],[.54,'#696e79'],[1,'#272b36']])
      grad.addColorStop(p,color)
    ctx.fillStyle=grad
    ctx.fillRect(0,0,w,h)
    for (const [x,y,width,height] of [[40,102,256,39],[648,95,303,48],[343,155,87,102],[474,193,196,17],[763,214,192,23],[122,175,24,110]]){
      ctx.fillStyle='#ffffff'
      ctx.fillRect(x,y,width,height)
    }
  })
  softboxes.mapping=T.EquirectangularReflectionMapping
  studio.environment = softboxes
  studio.environmentIntensity = 1.24
  studio.background = texture(4, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#121b27')
    g.addColorStop(0.26, '#637482')
    g.addColorStop(0.61, '#637482')
    g.addColorStop(1, '#1c2832')
    c.fillStyle = g
    c.fillRect(0, 0, 4, 256)
  })
  const floor = new T.Mesh(
    new T.PlaneGeometry(160, 160),
    new T.MeshStandardMaterial({ color: 0x454f5d, roughness: 0.57, metalness: 0.18 }),
  )
  floor.rotation.x = -PI / 2
  studio.add(floor)
  // Floor markings for the dealer, scaled to the displayed vehicle's footprint.
  const dialMap = texture(512,512,c=>{
    c.translate(256,256)
    c.lineWidth=2
    c.strokeStyle='#b3f6eeaa'
    c.beginPath()
    c.arc(0,0,234,0,2*PI)
    c.stroke()
    for(let i=0;i<120;i++){
      c.rotate(PI/60)
      c.fillStyle=i%10 ? '#c4eff293' : '#ffda5c'
      c.fillRect(-1,238,2,i%10 ? 5 : 12)
    }
    c.strokeStyle='#ffd246'
    c.lineWidth=4
    for(let i=0;i<4;i++){
      c.rotate(PI/2)
      c.beginPath()
      c.arc(0,0,234,0,.32)
      c.stroke()
    }
  })
  const markings = new T.Mesh(new T.PlaneGeometry(1,1),
    new T.MeshBasicMaterial({map:dialMap,transparent:true,depthWrite:false}))
  markings.rotation.x=-PI/2
  studio.add(markings)
  studio.fog = new T.Fog(0x637482, 12, 35)
  let inspection = false,
    showIndex = 0,
    studioPage = null,
    fromGarage = false,
    spin = 0,
    lift = 0,
    dolly = 1,
    dirty = false
  function showVehicle(i) {
    if (vehicles[showIndex].parts.rider) vehicles[showIndex].parts.rider.visible = true
    studio.remove(vehicles[showIndex].g)
    showIndex = (i + fleet.length) % fleet.length
    const obj = vehicles[showIndex].g
    if (vehicles[showIndex].parts.wipers) vehicles[showIndex].parts.wipers.visible = true
    if (vehicles[showIndex].parts.rider) vehicles[showIndex].parts.rider.visible = false
    studio.add(obj)
    obj.visible = true
    obj.position.set(0, 0, 0)
    obj.rotation.set(0, 0, 0)
    spin = showIndex === 5 ? -2.12 : showIndex === 9 ? 2.41 : 2.25
    lift = showIndex === 4 ? 0.56 : 0.215
    dolly = 1
    dirty = true
    $('#showName').textContent = fleet[showIndex][0]
    $('#count').textContent = String(showIndex + 1).padStart(2, '0') + ' / ' + fleet.length
    if (selling()) dealer.detail(showIndex)
  }
  function selling() {
    return studioPage==='dealer'||studioPage==='personal'
  }
  function browse(delta) {
    const order=selling()?catalog:null
    showVehicle(order ? order[(order.indexOf(showIndex)+delta+order.length)%order.length] : showIndex+delta)
  }
  function inspect(start=id, page=null) {
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) return brigade.status()
    if (motorJob()) return orderStatus()
    if (foot.transition) return
    close()
    benchmark.suspend()
    inspection = true
    keys = {}
    drag = false
    document.body.classList.add('inspect')
    sounds?.silence()
    fromGarage = page !== null
    studioPage = page ?? (trips.account.garage.active!==null ? 'personal' : null)
    $('#studio').classList.toggle('selling',selling())
    $('#choose').disabled=false
    $('#choose').textContent='Pakai kendaraan'
    $('#lotNote').textContent='Seret untuk memutar • Gulir untuk zoom'
    showVehicle(start)
  }
  function leaveStudio() {
    if (vehicles[showIndex].parts.rider) vehicles[showIndex].parts.rider.visible = true
    studio.remove(vehicles[showIndex].g)
    scene.add(model)
    inspection = false
    drag = false
    keys = {}
    document.body.classList.remove('inspect')
    $('#studio').classList.remove('selling')
    last = performance.now()
  }
  function studioBack() {
    leaveStudio()
    if (fromGarage) dealer.board(studioPage)
  }
  function useStudio() {
    if (selling()) return dealer.confirm()
    leaveStudio()
    chooseVehicle(showIndex,false)
  }
  $('#prev').onclick = () => browse(-1)
  $('#next').onclick = () => browse(1)
  $('#choose').onclick = useStudio
  $('#back').onclick = studioBack
  window.addEventListener('resize', () => {
    dirty = true
  })
  function renderStudio() {
    if (!dirty) return
    dirty = false
    const i = showIndex,
      h = [0.59, 0.636, 0.604, 0.55, 0.115, 2.59, 1.71, 1.71, 0.63, 0.88, 1.85, 1.7, .64, .715][i]
    const distance = [6.74, 3.12, 3.21, 2.96, 1.39, 14.97, 11.78, 11.78, 3.25, 5.36, 12.2, 12.2, 3.08, 3.55][i] * dolly
    studioCam.aspect = cam.aspect
    const large = i === 0 || [5,6,7,10,11].includes(i)
    const compact = innerHeight <= 520
    // Leave room for the specification strip and both rows of controls.
    const fit = selling() ? (compact ? (innerHeight < 360 ? 1.67 : 1.46) : (large ? 1.21 : 1.42)) : 1
    const d = distance * Math.max(fit, (large ? 1.62 : 1.1) / cam.aspect)
    markings.visible = selling()
    markings.scale.setScalar([6.55,2.92,2.94,2.68,1.24,12.4,10.25,10.25,2.98,4.6,10.25,10.25,2.84,3.22][i])
    markings.position.set(0,.003,i===5?-1.23:0)
    if (selling() && cam.aspect > 1)
      studioCam.setViewOffset(innerWidth,innerHeight,0,compact?13:16,innerWidth,innerHeight)
    else studioCam.clearViewOffset()
    studioCam.far = Math.max(132, d + 24)
    studioCam.updateProjectionMatrix()
    const center = i === 5 ? -1.23 : 0
    studioCam.position.set(
      sin(spin) * d * cos(lift),
      h + d * sin(lift),
      center + cos(spin) * d * cos(lift),
    )
    studioCam.lookAt(0, h, center)
    studio.fog.near = d + 3
    studio.fog.far = d + 14
    renderer.render(studio, studioCam)
  }
  function camera() {
    if (operator.current) {
      az = 0
      zoom = 1
      el = el > .66 ? .24 : 1.19
      return
    }
    if (bus.role) return changeBusView((busView + 1) % busViews.length)
    if (foot.active || foot.taxi) {
      foot.first = !foot.first
      el = foot.first ? 0.18 : 0.24
      return
    }
    if (line.role) return motionView((railView + 1) % views.length)
    mode = (mode + 1) % 4
    az = 0
    el = mode === 3 ? -0.22 : 0.24
    zoom = 1
    heading = angle
    if (mode === 3) {
      free.set(x + sin(angle) * 10, 6, z + cos(angle) * 10)
      el = 0.42
    }
    toast(names[mode] + (mode === 3 ? ' • IJKL, U/O, seret' : ''))
  }
  async function full() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      toast('Layar penuh tidak tersedia')
    }
  }
  function reset() {
    if (freight.current) return shipping.status()
    if (operator.current) return earthworks.status()
    if (fire.current) return brigade.status()
    if (motorJob()) return orderStatus()
    if (foot.taxi) return interact()
    if (foot.active) {
      const point = foot.exit(foot.parked)
      if (point) onFoot(...point, foot.parked.angle)
      else toast('Tempat parkir terhalang')
      return
    }
    let r = nearest(x, z, world.roads)
    if (
      train.motion.blocks(r.u, r.v, fleet[id][4]) ||
      world.blocked(r.u, r.v, fleet[id][4]) ||
      clipsShelter(r.u, r.v, Math.atan2(-r.a, -r.b)) ||
      !inCity(r.u, r.v, 18)
    )
      resetAt()
    else spawn(r.u, r.v, r.a, r.b)
    toast('Kembali ke jalan')
  }
  $('#garage').onclick = $('#current').onclick = garage
  $('#cam').onclick = camera
  $('#map').onclick = bigmap
  $('#guide').onclick = help
  $('#pause').onclick = pause
  $('#audio').onclick = audio
  $('#full').onclick = full
  const key = (e) =>
    ({ arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd' })[e.key.toLowerCase()] ||
    e.key.toLowerCase()
  onkeydown = (e) => {
    const k = key(e)
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (inspection) {
      if (dealer.sale.open || e.repeat) return
      if (k === 'a' || k === 'd') browse(k === 'd' ? 1 : -1)
      if (k === 'escape' || k === 't') studioBack()
      if (k === 'enter') {
        e.preventDefault()
        useStudio()
      }
      return
    }
    if (modal.open) {
      if (!e.repeat && (k === 'm' || k === 'g' || k === 'p' || k === '4' || k === 'n' || k === 'y')) close()
      return
    }
    if ([' ', 'w', 's', 'a', 'd', 'escape'].includes(k)) e.preventDefault()
    if (e.repeat) return
    if (k === '7') return fuelMenu()
    if (k === 'x' || (k === 'e' && (foot.active || foot.taxi || line.role || bus.role || id !== 5))) {
      e.preventDefault()
      interact()
      return
    }
    keys[k] = 1
    if (k === '5') return openTime()
    if (k === '6') return skyMenu.open()
    if (['1', '2', '3'].includes(k)) return skyMenu.quick(Number(k) - 1)
    if (k === 'z' && fire.current && foot.active) return
    if (k === 'z' && foot.active) {
      const next = choices.findIndex((button) => button.dataset.mode === foot.guide) + 1
      return selectGuide(choices[next]?.dataset.mode ?? null)
    }
    if (k === 'z') return honk()
    if (k === 'y') return busMenu()
    if (line.role || bus.role) {
      ;({
        c: camera,
        n: trainMenu,
        k: () => line.closeDoors(),
        l: () => line.togglePower(),
        e: alight,
        h: changeDuty,
        p: pause,
        escape: pause,
        v: audio,
        f: full,
      })[k]?.()
      return
    }
    ;({
      n: trainMenu,
      h: toggleSiren,
      b: serve,
      4: workMenu,
      c: camera,
      t: foot.taxi ? null : inspect,
      g: garage,
      r: reset,
      m: bigmap,
      v: audio,
      f: full,
      p: pause,
      escape: pause,
      '?': help,
    })[k]?.()
  }
  onkeyup = (e) => (keys[key(e)] = 0)
  onblur = () => {
    keys = {}
    line.releasePower()
    drag = false
  }
  game.onpointerdown = (e) => {
    game.setPointerCapture(e.pointerId)
    drag = true
  }
  game.onlostpointercapture = () => (drag = false)
  game.onpointermove = (e) => {
    if (!drag) return
    if (inspection) {
      spin -= e.movementX * 0.009
      lift = clamp(lift + e.movementY * 0.007, 0.015, 1.43)
      dirty = true
      return
    }
    az -= e.movementX * 0.006
    el = clamp(el + e.movementY * 0.006, line.role || bus.role || mode === 3 ? -1.4 : 0.03, 1.4)
  }
  game.onwheel = (e) => {
    if (inspection) {
      dolly = clamp(dolly + e.deltaY * 0.001, 0.53, 1.6)
      dirty = true
      return
    }
    zoom = clamp(zoom + e.deltaY * 0.001, 0.68, 2.7)
  }
  const driver = new T.Group()
  cam.add(driver)
  scene.add(cam)
  const plastic = new T.MeshStandardMaterial({ color: 0x171b22 })
  const dash = new T.Mesh(new T.BoxGeometry(2.5, 0.46, 0.62), plastic)
  dash.position.set(0, -0.57, -0.94)
  driver.add(dash)
  const steering = new T.Mesh(new T.TorusGeometry(0.194, 0.019, 12, 36), plastic)
  steering.position.set(0, -0.25, -0.53)
  steering.rotation.x = -0.26
  driver.add(steering)
  const dial = texture(256, 128, () => {}),
    gaugeBox = new T.Mesh(new T.PlaneGeometry(0.27, 0.135), new T.MeshBasicMaterial({ map: dial }))
  gaugeBox.position.set(0, -0.178, -0.638)
  driver.add(gaugeBox)
  const followVehicle = vehicleCamera(world)
  const followBus = vehicleCamera(world)
  function roadView(dt) {
    const [, , , , , h, d] = fleet[id],
      a = heading + az
    model.position.set(x, 0.036, z)
    model.rotation.set(
      0,
      angle,
      player.parts.fork || player.parts.bikeFork
        ? turn * Math.min(0.39, Math.abs(velocity) * 0.035)
        : 0,
      'YXZ',
    )
    const truck = !!player.parts.truckWheel
    const motorcycle = Boolean(player.parts.fork)
    const openSeat = filling && player.parts.filler
    if (player.parts.rider) player.parts.rider.visible = mode !== 1 && !openSeat
    model.visible = mode !== 1 || id === 0 || id === 9 || motorcycle || truck
    driver.visible = mode === 1 && id !== 0 && id !== 9 && !motorcycle && !truck
    if (freight.current && mode === 0 && freight.current.phase !== 'drive') {
      const c = freight.current
      const side = c.job.id === 1 && c.phase !== 'unloading' ? -1 : 1
      const yaw = angle + az + side * (c.phase === 'unloading' ? .83 : .56)
      const dist = Math.max(13.8, 5.9 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect)) * zoom
      const pitch = clamp(el + .1, .12, 1.35)
      const rear = c.phase === 'unloading' ? 1.45 : 0
      const u = x - side * 1.8 * cos(angle) + rear * sin(angle)
      const v = z + side * 1.8 * sin(angle) + rear * cos(angle)
      cam.position.set(u + sin(yaw) * dist * cos(pitch), 2 + dist * sin(pitch), v + cos(yaw) * dist * cos(pitch))
      cam.lookAt(u, 2, v)
      return
    }
    if (operator.current) {
      const pitch = clamp(el + .19, .28, 1.42)
      const distance = Math.max(13.65, 7.65 / (Math.tan(cam.fov * Math.PI / 360) * cam.aspect)) * zoom
      cam.position.set(x + sin(az) * cos(pitch) * distance, 1.36 + sin(pitch) * distance,
        z - 1.8 + cos(az) * cos(pitch) * distance)
      cam.lookAt(x, 1.36, z - 1.8)
      return
    }
    if (mode === 1) {
      if (id === 0) cam.position.set(x - sin(angle) * 0.4, 0.99, z - cos(angle) * 0.4)
      else if (id === 9)
        cam.position.set(0, 1.98, 0.48).applyQuaternion(model.quaternion).add(model.position)
      else if (truck) cam.position.set(.56,2.41,-2.29).applyQuaternion(model.quaternion).add(model.position)
      else if (motorcycle) {
        cam.position.set(0, id === 13 ? 1.527 : 1.424, 0.184).applyQuaternion(model.quaternion).add(model.position)
      } else cam.position.set(x, h, z)
      // Keep the digital cluster above the fuel button on short portrait screens.
      const tilt = id === 13 && cam.aspect < 1 ? clamp(370 / innerHeight - .385, .055, .225) : 0
      cam.rotation.set(
        (id === 9 ? 0.135 : motorcycle || truck ? -0.067 : id === 0 ? 0.067 : 0.11) - el * 0.62 - tilt,
        angle + az,
        motorcycle ? model.rotation.z : 0,
        'YXZ',
      )
      const kph = Math.round(Math.abs(velocity) * 3.6)
      if (dial.userData.last !== kph) {
        const dc = dial.image.getContext('2d')
        dc.fillStyle = '#101922'
        dc.fillRect(0, 0, 256, 128)
        dc.fillStyle = '#ffcf21'
        dc.font = 'bold 54px Arial'
        dc.textAlign = 'center'
        dc.fillText(kph + ' km/h', 128, 84)
        dial.needsUpdate = true
        dial.userData.last = kph
      }
      dash.visible = steering.visible = id === 0 || id === 5 || id === 6 || id === 7
    } else if (mode === 3) {
      const fw = ((keys.i || 0) - (keys.k || 0)) * dt * 14,
        rt = ((keys.l || 0) - (keys.j || 0)) * dt * 14
      free.x += -sin(a) * fw + cos(a) * rt
      free.z += -cos(a) * fw - sin(a) * rt
      free.y = clamp(free.y + ((keys.o || 0) - (keys.u || 0)) * dt * 10, 1, 90)
      cam.position.copy(free)
      cam.rotation.set(-el, a, 0, 'YXZ')
    } else {
      const spin = a + (mode === 2 ? clock * 0.23 : 0),
        dist = d * zoom * (mode === 2 ? 1.43 : 1)
      let pitch = el + (mode === 2 ? 0.15 : 0)
      if (
        mode === 0 &&
        world.blocked(x + sin(spin) * dist * cos(pitch), z + cos(spin) * dist * cos(pitch), 0.18)
      )
        pitch = Math.max(pitch, 1.12)
      const y = h * 0.82 + dist * sin(pitch)
      cam.position.set(x + sin(spin) * dist * cos(pitch), y, z + cos(spin) * dist * cos(pitch))
      // Keep both helmets and the scooter in frame when orbiting a passenger.
      const focus = openSeat ? .94 : id === 13 ? 1.23 : motorJob() ? (innerWidth < 360 ? 1.05 : 1.25) : h * 1.36
      followVehicle(cam.position, x, focus, z, clock, fleet[id][3] + 0.85)
      cam.lookAt(x, focus, z)
    }
  }
  // One short-range beam follows the player. Keep it in the scene at zero
  // intensity when parked to avoid recompiling every lit material on exit.
  const beam = new T.SpotLight(0xffefd6, 0, 28, 0.48, 0.67, 2)
  scene.add(beam, beam.target)
  function view(dt) {
    if (!line.role && !bus.role && !foot.active && !foot.taxi) roadView(dt)
    foot.draw(cam, x, z, angle, (foot.taxi ? angle : heading) + az, el, zoom, velocity, clock)
    train.draw(cam, railView, az, el, zoom)
    showGates(cam.position.x,cam.position.z,clock)
    coach.draw(bus, cam, busView, az, el, zoom)
    if (bus.role && busView === 2) {
      followBus(cam.position, x, 1.55, z, clock, 4.9, foot.parked)
      cam.lookAt(x, 1.55, z)
      cam.rotateX(-el)
    }
    vehicles[6].parts.flash.forEach((m, i) => {
      m.emissiveIntensity = (siren || fire.current) && Math.floor(clock * 4) % 2 === i ? 3 : .28
    })
    climate.update(clock, bus.role ? busView !== 2 : line.role ? railView !== 2 : !foot.active && mode === 1)
    skyMenu.refresh()
    const driving = !line.role && !bus.role && !foot.active && !foot.taxi
    const spray = driving && [0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13].includes(id)
    mist.update(clock, climate, model, fleet[id], driving && mode === 1 && id === 0, spray ? velocity : 0)
    if (player.parts.wipers) player.parts.wipers.visible = !mist.pane.visible
    const dark = 1 - T.MathUtils.smoothstep(climate.elevation, 0, 12)
    const lamps = driving && [0, 1, 2, 6, 7, 8, 10, 11, 12, 13].includes(id)
      ? Math.max(dark, .68 * climate.lampDemand) : 0
    if (player.parts.headlight) player.parts.headlight.emissiveIntensity = .52 + 3.28 * lamps
    beam.intensity = lamps * 380
    // Reuse the headlamp while the ignition is off. Avoid a new light and
    // shader recompilation when switching between street and forecourt.
    beam.angle = filling ? 1.09 : .48
    if (filling) {
      const [u,v] = world.spbu.at(-.85,1.5)
      beam.position.set(u,5.24,v)
      beam.target.position.set(x,0,z)
      beam.intensity = 16+dark*68
      if (player.parts.headlight) player.parts.headlight.emissiveIntensity = .15
    } else if (lamps) {
      const nose = fleet[id][3]
      beam.position.set(x - sin(angle) * nose, id === 0 ? 0.64 : 0.94, z - cos(angle) * nose)
      beam.target.position.set(x - sin(angle) * (nose + 8), 0, z - cos(angle) * (nose + 8))
    }
    if (freight.current) showFreight(freight.current)
    if (operator.current) showOperator(operator.current)
    showFire(clock,cam,x,z)
    showStands(clock, cam)
    showOjek()
    showOrderMarker(clock, cam)
    showCourier(clock, cam)
    world.spbu.show(cam.position.x,cam.position.z,climate.elevation)
    world.show(cam.position.x, cam.position.z, clock)
    showCabs(cam.position.x, cam.position.z)
    activity(clock, cam.position.x, cam.position.z, cam)
    if (Math.hypot(sun.target.position.x - x, sun.target.position.z - z) > 14 || !sun.shadow.map) {
      sun.target.position.set(x, 0, z)
      sun.position.copy(sun.target.position).add(climate.direction)
      sun.shadow.needsUpdate = true
      sun.shadow.autoUpdate = !soft
    }
  }
  const input = (a, b) => (keys[a] || 0) - (keys[b] || 0)
  function tick(dt) {
    // Return the work vehicle when the player regains control, including after a cancellation.
    const personal=trips.account.garage.active
    if (personal!==null && id!==personal && !foot.active && !foot.taxi && !foot.transition &&
        !bus.role && !line.role && !trips.current && !motorJob() && !operator.current && !fire.current && !freight.current) {
      if (clipsShelter(x,z,angle,personal) || world.blocked(x,z,fleet[personal][4]) || line.blocks(x,z,fleet[personal][4])) resetAt()
      select(personal)
    }
    climate.daylight.advance(dt)
    clock += dt
    world.market.advance(dt, x, z)
    world.warung.advance(clock, dt, x, z)
    const [, , , base, r] = fleet[id]
    const previous = velocity, job = duty(), usingFuel = driving() && !filling
    const person = foot.active || foot.taxi
    const platform = foot.active ? foot.platform(x, z).sample(x, z) : null
    const control = keys[' '] ? -2 : keys.s ? -1 : keys.w ? 1 : 0
    line.advance(dt, x, z, person ? 0.29 : r, control, platform?.deck ? platform.station : null)
    for (const gate of network.gates) gate.update(dt,line)
    density.update(dt, daylight.minute, x, z, foot.parked)
    world.lights.update(
      dt,
      traffic,
      x,
      z,
      line.role || bus.role || foot.taxi ? null : foot.active ? 0.29 : base,
    )
    if (line.role) {
      const [u, v] = train.position()
      angle = train.heading()
      x = u
      z = v
      velocity = line.speed
      if (line.duty && !line.next) {
        const slip = line.finishDuty(trips.account)
        if (slip) {
          updateWallet()
          paidRail.report(slip)
        }
      }
      if (requestedStop && line.canLeave) alight()
    } else if (foot.transition) {
      velocity = 0
      foot.advance(dt)
    } else if (foot.active) {
      ;[x, z, angle, velocity] = foot.walk(
        dt,
        x,
        z,
        angle,
        heading + az,
        input('w', 's'),
        input('d', 'a'),
        keys.shift,
      )
    } else if (freight.current) {
      driveFreight(dt)
    } else if (operator.current) {
      const slip = operator.advance(dt, input('q', 'e'), input('j', 'k'))
      if (slip) {
        finishOperator()
        updateWallet()
        earthworks.receipt(slip)
      }
    } else if (filling) advanceFill(dt)
    else if (!foot.taxi && !bus.role) driveRoad(dt)
    if (usingFuel && driving() && job === duty()) useFuel(dt,previous,job)
    if (fire.current) {
      const c=fire.current
      const phase=c.phase
      fire.advance(dt,x,z,keys.b,foot.active && !foot.transition && !fireBlocked())
      if (c.spraying) angle=Math.atan2(x-c.job.fire[0],z-c.job.fire[1])
      if (phase!==c.phase) {
        keys.b=0
        toast('Api padam • Evakuasi warga')
      }
    }
    moveTraffic(dt, person ? 0.29 : base, person ? 0.29 : r)
    if (bus.role) {
      ;({ x, z, angle } = foot.position(bus.car))
      velocity = bus.speed
      if (bus.shift && !bus.next && bus.current) {
        const slip = bus.finishShift(trips.account)
        if (slip) {
          updateWallet()
          paidBus.report(slip)
        }
      }
      if (stopRequested && bus.ready) leaveBus(true)
    }
    if (foot.taxi) {
      const cab = foot.taxi
      const pos = foot.position(cab)
      angle = pos.angle
      velocity = dt ? Math.hypot(pos.x - x, pos.z - z) / dt : 0
      x = pos.x
      z = pos.z
      if (cab.X >= cab.point.Y - 0.001) interact()
    }
  }
  function recordImpact(speed) {
    if (trips.ride) trips.impact(speed, clock)
    if (ojek.onboard) ojek.impact(speed, clock)
    if (courier.onboard && courier.impact(speed, clock))
      toast('Benturan • Kondisi paket ' + courier.condition + '%')
  }
  function driveFreight(dt) {
    const c = freight.current
    const damage = c.damage
    const [, , , half, width] = fleet[id]
    const steer = input('a','d')
    const gas = input('w','s')
    const slip = freight.advance(dt, gas, steer, keys[' '], (u,v,a,b) => {
      const yaw = Math.atan2(-a,-b)
      return !inCity(u,v) || clipsShelter(u,v,yaw) || world.blocked(u,v,width) ||
        foot.platform(u,v).sample(u,v).height > 0 ||
        (train.motion.blocks(u,v,width) && !train.motion.blocks(x,z,width)) ||
        network.gates.some(g => g.stopsVehicle(x,z,u,v,half,width,yaw)) ||
        world.lights.crossings.some(cross => cross.blocks(u,v,half) && !cross.blocks(x,z,half))
    })
    if (slip) {
      finishFreight()
      updateWallet()
      shipping.receipt(slip)
      return
    }
    if (c.damage > damage) toast('Benturan • Kondisi barang ' + (100 - c.damage) + '%')
    const [u,v,a,b] = roadPose(c.job, c.meters, c.side)
    const yaw = Math.atan2(-a, -b)
    const change = Math.atan2(sin(yaw - angle), cos(yaw - angle))
    turn += (clamp(steer + change / Math.max(.001, dt), -1, 1) - turn) * (1 - Math.exp(-dt*8))
    angle += change
    heading += (angle - heading) * (1 - Math.exp(-dt*7))
    x = u
    z = v
    const brake = c.speed < velocity || gas < 0 || keys[' ']
    velocity = c.speed
    if (mode === 0 && !drag && velocity > 1) az *= Math.exp(-dt*3)
    animateRoad(dt, brake)
  }
  function driveRoad(dt) {
    const [, max, acc, base, r] = fleet[id]
    const startSpeed = velocity
    const drive = id === 13 ? acc * trailDrive(velocity) : acc
    const gas = dry() ? 0 : input('w', 's')
    if (mode === 0 && !drag && Math.abs(velocity) > 1) az *= Math.exp(-dt * 3)
    if (mode !== 3) heading += (angle - heading) * (1 - Math.exp(-6 * dt))
    turn += (input('a', 'd') - turn) * (1 - Math.exp(-9 * dt))
    let brake = gas * velocity < 0 || keys[' ']
    if (keys[' '] || !gas)
      velocity =
        Math.sign(velocity) *
        Math.max(0, Math.abs(velocity) - dt * (keys[' '] ? 18 : 0.8 + Math.abs(velocity) * 0.085))
    else
      velocity = clamp(velocity + dt * gas * (brake ? 13 : drive), -Math.min(max / 4, 18) / 3.6, max / 3.6)
    let speed = Math.abs(velocity)
    const priorAngle = angle
    angle +=
      turn * dt * (id === 5 ? (dry() ? 0 : 1.05) : clamp((velocity / base) * (0.55 / (1 + speed * 0.07)), -1.4, 1.4))
    const u = x - sin(angle) * dt * velocity,
      v = z - cos(angle) * dt * velocity
    if ((speed || angle !== priorAngle) && clipsShelter(u, v, angle)) {
      recordImpact(speed)
      angle = priorAngle
      velocity = 0
    } else if (!inCity(u, v)) {
      velocity = 0
      toast('Batas peta • M untuk pindah lokasi')
    } else if (
      speed > 0 &&
      (world.blocked(u, v, r) ||
        foot.platform(u, v).sample(u, v).height > 0 ||
        (train.motion.blocks(u, v, r) && !train.motion.blocks(x, z, r)) ||
        network.gates.some(g => g.stopsVehicle(x, z, u, v, base, r, angle)) ||
        world.lights.crossings.some((c) => c.blocks(u, v, base) && !c.blocks(x, z, base)) ||
        traffic.some(({ g, parts, returnIn }) => {
          if (returnIn) return false
          const dx = g.position.x - u,
            dz = g.position.z - v
          return (
            dx * dx + dz * dz < (r + (parts?.cab ? 1.36 : 2.02)) ** 2 && dx * (x - u) + dz * (z - v) < 0
          )
        }))
    ) {
      recordImpact(speed)
      velocity *= -0.15
    } else {
      if (trips.ride) trips.move(speed * dt)
      if (ojek.onboard) ojek.move(speed * dt)
      x = u
      z = v
    }
    if (dt > 0) player.parts.travel?.(dt,(velocity-startSpeed)/dt)
    animateRoad(dt, brake)
  }
  function animateRoad(dt, brake) {
    player.wheels.forEach(
      (w) =>
        (w.rotation.x -=
          (dt * velocity) /
          (id === 0 ? 0.384 : player.parts.truckWheel ? 0.54 : w.userData.radius || player.parts.radius || 0.326)),
    )
    player.brake.emissiveIntensity = brake ? 3.6 : 0.85
    if (id === 0) {
      const { steer, steering, neutral } = player.parts
      for (const pivot of steer) pivot.rotation.y = turn * 0.38
      if (steering) {
        steering.quaternion.copy(neutral)
        steering.rotateY(0.26 + turn * 1.65)
      }
    }
    if (player.parts.truckWheel) {
      player.parts.truckWheel.rotation.z = turn * 1.45
      for (const axle of player.parts.steer) axle.rotation.y = turn * .27
    }
    if (player.parts.bikeFork) player.parts.bikeFork.rotation.y = turn * .29
    if (player.parts.fork) player.parts.fork.rotation.y = turn * 0.226
    const cycle = player.parts.pedal?.(dt * velocity) ?? 0
    player.parts.pose?.(dt, velocity, turn, brake, cycle)
    player.parts.gauge?.(velocity)
    const display = player.parts.display
    if (display) {
      const kph = Math.round(Math.abs(velocity) * 3.6)
      if (display.userData.last !== kph) {
        const c = display.image.getContext('2d')
        c.fillStyle = '#25211f'
        c.fillRect(0, 0, 256, 128)
        c.fillStyle = '#ffce58'
        c.font = 'bold 91px Arial'
        c.textAlign = 'center'
        c.fillText(kph, 128, 89)
        c.font = 'bold 22px Arial'
        c.fillText('KM/H', 128, 117)
        display.userData.last = kph
        display.needsUpdate = true
      }
    }
    if (id === 5) {
      const { base, boom, stick } = player.parts
      if (velocity) player.parts.tracks(velocity * dt)
      if (dry()) return
      const previousLift = boom.rotation.x
      const swivel = base.rotation.y + dt * input('q', 'e')
      if (swivel !== base.rotation.y && !clipsShelter(x, z, angle, id, swivel)) base.rotation.y = swivel
      if (mode !== 3) boom.rotation.x = clamp(boom.rotation.x + input('j', 'k') * dt * 0.64, -0.224, 0.66)
      stick.rotation.x = boom.rotation.x * -0.28
      if (boom.rotation.x !== previousLift) player.parts.hydraulics()
    }
  }
  function moveTraffic(dt, base, r) {
    const emergency = siren && id === 6 && !foot.active && !foot.taxi && !bus.role && !line.role
    const playerBody = line.role || bus.role || foot.taxi ? null : { x, z, angle, half: base, width: r }
    const parkedLane = roadBody(world.mainAt, foot.parked)
    const playerLane = roadBody(world.mainAt, playerBody, velocity)
    const stopped = !foot.active && Math.abs(velocity) < 0.15
    for (const car of traffic) {
      if (car.returnIn === Infinity) continue
      if (car.feeder) {
        const sideRoad = car.right ? branch.right : branch
        if (car.returnIn) {
          car.returnIn -= dt
          if (car.returnIn > 0) continue
          const [sx, sz] = sideRoad.path.at(-112)
          if (
            Math.hypot(x - sx, z - sz) < 60 ||
            traffic.some((c) => c.right === car.right && c.branch?.d < -97) ||
            (foot.parked && Math.hypot(foot.parked.x - sx, foot.parked.z - sz) < 10)
          ) {
            car.returnIn = 2
            continue
          }
          arrive(car, -112)
        }
        if (car.branch) {
          const [u, v, a, b] = advanceBranch(
            sideRoad,
            car,
            traffic,
            dt,
            playerBody,
            foot.parked,
            climate.moisture,
          )
          car.g.position.set(u, 0.04, v)
          car.g.rotation.y = Math.atan2(-a, -b)
          car.g.visible = Math.hypot(u - x, v - z) < 222
          continue
        }
        if (car.depart) {
          const [u, v, a, b] = advanceExit(exit, car, traffic, dt, playerBody, foot.parked, climate.moisture)
          const distance = Math.hypot(x - u, z - v)
          car.g.position.set(u, 0.04, v)
          car.g.rotation.y = Math.atan2(-a, -b)
          car.g.visible = distance < 222
          if (car.depart.d > 235 || (car.depart.d > 105 && distance > 222)) {
            car.depart = null
            car.g.visible = false
            car.returnIn = 14
          }
          continue
        }
        if (car.X > 961 || (car.X > 475 && !car.g.visible)) {
          car.returnIn = 14
          car.g.visible = false
          continue
        }
      }
      const dir = Math.sign(car.spd)
      const lights = car.lampKind && (car.lamps ??= lampState())
      const passing = dir > 0 && passingZone(car.X)
      if (car.pass || car.change || (passing && (parkedLane || (stopped && playerLane))))
        planChange(car, traffic, parkedLane, playerLane, stopped, emergency, climate.moisture, dt)
      const [cx, cz, tx, tz] = world.mainAt(car.X, (car.change?.offset ?? car.offset) - dir * (lights?.shift ?? 0))
      const ahead = ((x - cx) * tx + (z - cz) * tz) * dir
      const lateral = Math.abs((z - cz) * tx - (x - cx) * tz)
      let stopDistance = Infinity
      let step = Math.abs(car.spd) * dt
      if (car.rank) {
        if (foot.taxi !== car) {
          step = 0
          if (car.returnIn > 0) {
            car.returnIn = Math.max(0, car.returnIn - dt)
            if (!car.returnIn) car.X = car.start
          }
        } else step = Math.min(step, Math.max(0, car.point.Y - car.X))
      }
      if (car.stops && car !== bus.car) {
        const stop = car.stops.find((X) => X !== car.served && (X - car.X) * dir >= 0)
        stopDistance = stop == null ? Infinity : Math.abs(stop - car.X)
        if (car.pause > 0) {
          car.pause -= dt
          step = 0
        } else if (stopDistance < 0.065) {
          car.served = stop
          car.pause = 5
          step = 0
        } else if (stopDistance < 19) step = Math.min(step, dt * Math.sqrt(4.8 * stopDistance), stopDistance)
      }
      let spaceLeft = Infinity
      for (const other of traffic) {
        if (other.returnIn || other.branch) continue
        const gap = (other.X - car.X) * dir
        if (gap > 0 && sharesLane(car, other))
          spaceLeft = Math.min(spaceLeft, Math.max(0, gap - car.half - other.half - 1.1))
      }
      if (car.change?.moving)
        spaceLeft = Math.min(spaceLeft, changeRoom(car, parkedLane), changeRoom(car, playerLane))
      const parked = foot.parked
      if (parked && Math.abs(parked.x - cx) < 22)
        spaceLeft = Math.min(spaceLeft, parkingRoom([cx, cz, tx, tz], parked, car))
      if (foot.taxi && car !== foot.taxi) {
        const gap = (foot.taxi.X - car.X) * dir
        if (gap > 0 && Math.abs(car.offset - foot.taxi.offset) < (car.stops ? 2.1 : 1.6))
          spaceLeft = Math.min(spaceLeft, Math.max(0, gap - car.half - 2))
      }
      if (!line.role && !bus.role && !foot.taxi && ahead >= 0 && lateral < r + 1.35)
        spaceLeft = Math.min(spaceLeft, Math.max(0, ahead - base - car.half - 0.8))
      const exiting = car.toTeuku && car.X > exit.start - 34
      if (exiting && car.X < exit.start - 2 && exitBlocked(exit, car, traffic, playerBody, parked))
        spaceLeft = Math.min(spaceLeft, Math.max(0, exit.start - 3 - car.half - car.X))
      for (const crossing of world.lights.crossings)
        spaceLeft = Math.min(spaceLeft, crossing.distance(car, spaceLeft))
      // Queue discharge wave: ease away from a stop, retaining the existing
      // absolute safe-distance cap. BST uses its own throttle and brake model.
      if (lights && !car.stops && (passing || car.feeder || (car.X > 137 && car.X < 380))) {
        const cruise = car.change
          ? Math.min(car.spd, Math.max(7 - climate.moisture, (lights.speed ?? car.spd) - dt * 2))
          : Math.abs(car.spd)
        step = follow(
          lights.speed ?? Math.abs(car.spd),
          exiting
            ? Math.min(
                car.spd,
                Math.sqrt((4.2 - climate.moisture * 0.65) ** 2 + Math.max(0, exit.start - car.X) * 4.6),
              )
            : cruise,
          spaceLeft,
          dt,
          car.lampKind === 'bike' ? 2.65 : 1.95,
          climate.moisture,
        )
      } else step = Math.min(step, spaceLeft, dt * Math.sqrt(7 * spaceLeft))
      if (car === bus.car) {
        const previousX = car.X
        const command = keys[' '] ? -2 : keys.s ? -1 : keys.w ? 1 : 0
        bus.advance(
          dt,
          command,
          spaceLeft,
          bus.role ? stopRequested : foot.active && groundStop(x, z) === bus.current,
        )
        const distance = bus.next ? stopCenter(bus.next) - car.X : Infinity
        const closing = bus.dwell > 1 && bus.door < 1
        const side = stopSignal(lights, distance, bus.current, closing, Math.abs(car.X - previousX))
        updateLamps(lights, dt, bus.speed, spaceLeft, bus.role === 'driver' && command < 0, side)
      } else {
        car.X += dir * step
        if (lights) {
          const behind =
            emergency &&
            ahead < 0 &&
            ahead > -45 &&
            lateral < 4.6 &&
            (-sin(angle) * tx - cos(angle) * tz) * dir > 0.7
          const side = car.stops
            ? stopSignal(lights, stopDistance, car.pause > 0, car.pause <= 1, step)
            : car.change
              ? advanceChange(car, step)
              : yieldSignal(lights, dt, step, behind, car.lampKind === 'bike' ? 0.46 : 0.28)
          updateLamps(lights, dt, dt ? step / dt : 0, spaceLeft, false, exiting ? -1 : side)
          if (exiting && car.X >= exit.start) car.depart = { d: (car.X - exit.start) / exit.scale }
        }
      }
      if (car.X > 962) car.X = -1075
      if (car.X < -1080) car.X = 962
      const [u, v, a, b] = world.mainAt(car.X, (car.change?.offset ?? car.offset) - dir * (lights?.shift ?? 0))
      car.g.visible = !car.returnIn && Math.hypot(u - x, v - z) < (car.parts ? 90 : 222)
      if (car.parts && car.g.visible) {
        const cycle = car.parts.pedal(step)
        car.parts.pose(dt, dt > 0 ? step / dt : 0, 0, false, cycle)
        for (const wheel of car.wheels) wheel.rotation.x -= step / car.parts.radius
      }
      car.g.position.set(u, 0.04, v)
      car.g.rotation.y = Math.atan2(-a, -b) + (car.spd < 0 ? PI : 0)
      if (car.change) car.g.rotation.y -= Math.atan(a * car.change.slope)
    }
  }
  const markets = [
    pasarPoint(0, -50), [242, -95],
    ...[...kartasuraStops, ...southStops, ...wonogiriStops]
      .filter(site => site.name.startsWith('Pasar ')).map(site => site.at(0, -8)),
  ]
  const stations = [
    balapanPoint(0, 0),
    ...train.platforms.filter(p => network.plans.out.includes(p.station)).map(p => p.center),
  ]
  const right = new T.Vector3()
  let nextEnvironment = 0
  function listen(source) {
    if (clock < nextEnvironment) return
    nextEnvironment = clock + 0.08
    right.set(1, 0, 0).applyQuaternion(cam.quaternion)
    const cabin = source === 'bus' ? busView !== 2 : source === 'rail' ? railView !== 2
      : mode === 1 && [0, 5, 6, 7, 10, 11].includes(source)
    const tyres = location.dist <= location.w / 2 && [0, 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 'bus'].includes(source)
    sounds.environment(ambience({
      minute: daylight.minute, rain: climate.front.rain, water: climate.moisture,
      speed: velocity, cabin, tyres, puddle: tyres ? climate.puddle(location, x, z) : 0,
      market: nearestSound(markets, x, z, right.x, right.z, 115),
      station: nearestSound(stations, x, z, right.x, right.z, 145),
      ...streetSound(location, traffic, x, z, right.x, right.z, bus.role ? bus.car : null),
    }))
  }
  let lastLit = 0
  function writeText(selector, value) {
    const element = $(selector)
    if (element.textContent !== String(value)) element.textContent = value
  }
  function hud(now) {
    fuelHud()
    updateTime()
    if (freight.current) freightHud(freight.current, writeText)
    if (operator.current) operatorHud(operator.current, writeText)
    const geared = (id === 12 || id === 13) && !bus.role && !line.role && !foot.active && !foot.taxi
    const speed = geared ? bebekKph(velocity) : Math.round(Math.abs(velocity) * 3.6),
      ratio = speed / (bus.role ? 40 : line.role ? 48 : fleet[id][1])
    const onDuty = !!(bus.shift || line.duty)
    if ($('#shiftData').hidden === onDuty) {
      $('#shiftData').hidden = !onDuty
      $('#alight').hidden = onDuty
    }
    const doors = $('#closeDoors')
    const power = $('#holdPower')
    const atPlatform = !!(line.duty && line.current)
    const enRoute = !!(line.duty && !line.current)
    if (doors.hidden === atPlatform) doors.hidden = !atPlatform
    if (power.hidden === enRoute) power.hidden = !enRoute
    if (atPlatform && doors.disabled === line.readyToClose) doors.disabled = !line.readyToClose
    if (enRoute) {
      const disabled = !line.powerHeld && !line.speed
      if (power.disabled !== disabled) power.disabled = disabled
      if (power.getAttribute('aria-pressed') !== String(line.powerHeld)) {
        power.setAttribute('aria-pressed', String(line.powerHeld))
        writeText('#holdPower', line.powerHeld ? 'Lepas' : 'Kunci Maju')
      }
    }
    if (bus.role) {
      const manual = bus.role === 'driver'
      document.body.classList.toggle('manualRail', manual)
      const shift = bus.shift
      writeText('#duty', 'BST 01   /   ' + (shift ? 'SHIFT SOPIR' : manual ? 'PENGEMUDI' : 'PENUMPANG'))
      if (shift) {
        const t = shift.remaining
        const time = shift.skipped.length ? 'Tanpa bonus waktu' : t < 0 ? 'Lewat ' + clockText(-t) : 'Sisa ' + clockText(t)
        writeText('#shiftData', shift.passengers + ' penumpang  ·  ★ ' + shiftPay(shift).stars + '  ·  ' + time)
      }
      writeText('#station', bus.current?.name ??
        '→ ' + bus.next.name + ' · ' + Math.ceil(stopCenter(bus.next) - bus.car.X) + ' m')
      writeText('#boarding', stopRequested && bus.ready
        ? 'Jalur turun terhalang · Menunggu'
        : bus.current
          ? (shift && !bus.next ? 'Menunggu penumpang turun' : bus.phase) + (bus.next ? ' · ' + bus.next.name : '')
          : manual
            ? 'W maju · S rem · Spasi darurat'
            : 'Perjalanan otomatis')
      $('#railProgress').value = bus.progress
      writeText('#switchDuty', shift ? 'Shift · Y' : manual ? 'Jadi penumpang' : 'Jadi pengemudi')
      writeText('#alight', stopRequested ? 'Batal turun' : bus.ready ? 'Turun' : 'Pesan turun')
    } else if (!line.role) {
      const action = fire.current ? {type:'fire',label:'Evakuasi'} : foot.active ? foot.action(x, z) : null
      const cab = foot.taxi
      $('#interact').classList.toggle('guiding', !!(foot.guide && action?.hint && !foot.transition))
      const balapanVisit = foot.active && onBalapanApron(x, z)
      const label = cab
        ? 'Turun becak'
        : foot.active
          ? balapanVisit && !action.type && !foot.guide ? 'Kunjungan peron • Kereta statis' : (action.label ?? 'Masuk ' + fleet[id][0])
          : motorJob() ? 'Order' : 'Turun'
      writeText('#interact span', foot.transition
        ? foot.transition.done
          ? 'Naik…'
          : 'Turun…'
        : label)
      $('#interact').classList.toggle('ready', !!action?.type || !!cab)
      $('#interact kbd').hidden = foot.active && !action.type
      $('#interact').disabled = !!foot.transition || !!(foot.active && !action.type)
      if (foot.active || cab) {
        const p = foot.platform(x, z).sample(x, z)
        if (!cab) guideHud(p, action)
        $('#footTitle').textContent = cab
          ? 'Becak • ' + cab.point.end
          : world.market.inside(x,z) ? 'Laras Mart'
          : world.warung.inside(x,z) ? 'Warung Sari'
          : balapanVisit ? 'Peron Solo Balapan'
          : p.deck
            ? 'Peron ' + p.station.name
            : p.steps
              ? 'Tangga ' + p.station.name
              : speed > 8
                ? 'Berlari'
                : 'Jalan kaki'
        $('#footHint').textContent = cab
          ? Math.ceil(cab.point.Y - cab.X) + ' m • Diantar pengayuh'
          : balapanVisit && foot.guide === 'rail'
            ? 'Kunjungan • Komuter statis'
            : foot.guide
              ? 'Jarak lurus • Cek jalan dan rel'
              : p.deck
                ? 'X naik / tunggu • C kamera'
                : 'WASD jalan • Shift lari • C kamera'
      }
    }
    if (line.role) {
      const manual = line.role === 'driver'
      document.body.classList.toggle('manualRail', manual)
      const duty = line.duty
      writeText('#duty', 'BATARA KRESNA   /   ' + (duty ? 'DINAS' : manual ? 'MASINIS' : 'PENUMPANG'))
      if (duty) {
        const left = duty.contract.deadline - duty.seconds
        const time = (left < 0 ? 'Lewat ' : 'Sisa ') + clockText(Math.abs(left))
        writeText('#shiftData', duty.arrivals + '/' + duty.contract.legs + ' ruas  ·  ★ ' + Math.max(1, 5 - duty.emergency) + '  ·  ' + time)
      }
      writeText('#station', line.current?.name ?? '→ ' + line.next.name + '  ·  ' + Math.ceil(line.remaining) + ' m')
      writeText('#boarding', line.current
        ? line.phase + (line.next ? '  ·  Lanjut ke ' + line.next.name : '')
        : manual
          ? duty
            ? line.powerHeld ? 'Maju terkunci · L / Rem untuk lepas'
              : line.speed ? 'L kunci maju · S rem · Spasi darurat' : 'Pintu tertutup · Tahan W / Maju'
            : 'W maju  ·  S rem  ·  Spasi darurat'
          : 'Perjalanan otomatis')
      $('#railProgress').value = line.progress
      writeText('#switchDuty', duty ? 'Dinas · N' : manual ? 'Jadi penumpang' : 'Jadi masinis')
      writeText('#alight', requestedStop ? 'Batal turun' : line.current ? 'Turun' : 'Pesan turun')
    }
    const gear = bus.role || line.role
      ? (bus.role ? bus.speed : line.speed) ? 'D' : 'N'
      : geared ? (id === 13 ? trailIndicator : bebekIndicator)(velocity)
      : !speed ? 'N' : velocity < 0 ? 'R' : id === 5 ? 'D' : Math.min(6, 1 + Math.floor(ratio * 6))
    writeText('#speed', speed)
    writeText('#gear', gear)
    const lit = Math.min(gauge.length, Math.ceil(ratio * 52 + 2))
    if (lit !== lastLit) {
      for (let i = Math.min(lastLit, lit); i < Math.max(lastLit, lit); i++)
        gauge[i].setAttribute('stroke', i < lit ? '#ffcd23' : i > 46 ? '#ff6748' : '#ffffffe0')
      lastLit = lit
    }
    if (fire.current) {
      const target=fire.status(x,z,velocity)
      fireHud(fire.current,target,fireBlocked())
      $('#interact').classList.toggle('ready',target.ready && !foot.transition)
    }
    const ride = motorJob()
    if (ride) {
      const target = ride.status(x, z, velocity)
      writeText('#fare strong', target.action + ' • ' + target.label + '  ' + Math.ceil(target.distance) + '\u00a0m')
      const job = ride.current
      writeText('#fare span', ride === courier
        ? courier.onboard
          ? 'Paket ' + courier.index + '/' + job.drops.length + ' · Kondisi ' + courier.condition + '%'
          : job.goods + ' · ' + job.drops.length + ' paket'
        : job.passenger + ' · ' + rupiah(job.price))
      writeText('#fare small', target.ready ? 'Tekan B atau ketuk' : target.near
        ? 'Berhenti dulu' : ride.onboard ? 'Ikuti garis kuning' : 'Ikuti garis toska')
      $('#fare').classList.toggle('pickup', !ride.onboard)
      $('#fare').classList.toggle('ready', target.ready)
    } else if (!line.role && !bus.role && !foot.active && !foot.taxi && id === 9) {
      const { count, label, distance, job } = trips.status(x, z, clock)
      const action = trips.ride ? 'Antar' : 'Jemput'
      writeText('#fare strong', label
        ? action + ' • ' + label + '  ' + Math.ceil(distance) + ' m'
        : 'Menunggu penumpang')
      writeText('#fare span', job ? (trips.ride ? job.passenger : 'Ke ' + job.end) +
        '  ·  ' + rupiah(job.price) : 'Pangkalan belum siap')
      writeText('#fare small', (distance <= 8
          ? Math.abs(velocity) > 0.15 ? 'Berhenti dulu' : 'Tekan B atau ketuk'
          : 'Ikuti garis kuning') + '  ·  ' + count + ' selesai')
      $('#fare').classList.toggle('ready', distance <= 8 && Math.abs(velocity) <= 0.15)
    }
    if (now - prevMap > 95) {
      location = nearest(x, z, world.roads)
      const station = foot.platform(x, z)
      const onPassingWalk = foot.active && passingZone(x) &&
        Math.abs(z - world.mainAt(x, -10)[1]) < 2.6
      const inStation = station.station.outline && Math.hypot(x-station.center[0],z-station.center[1]) < 39
      writeText('#road', bus.role
        ? 'BST 01 • Gladag'
        : line.role
          ? 'Batara Kresna • ' + line.destination.name
          : onPassingWalk ? 'Trotoar • Jl. Slamet Riyadi'
          : inStation ? 'Stasiun ' + station.station.name
          : Math.hypot(x - 156, z + 1421) < 32 ? 'Stasiun Solo Balapan'
          : world.spbu.near(x,z,16) ? 'SPBU Manahan'
          : inStadium(x, z) ? 'Stadion Manahan'
          : kartasuraArea(x,z)?.name || southArea(x,z)?.name || wonogiriArea(x,z)?.name || (inHeritage(x,z) ? 'The Heritage Palace'
          : inPasar(x,z) ? 'Pasar Gede'
          : palaceArea(x, z)?.name || location.n || (z >= 12900 ? 'Koridor Wonogiri' : z >= 1800 ? 'Koridor Sukoharjo' : x < -7400 ? 'Jalan lokal • Kartasura' : 'Jalan lokal • Solo')))
      mapDraw(ctx, false)
      prevMap = now
    }
    const hideHorn = hornVehicle() == null, hideSiren = id !== 6 || !!foot.parked
    if ($('#horn').hidden !== hideHorn) $('#horn').hidden = hideHorn
    if ($('#siren').hidden !== hideSiren) $('#siren').hidden = hideSiren
    if ($('#siren').getAttribute('aria-pressed') !== String(siren)) $('#siren').setAttribute('aria-pressed', String(siren))
    if (sound && !document.hidden) {
      const source = bus.role ? 'bus' : line.role ? 'rail' : foot.active ? 'foot' : foot.taxi ? 9 : id
      const throttle = !!(keys.w || foot.taxi || operator.current?.motion || (id === 5 && (keys.j || keys.k || keys.q || keys.e)))
      sounds.update(
        driving() && (filling || dry()) ? 'off' : source,
        velocity,
        foot.taxi ? speed / fleet[9][1] : ratio,
        throttle,
        siren,
        bus.role ? bus.phase : line.phase,
        foot.stepDistance,
        network.gates.reduce((max,g)=>g.warning ? Math.max(max,1-Math.hypot(g.x-x,g.z-z)/100) : max,0),
      )
      listen(source)
    }
    foot.stepDistance = 0
  }
  document.addEventListener('visibilitychange', () => {
    benchmark.suspend()
    if (document.hidden) {
      tank.flush()
      daylight.persist()
      sounds?.silence()
    }
    last = performance.now()
  })
  function animate(now) {
    let dt = Math.min(0.12, (now - last) / 1000)
    last = now
    if (document.hidden) dt = 0
    if (inspection) renderStudio()
    else if (!modal.open) {
      while (dt > 0.016) {
        tick(0.016)
        dt -= 0.016
      }
      tick(dt)
      view(dt)
      hud(now)
      pipeline.draw()
      if (!$('#load').hidden) $('#load').hidden = true
      benchmark.frame(now)
    }
    requestAnimationFrame(animate)
  }
  benchmark.ready()
  animate(performance.now())
}
main().catch((e) => {
  console.error(e)
  $('#load p').textContent = 'Gagal memuat. Periksa WebGL 2 dan muat ulang. ' + e.message
})
