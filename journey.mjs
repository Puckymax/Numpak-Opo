import { trailJourney } from './trail-journey.mjs'
import { bebekJourney } from './bebek-journey.mjs'
import { auditJourney } from "./audit-journey.mjs"
import { laneJourney } from './lane-journey.mjs'
import { densityJourney, densityReload } from "./density-journey.mjs"
import { corridorJourney, spillbackJourney } from "./corridor-journey.mjs"
import { junctionJourney } from './junction-journey.mjs'
import { fuelJourney } from './fuel-journey.mjs'
import { marketJourney, marketMetrics } from './market-journey.mjs'
import { warungJourney } from './warung-journey.mjs'
import { walletKey } from './src/economy.mjs'
import { streetViews } from './streets-journey.mjs'
import { forecastJourney, forecastDrive } from './forecast-journey.mjs'
import { npcJourney } from './npc-journey.mjs'
import { solarJourney, cityViews } from './solar-journey.mjs'
import { dailyJourney } from './daily-journey.mjs'
import { freightJourney } from './freight-journey.mjs'
import { operatorJourney } from './operator-journey.mjs'
import { fireJourney } from './fire-journey.mjs'
import { courierJourney } from './courier-journey.mjs'
import { ojekJourney } from './ojek-journey.mjs'
import { counters, pasarCarts, pasarCabs, clockArc } from './src/pasar-layout.mjs'
import { vendors, promenades, parkedBecak } from './src/keraton-layout.mjs'
import { palaceAxis, palacePoint, palaceLocal, palaceStops } from './src/map.mjs'
import { runnerAt, lapLength } from './src/manahan-track.mjs'
import { seatRows, walkingLanes } from './src/balapan-layout.mjs'
import { railJourney, seedRailWallet } from './rail-journey.mjs'
import { shiftJourney, seedWallet } from './shift-journey.mjs'
import { parkingRush } from './parking-rush.mjs'
import { blockedDoors } from './blocked-doors.mjs'
import { rush, shelters, doors } from './rush.mjs'
// Exercise the actual simulation with a deterministic clock. Only tests inject
// this controller, so the production build exposes no teleport or debug API.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { readFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const screenshots = process.env.SHOTS
if (screenshots) mkdirSync(screenshots, { recursive: true })
const control = `

  window.journey={
    density,network,sun,showCabs,heritagePoint,pasarPoint,palacePoint,stadiumPoint,balapanPoint,stationPoint,world,foot,line,train,bus,busStops,waitingPoint,waitingPoints,coachPitch,doorOffset,
    activity,traffic,tick,cam,climate,scene,mist,T,select,spawn,clipsShelter,fleet,
    toFoot:onFoot,rideTrain,firstDoor,clearBerth,rideBus,resetAt,stopCenter,gpu:[dbg && gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),renderer.shadowMap.type,shadowMode,quality.level,pipeline.effects],
    trips,ojek,courier,fire,operator,inCity,freight,roadPose,
    seat(){
      const [rack, passenger] = motorSeat.children
      return {bike:id, dive:-(player.parts.sliders?.position.y ?? 0), mounted:!!motorSeat.parent && motorSeat.parent===player.parts.rider,
        riderVisible:player.parts.rider?.visible,open:player.parts.filler?.exposed,pillion:passenger.visible,cargo:rack.visible,
        packages:rack.children.filter(child=>child.isGroup && child.visible).length}
    },
    haulTo(left) {
      const c = freight.current
      while (c.job.meters - c.meters > left && c.time < c.job.limit + 120) {
        const before = c.meters
        tick(left < 25 ? .016 : .08)
        if (c.meters === before && !c.speed) throw Error('Truk terhenti ' + JSON.stringify({x,z,c}))
      }
      return this.step()
    },
    orbit(yaw,pitch,distance){az=yaw;el=pitch;zoom=distance;view(0)},
    // Same manual key state and railway logic as the game, with accelerated travel between platforms.
    nextPlatform(){
      if ((!keys.w && !line.powerHeld) || line.current) throw Error('Kereta belum berangkat')
      for (let i=0; i<16000 && !line.current; i++) {
        line.advance(.1,x,z,0,keys.w ? 1 : 0)
        for(const gate of network.gates) gate.update(.1,line)
        world.lights.update(.1,[],0,0,null)
      }
      return this.step(.15)
    },
    cycleJob(waypoint) {
      const target = fire.status(x,z,velocity) ?? motorJob()?.status(x,z,velocity)
      const Y = waypoint ?? (fire.current ? fire.current.job.X-8 : target?.X ?? trips.current.Y)
      const finish = waypoint == null ? target?.at ?? trips.current.finish : world.mainAt(Y,-2.05)
      // Supply only the player's controls along the real driving lane.
      for (let i=0;i<9000;i++) {
        const remaining = Math.hypot(x-finish[0],z-finish[1])
        if(remaining < 6) {
          keys={' ':1}
          this.step(.6)
          keys={}
          return this.state
        }
        const [u,v] = world.mainAt(Math.min(x+6,Y),-2.05)
        const delta = Math.atan2(x-u,z-v)-angle
        const steer = Math.atan2(sin(delta),cos(delta))
        const wait=world.lights.crossings.some(c=>c.X-x>4 && c.X-x<9 && c.light!==0)
        keys={w:!wait && velocity<(fire.current ? 8.5 : 5),' ':wait,a:steer>.018,d:steer<-.018}
        tick(.04)
      }
      throw Error('Blocked '+[x,z,Y,velocity,angle,clock])
    },
    approachShelter(stop,i,deg){
      select(i)
      const [u,v,a,b]=world.mainAt(stop.X,-8.95)
      const yaw=Math.atan2(-a,-b)+deg*Math.PI/180
      const dir=Math.sign(deg)
      // Give long overhangs room to start clear of the middle-door path.
      const d=(8.95-3.4)/Math.abs(Math.sin(deg*Math.PI/180))+2
      spawn(u+dir*sin(yaw)*d,v+dir*cos(yaw)*d,-sin(yaw),-cos(yaw))
      const start=[x,z]
      if(clipsShelter(x,z,yaw))throw Error("Invalid start "+[stop.name,i,deg])
      keys=dir>0?{w:1}:{s:1}
      this.step(6)
      keys={}
      const travel=Math.hypot(x-start[0],z-start[1])
      const stopped=velocity===0 && travel>0.5 && travel<d
      const blocked=clipsShelter(x-dir*sin(yaw)*.1,z-dir*cos(yaw)*.1,yaw)
      const clear=!clipsShelter(x,z,yaw)
      interact()
      this.step(.6)
      return {stopped,blocked,clear,exited:!!foot.parked && foot.active}
    },
    parkAtDoor(stop,door,degrees=0,heavy=7){
      // Recess angled parking enough to keep the bus lane free.
      const points=waitingPoints(busStops[stop])
      const both=door===2
      const [u,v,a,b]=points[both?0:door]
      const offset=both?-2.05:0
      const side=degrees?-.6:both?-.1:.25
      select(both?heavy:0)
      spawn(u+a*offset-b*side,v+b*offset+a*side,a,b)
      angle+=degrees*Math.PI/180
    },
    sweepBus(){
      const saved=az, checks=[]
      const p=foot.parked
      const bounds=new T.Box3().setFromObject(p.model,true)
      const solid=new T.Box3(new T.Vector3(-p.width,0,-p.half),new T.Vector3(p.width,bounds.max.y,p.half))
      const origin=new T.Vector3(x,1.55,z)
      const relative=(pos)=>p.model.worldToLocal(pos.clone())
      const start=relative(origin)
      for(let i=0;i<=72;i++){
        az=i*Math.PI/36
        this.step(.02)
        const end=relative(cam.position)
        const dir=end.clone().sub(start)
        const ray=new T.Ray(start,dir.clone().normalize())
        const hit=ray.intersectBox(solid,new T.Vector3())
        const local=bus.car.g.worldToLocal(cam.position.clone())
        checks.push({
          blocked:!!hit && hit.distanceTo(start)<=dir.length(),
          inside:Math.abs(local.x)<1.24 && Math.abs(local.z)<4.1 && local.y<3.23,
          lifted:cam.position.y>4.3,
        })
      }
      az=saved
      this.step(.4)
      return {roof:bounds.max.y,blocked:checks.filter(c=>c.blocked).length,
        inside:checks.filter(c=>c.inside).length,lifted:checks.filter(c=>c.lifted).length}
    },
    parkAcross(X=210){
      spawn(...world.mainAt(X,-3.15))
      angle+=Math.PI/2
      onFoot(...world.mainAt(X-14,-8.85).slice(0,2),angle-Math.PI/2)
    },
    clearParking(){
      select(0)
      resetAt(510)
    },
    cycleInQueue(){
      // Same start and vehicle as M → City Walk with a car stopped just ahead.
      select(3)
      const startPose=world.mainAt(264,-4.25)
      spawn(...startPose)
      const car=traffic[0]
      // Start just outside the driveRoad collision radius. On the angled
      // road X=266 puts the bicycle 28 cm inside the stopped car's collider.
      const contact=fleet[3][4]+2.02
      Object.assign(car,{X:264+(contact+.006)*startPose[2],offset:-4.25,spd:0})
      this.step(.1)
      const start=[x,z]
      keys={w:1}
      const range=()=>Math.hypot(car.g.position.x-x,car.g.position.z-z)
      const initial=range()
      this.step(.8)
      const stopped=Math.hypot(x-start[0],z-start[1])
      car.spd=7
      this.step(1.2)
      keys={}
      return {contact,initial,stopped,travel:Math.hypot(x-start[0],z-start[1]),final:range()}
    },
    // Test driver only. Follow successive points via throttle, brake and
    // steering inputs, with a shorter look-ahead around the last roundabout.
    southDrive(until,wonogiri) {
      const path = (wonogiri ? data.wonogiri : data.sukoharjo).spine
      let i = this.nextSouth ?? 0
      for (let n = 0; n < 40000; n++) {
        const tight = wonogiri ? (i<32 || i>=630 || (i>=505 && i<522)) : z > 12370
        const [u,v] = path[i]
        const gap = Math.hypot(u-x,v-z)
        if (gap < (tight ? 6 : 11)) {
          if (i === until) {
            keys = {}
            this.nextSouth = i+1
            return this.step()
          }
          i++
          continue
        }
        if ((i > 0 && gap > Math.hypot(u-path[i-1][0],v-path[i-1][1])+15) || (n > 150 && velocity < .1)) throw Error('Stopped '+[i,x,z,velocity,gap])
        const theta = Math.atan2(x-u,z-v)-angle
        const steer = Math.atan2(sin(theta),cos(theta))
        const speed = tight ? 4.2 : 16
        keys = {w: velocity < speed, ' ': velocity > speed+1, a: steer > .012, d: steer < -.012}
        tick(.03)
      }
      throw Error('Route timeout '+[i,x,z])
    },
    get state(){return {x,z,velocity,clock,angle,action:foot.action(x,z).type,station:line.current?.name,role:line.role,walking:foot.active,cab:!!foot.taxi,deck:foot.platform(x,z).sample(x,z).deck}},
    step(t=0){
      while(t>1e-8){const dt=Math.min(.016,t);tick(dt);t-=dt}
      view(0);hud(performance.now()+clock*1000)
      return this.state
    },
    workload(view){
      if(view!==null) motionView(view)
      this.step(.12)
      // WebGLRenderer normally resets counters AFTER rendering shadows.
      renderer.info.reset()
      renderer.info.autoReset=false
      const shadow=renderer.shadowMap.render
      let depth
      renderer.shadowMap.render=function(...args){
        shadow.apply(this,args)
        const {calls,triangles}=renderer.info.render
        depth ??= {calls,triangles}
      }
      try {
        pipeline.draw()
        const {calls,triangles}=renderer.info.render
        return {calls,triangles,depth,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,mobile:quality.mobile,graphicsLabel,shadow:sun.shadow.mapSize.x,taps:pipeline.taps,msaa:pipeline.samples}
      } finally {
        renderer.info.autoReset=true
        renderer.shadowMap.render=shadow
      }
    },
    render(){
      if (inspection) {
        dirty=true
        renderStudio()
      } else pipeline.draw()
      const {calls,triangles}=renderer.info.render
      return {calls,triangles,geometries:renderer.info.memory.geometries}
    },
    walk([u,v],run=true){
      let stuck=0
      for(let i=0;i<100;i++){
        const d=Math.hypot(u-x,v-z)
        if(d<.07)break
        heading=Math.atan2(x-u,z-v);az=0
        keys={w:1,shift:run}
        this.step(Math.min(.12,d/(run?4.85:1.85)))
        if(Math.hypot(u-x,v-z)>=d-.001 && ++stuck>15)break
      }
      keys={}
      if(Math.hypot(u-x,v-z)>.2)throw Error('blocked '+JSON.stringify({u,v,x,z,time:clock,traffic:traffic.filter(c=>Math.abs(c.X-x)<8).map(c=>[c.X,c.offset])}))
      return this.state
    }
  }
  window.journey.step(.016)
  $('#load').hidden=true
`
let source = readFileSync('src/main.js', 'utf8').replace('  animate(performance.now())', control)
// Exercise mobile dynamic shadows on SwiftShader for workload counts only.
if (process.env.MOBILE_METRICS) {
  assert(source.includes('const soft = dbg'))
  source = source.replace('const soft = dbg', 'const soft = false && dbg')
}
const bundle = await build({
  stdin: { contents: source, resolveDir: process.cwd() + '/src' },
  bundle: true,
  write: false,
})
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
})
try {
  const p = await browser.newPage({
    viewport: process.env.TRAIL === 'touch' || process.env.BEBEK === 'touch' || process.env.FUEL === 'touch' || process.env.MARKET === 'touch' || process.env.WARUNG === 'touch' || process.env.FREIGHT_TOUCH || process.env.OPERATOR_TOUCH || process.env.FIRE_TOUCH || process.env.COURIER_TOUCH || process.env.OJEK_TOUCH || process.env.DUTY_TOUCH || process.env.MOBILE_METRICS || process.env.SHIFT_TOUCH ? { width: 393, height: 793 } : process.env.METRICS ? { width: 390, height: 780 } : { width: 1184, height: 708 },
    hasTouch: process.env.TRAIL !== 'pc' && process.env.BEBEK !== 'pc' && process.env.FUEL !== 'pc' && process.env.MARKET !== 'pc' && process.env.WARUNG !== 'pc' && !process.env.SOLAR && !process.env.DAILY && !(process.env.FREIGHT && !process.env.FREIGHT_TOUCH) && !(process.env.OPERATOR && !process.env.OPERATOR_TOUCH) && !(process.env.FIRE && !process.env.FIRE_TOUCH) && !(process.env.COURIER && !process.env.COURIER_TOUCH) && !(process.env.OJEK && !process.env.OJEK_TOUCH) && !(process.env.DUTY && !process.env.DUTY_TOUCH) && !(process.env.SHIFT && !process.env.SHIFT_TOUCH) && !process.env.JOBS && !process.env.PURWOSARI && !process.env.SOLO_KOTA && !process.env.BALAPAN && !process.env.MANAHAN && !process.env.KERATON && !process.env.PASAR_GEDE && !process.env.HERITAGE && !process.env.KARTASURA && !process.env.SUKOHARJO && !process.env.WONOGIRI && !process.env.BATARA,
    deviceScaleFactor: process.env.SOLAR || process.env.FREIGHT || process.env.OPERATOR || process.env.FIRE || process.env.COURIER || process.env.OJEK || process.env.DUTY || process.env.SHIFT || process.env.MOBILE_METRICS || process.env.SOLO_KOTA || process.env.BALAPAN || process.env.BATARA ? Number(process.env.TEST_DPR || 1) : 1,
  })
  const errors = []
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(String(e))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 1600))
      console.error(errors.at(-1))
    }
  })
  p.setDefaultTimeout(240000)
  await p.addInitScript(() => {
    let seed = 321
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  })
  await p.route('**/game.js', (r) =>
    r.fulfill({ contentType: 'text/javascript', body: bundle.outputFiles[0].text }),
  )
  const params = new URLSearchParams()
  if (process.env.MOBILE_METRICS) {
    params.set('quality', 'ultra')
    params.set('performance', process.env.PROFILE || 'mobile')
    if (process.env.RESOLUTION) params.set('resolution', process.env.RESOLUTION)
  }
  if (process.env.SHADOWS) params.set('shadows', process.env.SHADOWS)
  if (process.env.QUALITY) params.set('quality', process.env.QUALITY)
  if (process.env.FIRE || process.env.COURIER || process.env.DUTY || process.env.OJEK) await seedRailWallet(p)
  if (process.env.SHIFT) await seedWallet(p)
  await p.goto('http://localhost:3000/?' + params)
  await p.waitForFunction(
    () => !!window.journey?.step || document.querySelector('#load p')?.textContent.includes('Gagal'),
    undefined,
    { polling: 200 },
  )
  if (process.env.TRAIL) {
    await trailJourney(p, screenshots, process.env.TRAIL === 'touch')
    assert.deepEqual(errors, [])
  } else if (process.env.BEBEK) {
    await bebekJourney(p, screenshots, process.env.BEBEK === 'touch')
    assert.deepEqual(errors, [])
  } else if (process.env.FUEL) {
    await fuelJourney(p, screenshots, process.env.FUEL === 'touch')
    assert.deepEqual(errors, [])
  } else if (process.env.MARKET) {
    await marketJourney(p, screenshots, process.env.MARKET === 'touch')
    assert.deepEqual(errors, [])
  } else if (process.env.WARUNG) {
    await warungJourney(p, screenshots, process.env.WARUNG === 'touch')
    assert.deepEqual(errors, [])
  } else if (process.env.MOBILE_METRICS) {
    if (process.env.PROFILE !== "quality") await marketMetrics(p)
    for (const [name, view] of [['mobil', null], ['jendela', 4], ['luar', 2]]) {
      if(view === 4) {
        await p.keyboard.press('n')
        await p.locator('[data-stop="3"]').click()
        await p.locator('#ride').click()
      }
      const stats=await p.evaluate(v=>journey.workload(v),view)
      console.log(name,JSON.stringify(stats))
      assert(stats.depth.calls>0 && stats.calls>stats.depth.calls)
      if(process.env.RESOLUTION==='1080p') assert.deepEqual([stats.width,stats.height],[1080,1920])
      if (!process.env.QUALITY && !process.env.SHADOWS) {
        const mobile = process.env.PROFILE !== 'quality'
        assert.equal(stats.mobile, mobile)
        assert.equal(stats.shadow, mobile ? 1536 : 2048)
        assert.equal(stats.taps, mobile ? 8 : 16)
        if (mobile) {
          assert.equal(stats.msaa, 0)
          // Catch accidental double casting by the detailed vehicles and their proxies.
          assert(stats.depth.calls < 250 && stats.depth.triangles < 260000, name)
        }
        if (!process.env.RESOLUTION) {
          const scale = Math.min(1.6, Number(process.env.TEST_DPR || 1))
          assert.deepEqual([stats.width, stats.height], [Math.floor(393 * scale), Math.floor(793 * scale)])
        }
      }
      if(screenshots) await p.screenshot({path:screenshots+'/'+name+'.jpg',quality:95})
    }
    assert.deepEqual(errors, [])
  } else if (process.env.SOLAR) {
    if (process.env.SOLAR.startsWith("audit")) await auditJourney(p, screenshots, process.env.SOLAR)
    else if (process.env.SOLAR === "street") await streetViews(p, screenshots)
    else if (process.env.SOLAR === "junction") await junctionJourney(p, screenshots)
    else if (process.env.SOLAR === "density-reload") await densityReload(p, screenshots)
    else if (process.env.SOLAR === "lanes" || process.env.SOLAR === "jawa")
      await laneJourney(p, screenshots, process.env.SOLAR === "jawa")
    else if (process.env.SOLAR === "density") await densityJourney(p, screenshots)
    else if (process.env.SOLAR === "corridor") await corridorJourney(p, screenshots)
    else if (process.env.SOLAR === "spillback") await spillbackJourney(p,screenshots)
    else if (process.env.SOLAR === "city") await cityViews(p, screenshots)
    else if (process.env.SOLAR === "front") await forecastJourney(p, screenshots)
    else if (process.env.SOLAR === "drive") await forecastDrive(p, screenshots)
    else if (process.env.SOLAR === "npc") await npcJourney(p, screenshots)
    else await solarJourney(p,screenshots,process.env.SOLAR === "quick")
    assert.deepEqual(errors,[])
  } else if (process.env.DAILY) {
    await dailyJourney(p, screenshots)
    assert.deepEqual(errors, [])
  } else if (process.env.FREIGHT) {
    await freightJourney(p, screenshots, !!process.env.FREIGHT_TOUCH)
    assert.deepEqual(errors,[])
  } else if (process.env.OPERATOR) {
    await operatorJourney(p, screenshots, !!process.env.OPERATOR_TOUCH)
    assert.deepEqual(errors,[])
  } else if (process.env.FIRE) {
    await fireJourney(p, screenshots, !!process.env.FIRE_TOUCH)
    assert.deepEqual(errors,[])
  } else if (process.env.COURIER) {
    await courierJourney(p, screenshots, !!process.env.COURIER_TOUCH)
    assert.deepEqual(errors,[])
  } else if (process.env.OJEK) {
    await ojekJourney(p, screenshots, !!process.env.OJEK_TOUCH)
    assert.deepEqual(errors,[])
  } else if (process.env.DUTY) {
    await railJourney(p, screenshots, !!process.env.DUTY_TOUCH)
    assert.deepEqual(errors, [])
  } else if (process.env.SHIFT) {
    await shiftJourney(p, screenshots, !!process.env.SHIFT_TOUCH)
    assert.deepEqual(errors, [])
  } else if (process.env.JOBS) {
    const shot=async name=>{
      if(!screenshots)return
      await p.evaluate(()=>journey.render())
      await p.screenshot({path:screenshots+'/'+name+'.jpg',quality:94,animations:'disabled'})
    }
    const click = selector=>p.locator(selector).click({timeout:5000})
    const press = key=>p.keyboard.press(key)
    const data = ()=>p.evaluate(()=>journey.trips.account.data)
    const step = ()=>p.evaluate(()=>journey.step(.1))
    await p.addStyleTag({content:'* { transition:none !important }'})
    await press('4')
    await shot('pekerjaan')
    assert.equal(await p.locator('[data-job]').count(),4)
    await click('[data-job="2"]')
    await step()
    assert.match(await p.innerText('#fare'),/Pasar Pon/)
    await press('4')
    await click('#endRide')
    assert.equal((await data()).balance,0)
    await click('#close')
    let total = 0
    for (const [index,id] of [2,3,0,1,6,7,4,5].entries()) {
      await click('#work')
      if(id>=4) await click('[data-pane="1"]')
      if(id===6) await shot('jauh')
      await click('[data-job="'+id+'"]')
      const initial=await step()
      assert.equal(await p.evaluate(()=>journey.trips.current?.id),id,await p.innerText('#notice'))
      if(id===2) await shot('antar')
      const end=await p.evaluate(()=>journey.cycleJob())
      assert(end.x>initial.x+90 && end.velocity===0)
      if(id===2) await shot('tiba')
      await press('b')
      const account=await data()
      const payment=account.history[0]
      console.log(id,payment,account.balance)
      assert.equal(account.count,index+1)
      assert.equal(payment.job,id)
      total+=payment.price+payment.tip
      assert.equal(account.balance,total)
      assert.equal(await p.locator('.bill').count(),1)
      if(id===2) await shot('struk')
      await click('#keepDriving')
      await step()
    }
    await press('4')
    await click('[data-pane="2"]')
    await shot('riwayat')
    assert.equal(await p.locator('.offer').count(),5)
    const saved = await data()
    assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),walletKey),saved)
    await p.reload()
    await p.waitForFunction(()=>!!window.journey?.step,undefined,{polling:200})
    assert.deepEqual(await data(),saved)
    await press('4')
    assert.match(await p.innerText('.walletCard'),/8 perjalanan/)
    console.log('Saldo dan lima transaksi terakhir pulih',saved.balance)
    assert.deepEqual(errors,[])
  } else if (process.env.BATARA) {
    const step=t=>p.evaluate(t=>journey.step(t),t)
    const click=selector=>p.locator(selector).click()
    const shot=async(name,view)=>{
      console.log(name)
      if(!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name)))return
      await p.evaluate(view=>{
        const {world,cam,foot,train,network}=journey
        if(view){
          const at=(d,h,s)=>{const [x,z]=train.platforms[view.index].at(d,s);return [x,h,z]}
          const [x,y,z]=at(...view.camera)
          cam.position.set(x,y,z)
          cam.lookAt(...at(...view.target))
          world.show(x,z)
        }
        journey.render()
      },view)
      await p.screenshot({path:screenshots+'/'+name+'.jpg',quality:93})
    }
    for(const [i,name] of ['sukoharjo','pasarnguter','wonogiri'].entries()){
      await p.keyboard.press('n')
      await click('[data-line=out]')
      await click('[data-stop="'+(i+2)+'"]')
      await click('#visitPlatform')
      const state=await step(.2)
      assert(state.walking && state.deck,JSON.stringify(state))
      const side=i===2?-1:1,index=7+i
      await shot(name,{index,camera:[25.5+side*12,4.6,side*34],target:[25.5,2.5,side*13]})
      await step(.12)
      await shot(name+'-peron')
      const walk=(d,s)=>p.evaluate(([index,d,s])=>journey.walk(journey.train.platforms[index].at(d,s)),[index,d,s])
      await walk(-4,2.65)
      await walk(-4,side*6.7)
      await walk(25.5,side*6.7)
      await walk(25.5,side*13)
      await shot(name+'-ruang')
      await walk(25.5,side*6.7)
      await walk(-4,side*6.7)
      await walk(-4,2.65)
      assert((await walk(2.52,2.65)).deck)
      if(i===0){
        await p.keyboard.press('x')
        for(let k=0;k<10;k++)if((await step(1)).action==='train')break
        assert.equal((await step(.1)).action,'train')
        await p.keyboard.press('x')
        assert.equal((await step(.1)).role,'passenger')
        await p.keyboard.press('e')
        assert((await step(.1)).deck)
      }
    }
    await p.keyboard.press('n')
    await click('[data-line=out]')
    await click('#returnTrip')
    await shot('rute')
    await click('#ride')
    await step(1.4)
    assert(await p.evaluate(()=>journey.line.willReturn))
    // Accelerate only the service clock between stops, without skipping any exchange.
    for(const [i,name] of ['Solo Kota','Sukoharjo','Pasarnguter','Wonogiri','Pasarnguter','Sukoharjo','Solo Kota','Purwosari'].entries()){
      const result=await p.evaluate(()=>{
        const {line}=journey, prev=line.current
        for(let i=0;i<15000;i++){
          line.advance(.1,0,0,0)
          journey.world.lights.update(.1,[],0,0,null)
          if(line.current && line.current!==prev) return journey.step(2.7)
        }
        return journey.state
      })
      console.log(result.station)
      assert.equal(result.station,name)
      if(i===0){
        // Approach the first road crossing south of Sangkrah at line speed.
        await p.evaluate(()=>{
          const {line,network}=journey
          const gate=network.gates.find(g=>g.s>line.front+350 && g.width>=5)
          for(let k=0;k<9000 && gate.s-line.nose>9;k++){
            line.advance(.1,0,0,0)
            gate.update(.1,line)
          }
          if(!gate.warning || gate.amount!==1)throw Error('Palang belum tertutup')
          journey.step(.1)
          const {cam,world}=journey
          cam.position.set(gate.x+gate.a*14,2.36,gate.z+gate.b*14)
          cam.lookAt(gate.x,1.5,gate.z)
          world.show(gate.x,gate.z)
        })
        await shot('palang')
      }
      if(i===1){
        await p.keyboard.press('c')
        await step(.1)
        await shot('kereta')
        await p.keyboard.press('c')
        await step(1)
        await shot('pintu')
      }
      if(i===3){
        await step(10)
        await p.keyboard.press('h')
        await step(1)
        assert.equal(await p.evaluate(()=>journey.line.direction),-1)
        await shot('kabin-balik')
        await p.keyboard.press('h')
      }
    }
    await p.keyboard.press('e')
    assert((await step(.3)).walking)
    assert.deepEqual(errors,[])
  } else if (process.env.SUKOHARJO || process.env.WONOGIRI) {
    const wonogiri = !!process.env.WONOGIRI
    const shot = async name => {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({path: screenshots + '/' + name + '.jpg', quality: 94})
    }
    const { spine } = JSON.parse(readFileSync('assets/solo.json'))[wonogiri?'wonogiri':'sukoharjo']
    const samples = await p.evaluate(path => {
      const { clipsShelter, fleet } = journey
      let count = 0
      for (let i=1; i<path.length; i++) {
        const [x,z] = path[i-1], [u,v] = path[i]
        const yaw = Math.atan2(x-u,z-v)
        const steps = Math.ceil(Math.hypot(x-u,z-v)/2)
        for (let k=0; k<=steps; k++) {
          const a=x+(u-x)*k/steps, b=z+(v-z)*k/steps
          for (let id=0; id<fleet.length; id++) {
            if (clipsShelter(a,b,yaw,id)) throw Error('Obstacle '+[id,i,a,b])
            count++
          }
        }
      }
      return count
    }, spine)
    console.log('Vehicle checks', samples)
    if (wonogiri) await p.evaluate(() => journey.spawn(2243,12416,.99,.135))
    else await p.evaluate(() => journey.spawn(537.5,1782.8,-.335,.942))
    const views = wonogiri
      ? [[42,'batas'],[126,'jalan-raya'],[224,'nguter'],[285,'arah'],[290,'jembatan'],[371,'selatan'],
         [426,'giri-adipura'],[532,'raden-mas-said'],[598,'achmad-yani'],[spine.length-1,'pemuda']]
      : [[8,'gading'],[53,'grogol'],[120,'telukan'],[161,'selatan'],
         [197,'bulakrejo'],[272,'sudirman'],[spine.length-1,'veteran']]
    for (const [i,name] of views) {
      const state = await p.evaluate(([i,w]) => journey.southDrive(i,w), [i,wonogiri])
      assert(state.velocity>0)
      console.log(name, state.x, state.z)
      await shot(name)
    }
    await p.keyboard.press('m')
    const tab = wonogiri ? '#wonogiriView' : '#southView'
    assert.equal(await p.getAttribute(tab,'aria-pressed'), 'true')
    await shot('peta')
    await p.locator('#cityView').click()
    assert.equal(await p.getAttribute('#cityView','aria-pressed'), 'true')
    await p.locator(tab).click()
    const { nguter,terminalGiri,pasarKota,giriKrida,wonogiriStops } = await import('./src/wonogiri-layout.mjs')
    const { mall, jamu, pasar, alun, southStops } = await import('./src/sukoharjo-layout.mjs')
    const step = (dt=.3) => p.evaluate(t => journey.step(t), dt)
    const walk = (site,x,z) => p.evaluate(q => journey.walk(q), site.at(x,z))
    const stops = wonogiri ? wonogiriStops : southStops
    for (const site of stops) {
      if (site !== stops[0]) await p.keyboard.press('m')
      await p.locator('#' + site.id).click()
      await step()
      assert.equal(await p.innerText('#road'), site.name)
      await shot('tiba-' + site.id)
      await p.evaluate(() => {
        const { state, fleet, clipsShelter } = journey
        for (let i = 0; i < fleet.length; i++)
          if (clipsShelter(state.x, state.z, state.angle, i)) throw Error('Arrival ' + [state.x, state.z, i])
      })
      await p.keyboard.press('x')
      const person = await step(1)
      assert(person.walking)
      // Walk past the bonnet on the exit side before crossing the car's axis.
      const [side] = site.local(person.x,person.z)
      await walk(site,2*Math.sign(side),site.arrival[1]-5)
      await walk(site,0,site.arrival[1]-6)
      if (site === terminalGiri) await walk(site,0,12)
      if (site !== jamu) await walk(site,0,site===mall ? 8 : site===pasar ? -16 : site===terminalGiri ? -9 : -19)
      if (wonogiri) await shot('jalan-'+site.id)
      if (site===pasar || site===alun) await shot('jalan-'+site.id)
      await p.keyboard.press('r')
      assert.equal((await step(0.2)).action, 'enter')
      await p.keyboard.press('x')
      assert(!(await step(1)).walking)
    }
    await p.evaluate(() => journey.resetAt(148))
    await step()
    if (screenshots) await p.addStyleTag({ content: 'body > :not(#game) {display:none!important}' })
    const bridge = {at:(x,z)=>[7447+x,20156+z]}
    const scenes = wonogiri ? [
      ['pasar-nguter',nguter,[-6,2.8,20],[0,4.9,-1]],
      ['los-jamu',nguter,[1.8,1.68,-1],[-2,1.8,-11]],
      ['terminal',terminalGiri,[-3,4.2,45],[0,5,1]],
      ['bus',terminalGiri,[-19,2.25,36],[4,3,18]],
      ['pasar-kota',pasarKota,[-8,3.4,25],[0,7,0]],
      ['alun-alun',giriKrida,[3,2.6,18],[0,1.8,-8]],
      ['lapangan',giriKrida,[-38,53,37],[-3,0,-34]],
      ['sungai',bridge,[43,23,-61],[0,0,-6]],
    ] : [
      ['alun', alun, [-8,2.7,16],[0,2,-5]],
      ['lapangan', alun, [-57,42,36],[0,0,-35]],
      ['patung', jamu, [10,3.4,12],[0,4,0]],
      ['pasar', pasar, [10,3.2,24],[0,6,0]],
      ['mal', mall, [-15,5.3,37],[0,9,0]],
    ]
    for (const [name, site, eye, target] of scenes) {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) continue
      const pt = ([x, y, z]) => {
        const [u, v] = site.at(x, z)
        return [u, y, v]
      }
      await p.evaluate(
        ([eye, target]) => {
          const { cam, world, sun, climate } = journey
          cam.position.set(...eye)
          cam.lookAt(...target)
          sun.target.position.set(...target)
          sun.position.copy(sun.target.position).add(climate.direction)
          sun.shadow.needsUpdate = true
          world.show(eye[0], eye[2])
          journey.activity(journey.state.clock, eye[0], eye[2], cam)
        },
        [pt(eye), pt(target)],
      )
      await shot(name)
    }
    console.log(wonogiri ? 'Wonogiri OK' : 'Sukoharjo OK')
    assert.deepEqual(errors, [])
  } else if (process.env.KARTASURA) {
    const step = (t = 0.3) => p.evaluate((dt) => journey.step(dt), t)
    const shot = async (name) => {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
      console.log(name)
    }
    const { tugu, pasar, petilasan, terminal, kartasuraStops } = await import('./src/kartasura-layout.mjs')
    const walk = (site, x, z) => p.evaluate((q) => journey.walk(q), site.at(x, z))
    await p.evaluate(() => {
      const { fleet, clipsShelter, world } = journey
      for (let j=0;j<180;j++) {
        const a=j*Math.PI/90
        const x=-9191.1+13.3*Math.cos(a), z=-2169.2+13.3*Math.sin(a)
        for(let i=0;i<fleet.length;i++)
          if(clipsShelter(x,z,-a,i)) throw Error('Roundabout '+[i,j])
      }
      for (const [x,z] of [[-9191.1,-2169.2],[-9195,-2169.2]]) {
        if(!world.furniture.blocked(x,z,.35)) throw Error('Missing island')
      }
    })
    for (const site of kartasuraStops) {
      await p.keyboard.press('m')
      if (site === tugu) await shot('peta')
      await p.locator('#' + site.id).click()
      await step()
      assert.equal(await p.innerText('#road'), site.name)
      await shot('tiba-' + site.id)
      await p.evaluate(() => {
        const { state, fleet, clipsShelter } = journey
        for (let i = 0; i < fleet.length; i++)
          if (clipsShelter(state.x, state.z, state.angle, i)) throw Error('Arrival ' + [state.x, state.z, i])
      })
      await p.keyboard.press('x')
      assert((await step(1)).walking)
      if (site === terminal || site === petilasan) {
        if (site === petilasan) await walk(site, 5, 15)
        await walk(site, 0, 14)
        await walk(site, 0, site === terminal ? 4 : -9)
        await shot(site === terminal ? 'ruang-tunggu' : 'pelataran')
        await walk(site, 0, 13)
      }
      if (site === pasar) {
        await walk(site, 0, 5)
        await walk(site, 0, -14)
        assert.match(await p.innerText('#interact'), /Los Pasar/)
        await shot('los')
        await walk(site, 0, 4)
      }
      await p.keyboard.press('r')
      assert.equal((await step(0.2)).action, 'enter')
      await p.keyboard.press('x')
      assert(!(await step(1)).walking)
    }
    await p.evaluate(() => journey.resetAt(148))
    await step()
    if (screenshots) await p.addStyleTag({ content: 'body > :not(#game) {display:none!important}' })
    for (const [name, site, eye, target] of [
      ['tugu', tugu, [-8, 2.2, 25], [0, 6, 0]],
      ['bundaran', tugu, [26, 34, 41], [0, 1, 0]],
      ['arah', tugu, [-1, 2, 93], [1, 4, 51]],
      ['pasar', pasar, [10, 2.35, 31], [0, 5, -2]],
      ['kios', pasar, [-21, 1.77, 4], [-6, 2.5, -5]],
      ['atap', pasar, [-52, 54, 60], [0, 0, -18]],
      ['gerbang', petilasan, [-7, 2, 23], [0, 3, 0]],
      ['tembok', petilasan, [19, 3, 9], [-22, 2, 0]],
      ['terminal', terminal, [-13, 2.4, 38], [0, 4, 1]],
      ['peron', terminal, [17, 1.74, 34], [7, 1.94, 14]],
      ['simpang', tugu, [-113, 2.65, 691], [-94, 3.4, 622]],
    ]) {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) continue
      const pt = ([x, y, z]) => {
        const [u, v] = site.at(x, z)
        return [u, y, v]
      }
      await p.evaluate(
        ([eye, target]) => {
          const { cam, world, sun, climate } = journey
          cam.position.set(...eye)
          cam.lookAt(...target)
          sun.target.position.set(...target)
          sun.position.copy(sun.target.position).add(climate.direction)
          sun.shadow.needsUpdate = true
          world.show(eye[0], eye[2])
          journey.activity(journey.state.clock, eye[0], eye[2], cam)
        },
        [pt(eye), pt(target)],
      )
      await shot(name)
    }
    assert.deepEqual(errors, [])
    console.log('Kartasura OK')
  } else if (process.env.HERITAGE) {
    const step = (dt) => p.evaluate((t) => journey.step(t), dt)
    const shot = async (name) => {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
      console.log(name)
    }
    for (const [name, start] of [
      ['samratulangi', [-2816, -1084, -0.91, 0.415]],
      ['batas-barat', [-7763, -1538, -.905, -.428]],
      ['gembongan', [-7307, -1299, -0.87, -0.49]],
      ['akses', [-7123, -1679, -0.97, -0.24]],
    ]) {
      await p.evaluate((s) => journey.spawn(...s), start)
      await p.keyboard.down('w')
      const s = await step(name === 'akses' ? 1.25 : 2.2)
      await p.keyboard.up('w')
      assert(s.x < start[0] - 5 && s.velocity > 0, JSON.stringify(s))
      if (name === 'batas-barat') assert(s.x < -7780)
      if (name === 'samratulangi') assert(s.x < -2830)
      await shot(name)
    }
    await p.keyboard.press('m')
    await shot('peta')
    await p.locator('#heritage').click()
    await step(0.3)
    assert.equal(await p.innerText('#road'), 'The Heritage Palace')
    await shot('tiba')
    await p.evaluate(() => {
      const { state, clipsShelter, fleet, world, heritagePoint } = journey
      for (let i = 0; i < fleet.length; i++) {
        for (let z = 12.5; z <= 68; z += 0.5)
          if (clipsShelter(...heritagePoint(0, z), state.angle, i)) throw Error('Aisle ' + [i, z])
        for (const [x, z] of [
          [10, 20],
          [-6.35, 24],
          [-5.44, 30],
          [11.8, 37],
          [10.6, 54],
        ])
          if (!clipsShelter(...heritagePoint(x, z), state.angle, i))
            throw Error('Missed obstacle ' + [i, x, z])
      }
      // Discard each road segment whose centreline lacks 1.2 m clearance.
      const key = (x, z) => x.toFixed(1) + ',' + z.toFixed(1)
      const network = new Map()
      const edge = (a, b) => {
        if (!network.has(a)) network.set(a, [])
        network.get(a).push(b)
      }
      for (const { x, z, a, b, l } of world.roads) {
        if (x > -2820) continue
        let clear = true
        for (let j = 0; j <= Math.ceil(l); j++) {
          const t = Math.min(j, l),
            u = x + a * t,
            v = z + b * t
          if (world.blocked(u, v, 1.2) || world.furniture.blocked(u, v, 1.2)) {
            clear = false
            break
          }
        }
        if (!clear) continue
        const start = key(x, z),
          end = key(x + a * l, z + b * l)
        edge(start, end)
        edge(end, start)
      }
      const reached = new Set([key(-2830, -1077.5)])
      for (const id of reached) for (const next of network.get(id) || []) reached.add(next)
      for (const goal of [[-7158.2,-1626.2],[-9181.9,-2159.5],[-9204.4,-2168.6],[-8769.2,-1937.2],
        [-9376.3,-2856.1],[-8981.3,-1173],[-7482.6,-1406.2],[-9322.4,-2059.9]]) {
        if (!reached.has(key(...goal))) throw Error('Road obstruction at ' + goal + ', reached ' + reached.size)
      }
    })
    await p.keyboard.press('x')
    assert((await step(1)).walking)
    const walk = (x, z) => p.evaluate(([x, z]) => journey.walk(journey.heritagePoint(x, z)), [x, z])
    await walk(2, 25)
    await walk(0, 14)
    assert.match(await p.innerText('#interact'), /The Heritage Palace/)
    await shot('berjalan')
    await walk(0, -4)
    assert.match(await p.innerText('#interact'), /Serambi/)
    await shot('serambi')
    await walk(0, 22)
    await p.keyboard.press('r')
    assert.equal((await step(0.2)).action, 'enter')
    await p.keyboard.press('x')
    assert(!(await step(1)).walking)
    await p.evaluate(() => journey.resetAt(148))
    await step(0.2)
    if (screenshots) await p.addStyleTag({ content: 'body > :not(#game) {display:none!important}' })
    for (const [name, eye, target] of [
      ['fasad', [-1, 2, 29], [0, 7, 0]],
      ['halaman', [-10, 6, 47], [5, 6, 12]],
      ['pabrik', [-9, 2.4, 9], [18, 14, 36]],
      ['pintu', [8, 1.67, 15], [0, 5, 0]],
      ['udara', [-32, 94, 92], [38, 0, 32]],
      ['jalan', [73, 2.2, -22], [64, 5, -5]],
      ['selasar', [-10, 1.7, 55], [-11, 2, 12]],
      ['mobil', [6.8, 1.04, 27], [10, 1.34, 20]],
      ['koleksi', [8.6, 0.78, 42], [12, 1, 37]],
    ]) {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) continue
      await p.evaluate(
        ([eye, target]) => {
          const { cam, world, heritagePoint, sun, climate } = journey
          const pt = ([x, y, z]) => {
            const [u, v] = heritagePoint(x, z)
            return [u, y, v]
          }
          const [x, y, z] = pt(eye)
          cam.position.set(x, y, z)
          cam.lookAt(...pt(target))
          sun.target.position.set(...pt(target))
          sun.position.copy(sun.target.position).add(climate.direction)
          sun.shadow.needsUpdate = true
          world.show(x, z)
          journey.activity(journey.state.clock, x, z, cam)
        },
        [eye, target],
      )
      await shot(name)
    }
    assert.deepEqual(errors, [])
    console.log('Heritage OK')
  } else if (process.env.PASAR_GEDE) {
    const step = (dt) => p.evaluate((t) => journey.step(t), dt)
    const shot = async (name) => {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 94 })
      console.log(name)
    }
    for (const [name, start, crossed] of [
      ['dari-balaikota', [1194, -65.6, 0.98, -0.195], (s) => s.x > 1210],
      ['dari-sangkrah', [1438, 244, 0.15, -0.989], (s) => s.z < 230],
    ]) {
      await p.evaluate((start) => journey.spawn(...start), start)
      await p.keyboard.down('w')
      const s = await step(2.12)
      await p.keyboard.up('w')
      assert(crossed(s) && s.velocity > 0, JSON.stringify(s))
      await shot(name)
    }
    await p.keyboard.press('m')
    await shot('peta')
    await p.locator('#pasarGede').click()
    await step(0.31)
    assert.equal(await p.innerText('#road'), 'Pasar Gede')
    await shot('pasar')
    const arcs = (await p.evaluate(() => journey.world.roads)).filter(({ x, z, a, b, l }) =>
      clockArc(x, z, a, b, l),
    )
    assert(arcs.length >= 20)
    const checked = await p.evaluate(
      ({ arcs, counters, pasarCarts, pasarCabs }) => {
        const { world, clipsShelter, pasarPoint: at, fleet, state } = journey
        for (let i = 0; i < fleet.length; i++) {
          if (clipsShelter(state.x, state.z, state.angle, i)) throw Error('Blocked arrival ' + i)
          if (!clipsShelter(...at(0, -34), state.angle, i)) throw Error('Unprotected entrance ' + i)
        }
        if (!world.blocked(...at(0, 0), 0.29)) throw Error('Missing tower')
        let road = 0,
          walk = 0
        for (const { x, z, a, b, l } of arcs) {
          for (let d = 0; d < l; d += 0.5) {
            for (let i = 0; i < fleet.length; i++) {
              if (clipsShelter(x + a * d, z + b * d, Math.atan2(-a, -b), i))
                throw Error('Blocked ring ' + [x, z, d, i])
            }
            road++
          }
        }
        const obstructed = (x, z) =>
          world.blocked(...at(x, z), 0.3) || world.furniture.blocked(...at(x, z), 0.3)
        for (const [x, z] of [
          ...pasarCarts,
          ...pasarCabs,
          ...counters.map(({ side, z }) => [3.25 * side, z]),
        ]) {
          if (!obstructed(x, z)) throw Error('Missing collider ' + [x, z])
        }
        for (const x of [-7, 0, 7]) {
          for (let z = x ? -42 : -25; z >= -90; z -= 0.25) {
            if (obstructed(x, z)) throw Error('Blocked aisle ' + [x, z])
            walk++
          }
        }
        return { road, walk, vehicles: fleet.length }
      },
      { arcs, counters, pasarCarts, pasarCabs },
    )
    console.log(checked)
    await p.keyboard.press('x')
    assert((await step(1)).walking)
    const walk = (x, z) => p.evaluate(([x, z]) => journey.walk(journey.pasarPoint(x, z)), [x, z])
    await walk(5.5, -23)
    await walk(0, -30)
    await shot('pintu')
    await walk(0, -44)
    assert.match(await p.innerText('#interact'), /Los buah/)
    await shot('lorong')
    await walk(0, -76)
    assert.match(await p.innerText('#interact'), /Jajanan Solo/)
    await shot('jajanan')
    await walk(0, -88)
    await walk(0, -48)
    await walk(0, -29)
    await p.keyboard.press('r')
    assert.equal((await step(0.2)).action, 'enter')
    await p.keyboard.press('x')
    assert(!(await step(1)).walking)
    await p.evaluate(() => journey.resetAt(148))
    await step(0.2)
    if (screenshots) await p.addStyleTag({ content: 'body > :not(#game) {display:none!important}' })
    for (const [name, eye, target] of [
      ['fasad', [2, 2.7, -11], [0, 8, -40]],
      ['atap', [-17, 10, -18], [1, 8, -46]],
      ['tugu', [18, 2.3, 16], [-4, 5, -13]],
      ['udara', [19, 69, -9], [0, 0, -54]],
      ['pasar-barat', [-25, 3, -3], [-45, 4, -24]],
      ['los', [-1.3, 1.7, -44], [0.7, 2, -60]],
      ['keluar', [0, 1.6, -60], [0, 2.28, -38]],
      ['buah', [-0.8, 1.62, -45], [3.2, 1.6, -50]],
      ['dawet', [0.7, 1.62, -63], [-3.25, 1.5, -67]],
    ]) {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) continue
      await p.evaluate(
        ([eye, target]) => {
          const { cam, world, pasarPoint, sun, climate } = journey
          const pt = ([x, y, z]) => {
            const [u, v] = pasarPoint(x, z)
            return [u, y, v]
          }
          const [x, y, z] = pt(eye)
          cam.position.set(x, y, z)
          cam.lookAt(...pt(target))
          sun.target.position.set(...pt(target))
          sun.position.copy(sun.target.position).add(climate.direction)
          sun.shadow.needsUpdate = true
          world.show(x, z)
          journey.showCabs(x, z)
          journey.activity(journey.state.clock, x, z, cam)
        },
        [eye, target],
      )
      await shot(name)
    }
    assert.deepEqual(errors, [])
    console.log('Pasar Gede OK')
  } else if (process.env.KERATON) {
    const step = (dt) => p.evaluate((t) => journey.step(t), dt)
    const shot = async (name) => {
      console.log(name)
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 94 })
    }
    const walk = (x, z) => p.evaluate(([x, z]) => journey.walk(journey.palacePoint(x, z)), [x, z])
    const samples = await p.evaluate(
      ({ stops, axis, vendors, promenades, parkedBecak }) => {
        const { world, clipsShelter, fleet, palacePoint: at } = journey
        const yaw = Math.atan2(axis[1], -axis[0])
        for (let i = 0; i < fleet.length; i++) {
          for (const { x, z, dir } of stops) {
            if (clipsShelter(...at(x, z), yaw + (dir < 0 ? Math.PI : 0), i))
              throw Error('Blocked arrival ' + [i, x, z])
          }
          if (!clipsShelter(...at(74, 38), yaw, i) || !clipsShelter(...at(50, 710), yaw, i))
            throw Error('Missing gate collision for ' + i)
        }
        let count = 0
        for (const { x, z, a, b, l, w, n } of world.roads) {
          if (n !== 'Alun-Alun Selatan') continue
          for (let d = 0; d < l; d += 0.5) {
            const u = x + a * d,
              v = z + b * d
            if (
              world.blocked(u, v, w / 2) ||
              world.furniture.blocked(u, v, w / 2) ||
              clipsShelter(u, v, Math.atan2(-a, -b), 7)
            )
              throw Error('Blocked road ' + [u, v])
            count++
          }
        }
        const free = (x, z) => !world.blocked(...at(x, z), 0.3) && !world.furniture.blocked(...at(x, z), 0.3)
        // Traverse only passable road segments. Connectivity alone would miss
        // a tree, cart or gatepost placed across a street by the scene generator.
        const edges = new Map()
        function connect(from, to) {
          if (!edges.has(from)) edges.set(from, [])
          edges.get(from).push(to)
        }
        for (const { x, z, a, b, l } of world.roads) {
          if (x < 380 || x > 1130 || z < 260 || z > 1570) continue
          const yaw = Math.atan2(-a, -b)
          let open = true
          for (let d = 0; d < l; d += 0.75) {
            const u = x + d * a,
              v = z + d * b
            if (
              world.blocked(u, v, 1.02) ||
              world.furniture.blocked(u, v, 1.02) ||
              clipsShelter(u, v, yaw, 0)
            ) {
              open = false
              break
            }
          }
          if (!open) continue
          const from = String([x, z]),
            to = String([+(x + l * a).toFixed(1), +(z + l * b).toFixed(1)])
          connect(from, to)
          connect(to, from)
        }
        const reached = new Set(['1041.5,296.4'])
        for (const point of reached) for (const next of edges.get(point) ?? []) reached.add(next)
        for (const point of ['938.1,625', '882.2,809', '659.1,1454.5', '642.3,1511.4'])
          if (!reached.has(point)) throw Error('No drivable route from Gladag to ' + point)
        const blocked = []
        for (const [x, z] of promenades)
          for (let d = -16; d <= 16; d += 0.25) if (!free(x + d, z)) blocked.push([x + d, z])
        for (const [x, z, dir] of vendors)
          if (
            free(x, z) ||
            !free(x + 0.38, z + dir * 0.91) ||
            !free(x - 0.64, z - dir * 1.13) ||
            !free(x + 0.58, z - dir * 1.38)
          )
            blocked.push(['stall', x, z])
        for (const [x, z] of parkedBecak) if (free(x, z)) throw Error('Missing cab ' + [x, z])
        if (blocked.length) throw Error('Blocked ' + JSON.stringify(blocked))
        return count
      },
      { stops: palaceStops, axis: palaceAxis, vendors, promenades, parkedBecak },
    )
    console.log(samples, 'road samples clear, 10 vehicles checked at each gate and arrival')
    for (const stop of palaceStops) {
      await p.keyboard.press('m')
      if (stop.id === 'alunUtara') await shot('peta')
      await p.locator('#' + stop.id).click()
      await step(0.25)
      assert.equal(await p.innerText('#road'), stop.name)
      await shot(stop.id)
      await p.keyboard.press('x')
      assert((await step(1)).walking)
      if (stop.id === 'keraton') {
        await walk(71, 1)
        await walk(74, 19)
        await shot('pelataran')
        await walk(74, 34)
        assert.match(await p.innerText('#interact'), /Kori Kamandungan Lor/)
      } else if (stop.id === 'alunUtara') {
        await walk(71, -194)
        await walk(74, -181)
      } else {
        await walk(48, 669)
        await walk(45, 635)
      }
      await p.keyboard.press('r')
      assert.equal((await step(0.2)).action, 'enter')
      await p.keyboard.press('x')
      assert(!(await step(1)).walking)
    }
    // Direct steering over the old southern boundary and through Gading.
    for (const [name, start, crossed] of [
      ['batas', [954, 763, -0.611, 0.792], (state) => state.z > 770],
      [
        'gerbang',
        [...palacePoint(45, 722), palaceAxis[1], -palaceAxis[0]],
        (state) => palaceLocal(state.x, state.z)[1] < 707,
      ],
    ]) {
      await p.evaluate((start) => journey.spawn(...start), start)
      await p.keyboard.down('w')
      const state = await step(2.6)
      await p.keyboard.up('w')
      assert(crossed(state) && state.velocity > 0, JSON.stringify(state))
      await shot(name)
    }
    if (screenshots) await p.addStyleTag({ content: 'body > :not(#game) {display:none!important}' })
    for (const [name, eye, target] of [
      ['gladag', [84, 2.5, -484], [76, 4, -464]],
      ['kidul', [56, 3, 479], [45, 5, 449]],
      ['pedagang', [56, 1.75, -194], [50, 1.45, -188]],
      ['becak', [81.2, 1.67, -1], [86, 1.2, 1]],
      ['jajan', [57.3, 1.65, 668], [63, 1.4, 663]],
      ['beringin', [53, 2.8, 568], [60, 6, 584]],
      ['kori', [91, 3, 13], [73, 5.6, 41]],
      ['menara', [86, 8, 1], [60, 13, 44]],
      ['pagelaran', [68, 4, -217], [74, 8, -158]],
      ['gading', [61, 3.4, 733], [45, 5, 710]],
      ['utara', [42, 67, -362], [74, 0, -230]],
      ['selatan', [81, 61, 632], [45, 1, 568]],
    ]) {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) continue
      await p.evaluate(
        ([eye, target]) => {
          const { cam, world, palacePoint } = journey
          const pt = ([x, y, z]) => {
            const [u, v] = palacePoint(x, z)
            return [u, y, v]
          }
          const [x, y, z] = pt(eye)
          cam.position.set(x, y, z)
          cam.lookAt(...pt(target))
          world.show(x, z)
          journey.showCabs(x, z)
          journey.activity(journey.state.clock, x, z, cam)
        },
        [eye, target],
      )
      await shot(name)
    }
    assert.deepEqual(errors, [])
  } else if (process.env.MANAHAN) {
    const step = dt => p.evaluate(t => journey.step(t), dt)
    const shot = async name => {
      console.log(name)
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 94 })
    }
    // Drive over each former boundary without using the map.
    for (const [name, start, crossed] of [
      ['samratulangi', [-1896, -1107.7, .984, -.177], state => state.z < -1110],
      ['haryono', [-970, -1559.4, -.705, .709], state => state.x < -980],
    ]) {
      await p.evaluate(start => journey.spawn(...start), start)
      await p.keyboard.down('w')
      const state = await step(2.4)
      await p.keyboard.up('w')
      assert(crossed(state) && state.velocity > 0, JSON.stringify(state))
      await shot(name)
    }
    await p.keyboard.press('m')
    await shot('peta')
    await p.locator('#manahan').click()
    await step(.25)
    assert.equal(await p.innerText('#road'), 'Stadion Manahan')
    await shot('stadion')
    const gate = await p.evaluate(() => {
      const { stadiumPoint: at, clipsShelter, world, fleet } = journey
      for (let i = 0; i < fleet.length; i++) {
        if (!clipsShelter(...at(0, 123), 0, i) || clipsShelter(...at(0, 154), 0, i)) return false
      }
      return world.blocked(...at(0, -101), .29) && world.blocked(...at(1, 123), .29)
    })
    assert(gate)
    const lanes = []
    for (let lane = 1; lane <= 8; lane++)
      for (let i = 0; i < 512; i++) lanes.push(runnerAt(lane, lapLength(lane) * i / 512).slice(0, 2))
    const checks = await p.evaluate(lanes => {
      const { world, clipsShelter, stadiumPoint: at } = journey
      const clear = (x, z, r) => !world.blocked(x, z, r) && !world.furniture.blocked(x, z, r)
      let samples = 0
      for (const road of world.roads.filter(r => r.n === 'Stadion Manahan')) {
        const {x, z, a, b, l, w} = road
        for (let d = 0; d < l; d += .5) {
          const u = x + d * a, v = z + d * b
          if (!clear(u, v, w / 2) || clipsShelter(u, v, Math.atan2(-a, -b), 7))
            throw Error('Blocked service road ' + [u, v])
          samples++
        }
      }
      for (const [x, z] of lanes) if (!clear(x, z, .4)) throw Error('Blocked running lane ' + [x, z])
      for (let x = 18; x <= 50; x += .25)
        for (const sign of [-1, 1])
          if (!clear(...at(sign * x, 141), .4)) throw Error('Blocked promenade ' + sign * x)
      for (const [x,z] of [[14,133],[57.65,138],[-60.25,138],[36,121],[103,0]])
        if (!clipsShelter(...at(x,z), 0, 0)) throw Error('Missing collision ' + [x,z])
      return samples
    }, lanes)
    console.log(checks, 'service road samples and', lanes.length, 'runner positions clear')
    await p.keyboard.press('x')
    assert((await step(1)).walking)
    const walk = (x, z) => p.evaluate(([x,z]) => journey.walk(journey.stadiumPoint(x,z)), [x,z])
    await walk(3, 146)
    await walk(0, 134)
    await shot('gerbang')
    await walk(0, 101)
    await shot('lorong')
    await walk(0, 76)
    await shot('lintasan')
    await walk(10, 61)
    await walk(10, 25)
    await walk(0, 0)
    await shot('lapangan')
    await p.keyboard.press('r')
    assert.equal((await step(.2)).action, 'enter')
    await p.keyboard.press('x')
    assert(!(await step(1)).walking)
    if (screenshots) await p.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
    if (screenshots && (!process.env.VIEWS || process.env.VIEWS.split(',').includes('pelari'))) {
      // Put the camera a few metres inside lane 1, looking back towards the pack.
      const time = await p.evaluate(() => journey.state.clock)
      const [x,z,u,v] = runnerAt(1, 53 + time * 2.75)
      await p.evaluate(([x,z,u,v]) => {
        const { cam, world, activity, state } = journey
        cam.position.set(x + 5*u + 3*v, 1.4, z + 5*v - 3*u)
        cam.lookAt(x, 1.1, z)
        world.show(x,z)
        activity(state.clock, x, z, cam)
      }, [x,z,u,v])
      await shot('pelari')
    }
    for (const [name,eye,target] of [
      ['fasad', [-42, 6, 160], [8, 9, 100]],
      ['tribun', [-24, 2, -16], [50, 9, 22]],
      ['taman', [18, 2, 142], [13, 1.9, 130]],
      ['parkir', [55, 2.5, 145], [64, 1, 138]],
      ['latihan', [-195, 16, 71], [-215, 0, 29]],
      ['jalan', [67, 4, 189], [42, 3, 167]],
      ['udara', [-39, 88, 62], [0, 0, 5]],
      ['gawang', [14, 1.7, 48], [0, 3, 53]],
    ]) {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) continue
      await p.evaluate(([eye, target]) => {
        const {cam, world, stadiumPoint} = journey
        const pt = ([x,y,z]) => { const [u,v] = stadiumPoint(x,z); return [u,y,v] }
        const [x,y,z] = pt(eye)
        cam.position.set(x,y,z)
        cam.lookAt(...pt(target))
        world.show(x,z)
        journey.activity(journey.state.clock, x, z, cam)
      }, [eye,target])
      await shot(name)
    }
    assert.deepEqual(errors, [])
  } else if (process.env.BALAPAN) {
    const step = (dt) => p.evaluate((t) => journey.step(t), dt)
    const key = k => p.keyboard.press(k)
    const shot = async (name) => {
      console.log(name)
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 93 })
    }
    await p.evaluate(() => journey.spawn(455.7, -866, -.013, -1))
    await p.keyboard.down('w')
    const north = await step(2)
    await p.keyboard.up('w')
    assert(north.z < -880 && north.velocity > 0, JSON.stringify(north))
    await key('m')
    await p.locator('#balapan').click()
    assert(Math.abs((await step(.2)).x - 160.1) < 1)
    await shot('stasiun')
    await key('x')
    assert((await step(1)).walking)
    const walk = (x,z) => p.evaluate(([x,z]) => journey.walk(journey.balapanPoint(x,z)), [x,z])
    await p.locator('[data-mode="rail"]').click()
    await step(0.1)
    const bearing = () => p.innerText('#bearing span')
    assert.match(await bearing(), /Masuk Balapan/)
    await walk(3, 16)
    await walk(0, 13)
    await shot('masuk')
    await walk(0, 7)
    assert.match(await bearing(), /Aula Balapan/)
    await walk(0, -10)
    assert.match(await bearing(), /Gerbang peron/)
    await shot('aula')
    await walk(0, -18)
    assert.match(await bearing(), /Peron 1 Balapan/)
    await walk(0, -25.6)
    assert.match(await bearing(), /Peron 1 Balapan · Tiba/)
    await p.locator('[data-mode="rail"]').click()
    const checks = await p.evaluate(({ lanes, seats }) => {
      const { foot, world, balapanPoint: at } = journey
      const clear = (x, z, radius) => {
        const [u, v] = at(x, z)
        return !world.furniture.blocked(u, v, radius) && !world.blocked(u, v, radius)
      }
      // Sweep both directions, including the extremes of every passenger path.
      let samples = 0
      for (const { z, centres } of lanes)
        for (const centre of centres)
          for (let i = -64; i <= 64; i++) {
            if (!clear(centre + i / 4, z, 0.42)) throw Error('Passenger path blocked ' + [centre + i / 4, z])
            samples++
          }
      for (const x of seats) {
        if (clear(x, -36.1, 0.29)) throw Error('Missing bench ' + x)
        for (const side of [-1, 1])
          if (!world.nearPeople(...at(x + side * 0.64, -36), 0.05)) throw Error('Empty bench ' + x)
      }
      for (const x of [-15, -9, 7, 10])
        if (!world.nearPeople(...at(x, -24.36), 0.05)) throw Error('Missing passenger ' + x)
      for (const x of [-3.51, 3.51])
        if (clear(x, -20, 0.29)) throw Error('Missing counter ' + x)
      for (let x = -155; x <= 96; x += 0.25)
        if (!foot.free(...at(x, -25.6))) throw Error('Blocked platform 1 at ' + x)
      return samples
    }, { lanes: walkingLanes, seats: seatRows })
    assert.equal(checks, 1548)
    console.log('Balapan •', checks, 'walking samples, benches, counters and full platform 1 clear')
    await walk(13,-25.6)
    await shot('peron')
    await walk(-2, -25.6)
    await shot('dinding')
    await walk(0, -25.6)
    await walk(0, 12)
    await key('m')
    assert.equal(await p.innerText('#platform'), 'Peron Solo Balapan')
    await p.locator('#platform').click()
    const visit = await step(0.1)
    assert(visit.walking && !visit.deck && !visit.role)
    assert.equal(await p.innerText('#footTitle'), 'Peron Solo Balapan')
    assert(await p.locator('#interact').isDisabled())
    await key('n')
    assert.equal(await p.locator('[data-stop]').count(), 7)
    assert.doesNotMatch(await p.innerText('.route'), /Balapan/)
    await p.locator('#close').click()
    await key('r')
    await step(0.1)
    assert.equal((await step(0)).action, 'enter')
    await key('x')
    assert(!(await step(1)).walking)
    if (screenshots) await p.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
    for (const [name,eye,target] of [
      ['pelataran',[-22,4,24],[0,4,1]],
      ['emplasemen',[122,32,-11],[0,0,-55]],
      ['penumpang', [14, 1.85, -33.4], [8, 1.28, -36]],
      ['komuter',[56,2,-35],[43,2,-41]],
      ['jpo',[159,17,-147],[81,7,-66]],
      ['monumen',[20,3,28],[33,2,21]],
    ]) {
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) continue
      await p.evaluate(([eye,target])=>{
        const {cam,world,balapanPoint}=journey
        const pt=([x,y,z])=>{const [u,v]=balapanPoint(x,z);return [u,y,v]}
        const [x,y,z]=pt(eye)
        cam.position.set(x,y,z)
        cam.lookAt(...pt(target))
        world.show(x,z)
        journey.activity(journey.state.clock, x, z, cam)
      },[eye,target])
      await shot(name)
    }
    assert.deepEqual(errors, [])
  } else if (process.env.SOLO_KOTA) {
    const step = (dt) => p.evaluate((t) => journey.step(t), dt)
    const key = k => p.keyboard.press(k)
    const shot = async (name) => {
      console.log(name)
      if (!screenshots || (process.env.VIEWS && !process.env.VIEWS.split(',').includes(name))) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 93 })
    }
    // Drive through the old boundary on the road parallel to the rail.
    await p.evaluate(() => journey.spawn(1186, 323.45, .961, .276))
    await p.keyboard.down('w')
    const east = await step(3)
    await p.keyboard.up('w')
    assert(east.x > 1210 && east.velocity > 0, JSON.stringify(east))
    await key('m')
    await p.locator('#soloKota').click()
    assert(Math.abs((await step(.2)).x - 1816) < 1)
    await shot('stasiun')
    await key('x')
    assert((await step(1)).walking)
    const walk = (x,z) => p.evaluate(([x,z]) => journey.walk(journey.stationPoint(x,z)), [x,z])
    // Pass the front corner of the parked GT before turning towards the door.
    await walk(3,31)
    await walk(0,30)
    await walk(0,28)
    await step(.08)
    await shot('masuk')
    await walk(0,17)
    await walk(0,8.82)
    await walk(-29.5,8.82)
    const access = await p.evaluate(() => {
      const j = journey, platform = j.train.platforms[6]
      j.walk(platform.at(-4))
      j.walk(platform.at(j.firstDoor))
      return j.state
    })
    assert(access.deck && access.action === 'terminal')
    await shot('peron')
    await key('n')
    await p.locator('[data-stop="5"]').click()
    await p.locator('#drive').click()
    assert.equal((await step(10)).role, 'driver')
    await p.keyboard.down('w')
    await step(16)
    await p.keyboard.up('w')
    await key('h')
    assert.equal((await step(.1)).role, 'passenger')
    await key('e')
    const arrival = await p.evaluate(() => {
      for(let i=0; i<110 && !journey.foot.active; i++) journey.step(1)
      return journey.state
    })
    assert.equal(arrival.station, 'Solo Kota')
    assert(arrival.walking && arrival.deck)
    await shot('tiba')
    await p.evaluate(() => journey.walk(journey.train.platforms[6].at(-4)))
    await walk(-29.5,8.82)
    await walk(-17,8.82)
    await shot('sisi-rel')
    await walk(0,8.82)
    await walk(0,29)
    await shot('keluar')
    assert.deepEqual(errors, [])
  } else if (process.env.PURWOSARI) {
    const key = (k) => p.keyboard.press(k)
    const step = (dt) => p.evaluate((t) => journey.step(t), dt)
    const shot = async (name) => {
      if (screenshots) {
        await p.evaluate(() => journey.render())
        await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
      }
      console.log(name)
    }
    // The former western boundary must be passable in normal driving.
    await p.evaluate(() => {
      const [x,z,a,b] = journey.world.mainAt(-1145, -2.05)
      journey.spawn(x,z,a,b)
    })
    await p.keyboard.down('w')
    const crossing = await step(4.5)
    await p.keyboard.up('w')
    assert(crossing.x > -1100 && crossing.velocity > 0, JSON.stringify(crossing))
    await p.evaluate(() => journey.resetAt())
    await step(.2)
    await key('m')
    await shot('peta')
    await p.locator('#purwosari').click()
    assert.equal((await step(.25)).x, -2640)
    await shot('stasiun')
    await key('x')
    assert((await step(1)).walking)
    await p.locator('[data-mode="rail"]').click()
    await step(.1)
    assert.match(await p.innerText('#bearing span'), /Masuk Purwosari/)
    await p.evaluate(() => journey.walk([journey.state.x, -914]))
    assert.match(await p.innerText('#bearing span'), /Lorong Purwosari/)
    await p.evaluate(() => journey.walk([-2640, -945]))
    assert.match(await p.innerText('#bearing span'), /Tangga Purwosari/)
    await p.evaluate(() => {
      const j = journey, platform = j.train.platforms[0]
      j.walk([-2610, -945])
      j.walk(platform.at(-3.5))
      j.walk(platform.at(j.firstDoor), false)
    })
    assert.equal((await step(.1)).action, 'wait')
    await key('x')
    for (let i = 0; i < 15 && (await step(1)).action !== 'train'; i++) {}
    assert.equal((await step(0)).action, 'train')
    await shot('peron')
    await key('x')
    assert.equal((await step(1)).role, 'passenger')
    await key('c')
    await step(13)
    await shot('berangkat')
    await key('e')
    await step(65)
    const west = await step(0)
    assert(west.x < -1500 && west.x > -2050 && west.role === 'passenger')
    await shot('koridor')
    const arrival = await p.evaluate(() => {
      for (let i = 0; i < 190 && !journey.foot.active; i++) journey.step(1)
      return journey.state
    })
    assert.equal(arrival.station, 'Sriwedari')
    assert(arrival.walking && arrival.deck)
    await shot('sriwedari')
    assert.deepEqual(errors, [])
  } else if (process.env.PARKING_RUSH) {
    await parkingRush(p, screenshots)
    assert.deepEqual(errors, [])
  } else if (process.env.PARKING) {
    const results = await p.evaluate(() => {
      // Isolate the shelter from unrelated traffic. Use the regular driving and exit controls.
      journey.traffic.length = 0
      return journey.busStops.flatMap(stop => [0, 6, 7].flatMap(i =>
        [18,-18,34,-34].map(deg => [stop.name,i,deg,journey.approachShelter(stop,i,deg)])))
    })
    const failures = results.filter(([, , , checks]) => !Object.values(checks).every(Boolean))
    console.log(results.length, 'parking approaches', failures)
    assert.equal(failures.length, 0)
    assert.deepEqual(errors, [])
  } else if (process.env.BLOCKED_DOORS) {
    await blockedDoors(p, screenshots, process.env.BLOCKED_DOORS === 'all')
    assert.deepEqual(errors, [])
  } else if (process.env.CAMERAS) {
    await p.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
    const photo = async (name) => {
      await p.evaluate(() => journey.render())
      if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 94 })
      assert.deepEqual(errors, [])
    }
    for (const id of [0, 1, 2, 3, 4, 'tree']) {
      const stats = await p.evaluate((id) => {
        const { foot, cam, world, busStops } = journey
        const tree = id === 'tree'
        let [x, z, a, b] = world.mainAt(tree ? 148 : busStops[id].X, -8.32)
        if (tree) {
          const near = world.roadsideTrees.reduce((l, r) =>
            Math.hypot(l.x - x, l.z - z) < Math.hypot(r.x - x, r.z - z) ? l : r,
          )
          x = near.x + b * 1.7
          z = near.z - a * 1.7
        }
        const yaw = Math.atan2(-a, -b)
        journey.toFoot(x, z, yaw)
        let blocked = 0,
          shortened = 0
        for (let i = 0; i <= 90; i++) {
          const d = (i - 45) * 0.035
          const heading = (tree ? Math.atan2(-b, a) : yaw) + Math.sin(i * 0.07) * 0.38
          const pitch = 0.17 + 1.1 * Math.sin((i * Math.PI) / 90)
          const u = x + a * d,
            v = z + b * d
          foot.draw(cam, u, v, yaw, heading, pitch, 1, 1.65, 30 + i * 0.02)
          const lens = cam.position
          const range = Math.hypot(lens.x - u, lens.z - v)
          if (range < 3.84) shortened++
          for (let k = 1; k <= 32; k++) {
            const f = k / 32
            if (
              world.furniture.blocked(
                u + (lens.x - u) * f,
                v + (lens.z - v) * f,
                0.11,
                1.185 + (lens.y - 1.185) * f,
                0.11,
              )
            ) {
              blocked++
              break
            }
          }
        }
        foot.draw(cam, x, z, yaw, tree ? yaw - 0.32 : yaw, tree ? 0.25 : 0.51, 1, 0, 33)
        world.show(x, z)
        return { blocked, shortened, x, z }
      }, id)
      console.log(id, stats)
      if (id === 2 || id === 'tree') await photo(id === 2 ? 'atap' : 'pohon')
      assert.equal(stats.blocked, 0)
      assert(stats.shortened > 0)
    }
  } else if (process.env.EXCHANGE) {
    await p.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
    for (const [mode, frames] of [
      [
        'bus',
        [
          ['turun', 3.24, [-3.4, 1.36, 0.39], [-1, 1.41, 1.2]],
          ['naik', 4.76, [-3.7, 1.45, -3.97], [-1, 1.56, -2.91]],
          ['lorong', 6.27, [0.06, 2, 1.32], [0, 1.79, -1.3]],
          ['duduk', 7.99, [-0.12, 1.98, -1.63], [-0.72, 1.68, -0.78]],
        ],
      ],
      [
        'rail',
        [
          ['pintu', 3.46, [3.63, 2.53, -6.87], [1.2, 2.2, -5.98]],
          ['kursi', 8, [-0.12, 2.37, -5.4], [0.63, 2.04, -4.47]],
        ],
      ],
    ]) {
      await p.evaluate((mode) => {
        if (mode === 'bus') {
          journey.bus.start(journey.busStops[2], 'passenger')
          journey.clearBerth()
          journey.rideBus()
        } else {
          journey.bus.returnToStop()
          journey.line.board(3, 'passenger')
          journey.rideTrain(journey.firstDoor)
        }
      }, mode)
      let before = 0
      for (const [name, t, eye, target] of frames) {
        const result = await p.evaluate(
          ({ mode, delta, eye, target }) => {
            journey.step(delta)
            const { bus, train, cam, world, line } = journey
            const parent = mode === 'bus' ? bus.car.g : train.cabins[0]
            const local = (point) => parent.localToWorld(cam.position.clone().fromArray(point))
            cam.position.copy(local(eye))
            cam.lookAt(local(target))
            world.show(cam.position.x, cam.position.z)
            const id = (mode === 'bus' ? bus : line).dwell < 4 ? 0 : 1
            const actor = parent.getObjectByName(mode + '-passenger-' + id)
            return {
              ...journey.render(),
              visible: actor.visible,
              position: actor.position.toArray(),
              time: (mode === 'bus' ? bus : line).dwell,
            }
          },
          { mode, delta: t - before, eye, target },
        )
        console.log(name, result)
        assert(result.visible && Math.abs(result.time - t) < 0.001)
        if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 94 })
        assert.deepEqual(errors, [])
        before = t
      }
    }
  } else if (process.env.STORM) {
    await p.addStyleTag({ content: '#notice{visibility:hidden!important}' })
    await p.evaluate(() => {
      journey.resetAt(145)
      journey.climate.choose(2)
    })
    const frame = async (name, t) => {
      const result = await p.evaluate((t) => {
        const { velocity } = journey.step(t)
        const { pane, spray } = journey.mist
        return {
          ...journey.render(),
          velocity,
          pane: pane.visible,
          spray: spray.visible,
          wet: journey.climate.moisture,
        }
      }, t)
      console.log(name, result)
      if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
      assert.deepEqual(errors, [])
      return result
    }
    assert(!(await frame('diam', 0.05)).spray)
    await p.keyboard.down('w')
    const moving = await frame('percikan', 1.4)
    assert(moving.spray && !moving.pane)
    await p.keyboard.up('w')
    await p.keyboard.press('c')
    assert((await frame('wiper', 0.27)).pane)
    await p.evaluate(() => journey.climate.choose(0))
    const after = await frame('reda', 0.1)
    assert(!after.pane && after.wet > 0.95 && after.wet < 1)
    const dry = await p.evaluate(() => {
      const { climate, state } = journey
      climate.update(state.clock + 18, false)
      const half = climate.moisture
      climate.update(state.clock + 37, false)
      return [half, climate.moisture]
    })
    assert(Math.abs(dry[0] - 0.5) < 0.01 && dry[1] === 0)
  } else if (process.env.CAST) {
    await p.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
    for (const [name, X, from, to] of [
      ['warga', 168, [166, -11, 1.41], [168, -13.7, 1.24]],
      ['mobil', 145, [149.7, -4.85, 1.14], [145, -2, 0.75]],
      ['lampu', 145, [149.7, -4.85, 1.14], [145, -2, 0.75]],
      ['pejalan', 148, null, null],
    ]) {
      if (name === 'pejalan') await p.keyboard.press('x')
      const shot = await p.evaluate(
        ({ name, X, from, to }) => {
          const { world, cam, climate, scene } = journey
          if (name !== 'pejalan') journey.resetAt(X)
          climate.choose(name === 'lampu' ? 2 : 0)
          journey.step(name === 'pejalan' ? 1 : 0.04)
          if (from) {
            const [x, z] = world.mainAt(...from)
            const [a, b] = world.mainAt(...to)
            cam.position.set(x, from[2], z)
            cam.lookAt(a, to[2], b)
            world.show(x, z)
          }
          return {
            ...journey.render(),
            walking: journey.state.walking,
            beam: scene.children.find((o) => o.isSpotLight)?.intensity,
          }
        },
        { name, X, from, to },
      )
      console.log(name, shot)
      assert.equal(shot.walking, name === 'pejalan')
      if (shot.beam !== undefined) assert.equal(shot.beam > 0, name === 'lampu')
      if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
      assert.deepEqual(errors, [])
    }
  } else if (process.env.SETTINGS) {
    for (const [i, key] of ['low', 'medium', 'high', 'ultra'].entries()) {
      await p.waitForFunction(() => typeof window.journey?.render === 'function', undefined, { polling: 200 })
      const gpu = await p.evaluate(() => {
        journey.render()
        return journey.gpu
      })
      console.log(key, gpu)
      assert.equal(gpu[3], i)
      assert.equal(gpu[2], ['basic', 'pcf', 'pcss', 'pcss'][i])
      assert.equal(
        gpu[4],
        i >= 2 &&
          (await p.evaluate(
            () =>
              !!document.querySelector('#game').getContext('webgl2').getExtension('EXT_color_buffer_float'),
          )),
      )
      await p.keyboard.press('Escape')
      await p.locator('#quality').selectOption(['medium', 'high', 'ultra', 'auto'][i])
      if (screenshots) await p.screenshot({ path: screenshots + '/' + key + '.jpg', quality: 93 })
      assert.deepEqual(errors, [])
      if (i < 3) await Promise.all([p.waitForEvent('load'), p.locator('#applyQuality').click()])
    }
  } else if (process.env.TREES) {
    const gpu = await p.evaluate(() => journey.gpu)
    console.log(gpu)
    if (process.env.SHADOWS) assert.equal(gpu[2], process.env.SHADOWS)
    await p.addStyleTag({ content: 'body > :not(#game) {visibility:hidden!important}' })
    for (const [i, sky] of ['cerah', 'pagi', 'hujan'].entries()) {
      if (i && process.env.TREES === 'quick') break
      for (const [place, X, start] of [
        ['ngarsopuro', 148, 133],
        ['sriwedari', -729, -725],
      ]) {
        for (const view of ['mobil', 'tajuk']) {
          const stats = await p.evaluate(
            ({ X, start, i, view }) => {
              const { cam, world, climate } = journey
              climate.choose(i)
              journey.resetAt(X)
              journey.step(0.04)
              if (view === 'tajuk') {
                const [x, z] = world.mainAt(start, -5.6)
                const [u, v] = world.mainAt(start + 14, -10)
                cam.position.set(x, 1.64, z)
                cam.lookAt(u, 5, v)
                world.show(x, z)
              }
              return journey.render()
            },
            { X, start, i, view },
          )
          const name = [place, view, sky].join('-')
          console.log(name, stats)
          if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
          assert.deepEqual(errors, [])
        }
      }
    }
    // Inspect branch silhouettes in motion and the shadow at the southern kerb.
    for (const [name, start, side, height, end, offset, y] of [
      ['bayangan', -716, 1, 5, -706, 8, 0],
      ['dekat', -721, -5.1, 1.65, -711, -10, 7],
      ['geser', -720.8, -5.1, 1.65, -711, -10, 7],
    ]) {
      await p.evaluate(
        ([start, side, height, end, offset, y]) => {
          const { cam, world, climate } = journey
          climate.choose(0)
          journey.step()
          const [x, z] = world.mainAt(start, side)
          const [u, v] = world.mainAt(end, offset)
          cam.position.set(x, height, z)
          cam.lookAt(u, y, v)
          world.show(x, z)
          journey.render()
        },
        [start, side, height, end, offset, y],
      )
      if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
      assert.deepEqual(errors, [])
    }
    // With a fixed camera, verify the wind uniform advances with the clock.
    const wind = await p.evaluate(() => {
      const { world, climate, state } = journey
      const breeze = world.materials.canopy.userData.wind.value
      const before = breeze.x
      climate.update(state.clock + 1.2, false)
      journey.render()
      return [breeze.x - before, breeze.y]
    })
    assert(Math.abs(wind[0] - 1.2) < 1e-5 && wind[1] > 0)
    if (screenshots) {
      const file = screenshots + '/angin.jpg'
      await p.screenshot({ path: file, quality: 95 })
      assert(!readFileSync(file).equals(readFileSync(screenshots + '/geser.jpg')))
    }
    assert.deepEqual(errors, [])
  } else if (process.env.WEATHER) {
    const photo = async (name) => {
      if (!screenshots) return
      await p.waitForFunction(() => Number(document.querySelector('#notice').style.opacity) === 0)
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
    }
    for (const [i, name] of ['cerah', 'pagi', 'hujan', 'kembali'].entries()) {
      if (process.env.RIPPLES && i!==2) continue
      if (i === 1) await p.locator('#weather').tap()
      else await p.keyboard.press(String((i % 3) + 1))
      const frame = await p.evaluate(() => {
        journey.step(0.24)
        const stats = journey.render()
        const rain = journey.scene.children.find((c) => c.isLineSegments && c.material.uniforms?.cabins)
        const map = journey.world.materials.avenueRoad
        return {
          weather: journey.climate.current,
          hdr: journey.climate.probe.type,
          rain: rain?.visible,
          wet: map.envMapIntensity > 1,
          ...stats,
        }
      })
      console.log(name, frame)
      assert.equal(frame.weather, i % 3)
      assert.equal(frame.rain, i === 2)
      assert.equal(frame.wet, i === 2)
      await photo(name)
      if (i === 2) {
        for (const j of [0, 1]) {
          await p.evaluate(() => {
            const { world, cam } = journey
            journey.step(0.12)
            const [x, z] = world.mainAt(162, -3.3)
            const [u, v] = world.mainAt(167, -3.3)
            cam.position.set(x, 0.64, z)
            cam.lookAt(u, -0.33, v)
            journey.render()
          })
          await photo('riak-' + j)
        }
      }
      assert.deepEqual(errors, [])
    }
  } else if (process.env.SURFACES) {
    // Fixed eye-level positions make the same light and geometry reproducible.
    for (const [name, from, to] of [
      ['road', [165, -2.1, 0.92], [210, -2, 2.5]],
      ['shop', [163, -9.5, 1.6], [172, -15, 1.9]],
      ['walk', [174, -10, 1.5], [157, -12, 1.75]],
      ['ruko', [162, -13, 1.56], [151, -24, 2.8]],
      ['glass', [166, -16, 1.67], [181, -24, 2.15]],
    ]) {
      const stats = await p.evaluate(
        ([from, to]) => {
          const { cam, world } = journey
          const [x, z] = world.mainAt(...from)
          const [u, v] = world.mainAt(...to)
          cam.position.set(x, from[2], z)
          cam.lookAt(u, to[2], v)
          journey.render()
          return journey.render()
        },
        [from, to],
      )
      console.log(name, stats)
      if (screenshots) await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 95 })
    }
    assert.deepEqual(errors, [])
  } else if (process.env.DOORS) {
    await doors(p, screenshots)
    assert.deepEqual(errors, [])
  } else if (process.env.SHELTERS) {
    await shelters(p, screenshots)
    assert.deepEqual(errors, [])
  } else if (process.env.RUSH) {
    await rush(p, screenshots)
    assert.deepEqual(errors, [])
  } else if (process.env.METRICS) {
    // Warm the shadow map once, then count the next draw without advancing time.
    const sample = async (name) =>
      console.log(
        name,
        await p.evaluate(() => {
          journey.step(0.1)
          journey.render()
          return journey.render()
        }),
      )
    await sample('Ngarsopuro')
    await p.keyboard.press('m')
    await p.evaluate(() => document.querySelector('.row button:nth-child(8)').click())
    await sample('Crossing')
    assert.deepEqual(errors, [])
  } else {
    // Probe the same movement and collision code used by the avatar, without
    // teleports in the journey below. Local coordinates leave the player intact.
    const access = await p.evaluate(() => {
      const { foot, train, waitingPoint, busStops, coachPitch, doorOffset } = journey
      const { travel, stepDistance } = foot
      const failures = []
      function path(points, label) {
        let [x, z] = points[0]
        for (const [u, v] of points.slice(1)) {
          for (let n = 0; n < 400; n++) {
            const d = Math.hypot(x - u, z - v)
            if (d < 0.02) break
            const yaw = Math.atan2(x - u, z - v)
            ;[x, z] = foot.walk(Math.min(0.03, d / 4.85), x, z, yaw, yaw, 1, 0, true)
          }
          if (Math.hypot(x - u, z - v) > 0.04) {
            failures.push({ label, x, z, u, v })
            break
          }
        }
      }
      for (const [i, platform] of train.platforms.entries()) {
        const doors = [0, 1, 2].flatMap((i) =>
          [-1, 1].map((sign) => (i + 0.5) * coachPitch + sign * doorOffset),
        )
        for (const d of doors) if (!platform.sample(...platform.at(d)).nearDoor) failures.push({ i, d })
        const points = [-3.45, ...doors, 54.45].map((d) => platform.at(d, 2.53))
        path(points, 'stairs ' + i)
        path(points.reverse(), 'reverse ' + i)
      }
      for (const stop of busStops) {
        const [x, z, a, b] = waitingPoint(stop)
        path(
          [
            [x - a, z - b],
            [x, z],
            [x + a, z + b],
          ],
          stop.name,
        )
      }
      Object.assign(foot, { travel, stepDistance })
      return failures
    })
    assert.deepEqual(access, [])
    const count = await p.evaluate(()=>journey.train.platforms.length)
    console.log('5 shelters,',count*2,'stairways,',count*6,'doors OK')
    const step = (t) => p.evaluate((t) => journey.step(t), t)
    const shot = async (name) => {
      console.log(name, await p.evaluate(() => document.querySelector('#interact span').textContent))
      if (!screenshots) return
      await p.evaluate(() => journey.render())
      await p.screenshot({ path: screenshots + '/' + name + '.jpg', quality: 92 })
    }
    const click = (selector) => p.evaluate((s) => document.querySelector(s).click(), selector)
    const bearing = () => p.innerText('#bearing span')
    const transfer = !!process.env.TRANSFER
    const key = (k) => p.keyboard.press(k)
    const walk = (x, s, run = true) =>
      p.evaluate(([x, s, run]) => journey.walk(journey.world.mainAt(x, s), run), [x, s, run])
    if (!process.env.BUS_ONLY) {
      const start = await step(0)
      await key('v')
      if (transfer) {
        await key('y')
        await click('[data-bst="1"]')
        await click('#rideBus')
        await step(13)
        await key('e')
        for (let i = 0; i < 60 && !(await step(0)).walking; i++) await step(3)
        assert((await step(0)).walking)
        assert.equal(await p.evaluate(() => journey.bus.current?.name), 'Ngarsopuro')
        // Build a slow adjacent queue as the passenger leaves the shelter.
        await p.evaluate(() => {
          const lane = journey.traffic.filter((c) => c.half === 2.17 && c.spd > 0)
          lane.forEach((c, i) => Object.assign(c, { X: 193 - i * 5.8, spd: 2.1 }))
        })
        await key('z')
        await step(0.1)
        assert.match(await bearing(), /Halte Ngarsopuro.*Tiba/)
        await key('z')
        await step(0.1)
        assert.match(await bearing(), /Becak Ngarsopuro/)
        await walk(138, -7.1)
        await shot('transfer-halte')
        await walk(147, -7.1)
        assert.equal((await walk(151.5, -7.1)).action, 'cab')
        assert.match(await bearing(), /Tiba/)
        await shot('transfer-cab')
      } else {
        await key('x')
        assert((await step(0.7)).walking)
        await walk(150, -0.33, false)
        await walk(152.4, -0.33)
        await shot('walking')
        assert.equal((await walk(153.2, -5.5)).action, 'cab')
      }
      await key('x')
      assert((await step(4)).cab)
      await shot('taxi')
      for (let i = 0; i < 16 && (await step(0)).cab; i++) await step(5)
      assert((await step(0.8)).walking)
      if (transfer) {
        await p.locator('[data-mode="rail"]').tap()
        await step(0.1)
        assert.match(await bearing(), /Tangga Pasar Pon/)
        await shot('transfer-stairs')
      }
      await walk(266, -8.46)
      await walk(266, 1)
      await walk(277, 1)
      await p.evaluate(() => journey.walk(journey.train.platforms[4].at(-3.6, 2.72)))
      await p.evaluate(() => journey.walk(journey.train.platforms[4].at(-1.9, 2.72), false))
      assert.match(await p.innerText('#footTitle'), /Tangga/)
      await p.evaluate(() => journey.walk(journey.train.platforms[4].at(2.52, 2.72), false))
      assert((await step(0)).deck)
      if (transfer) {
        await p.evaluate(() =>
          journey.walk(journey.train.platforms[4].at(journey.coachPitch / 2 + journey.doorOffset), false),
        )
        assert.match(await bearing(), /Pintu Pasar Pon.*Tiba/)
      }
      if ((await step(0)).action === 'wait') await key('x')
      for (let i = 0; i < 100 && (await step(0)).action !== 'train'; i++) await step(0.5)
      assert.equal((await step(0)).action, 'train')
      await shot('platform')
      await key('x')
      assert.equal((await step(0.2)).role, 'passenger')
      await step(14)
      await key('e')
      for (let i = 0; i < 30 && !(await step(0)).walking; i++) await step(3)
      const arrival = await step(0.1)
      assert(arrival.walking && arrival.deck)
      assert.equal(arrival.station, 'Gladag')
      if (transfer) {
        const back = await p.evaluate(
          () => journey.train.platforms[5].sample(journey.state.x, journey.state.z).back,
        )
        assert(
          Math.abs(back - (await p.evaluate(() => journey.coachPitch / 2 + journey.doorOffset))) < 0.01,
        )
        assert.equal(await p.locator('#bearing').isVisible(), false)
        console.log('Radya Pustaka → Ngarsopuro → Pasar Pon → Gladag OK')
      } else await p.evaluate(() => journey.walk(journey.train.platforms[5].at(4, 2.72), false))
      await shot('arrival')
      await key('r')
      await step(0.1)
      await key('x')
      const back = await step(0.7)
      assert(!back.walking && Math.hypot(back.x - start.x, back.z - start.z) < 0.01)
    }
    await key('y')
    await click('[data-bst="2"]')
    await click('#visitBus')
    await step(0.1)
    assert.equal((await step(0)).action, 'waitBus')
    await key('x')
    assert.equal((await step(1.3)).action, 'rideBus')
    await key('x')
    await step(0.1)
    assert.match(await p.innerText('#duty'), /BST 01.*PENUMPANG/)
    await shot('bus-interior')
    await key('h')
    await step(0.2)
    await shot('bus-driver')
    assert.match(await p.innerText('#duty'), /PENGEMUDI/)
    await p.keyboard.down('w')
    await step(12)
    await p.keyboard.up('w')
    assert((await step(0)).velocity > 0)
    await key('h')
    await key('c')
    await step(3.8)
    await shot('bus-exterior')
    await key('e')
    for (let i = 0; i < 24 && !(await step(0)).walking; i++) await step(4)
    assert((await step(0)).walking)
    assert.equal(await p.evaluate(() => journey.bus.current?.name), 'Pasar Pon')
    console.log('BST OK')
    // No map, garage or mode shortcut after getting off the bus. Follow the
    // kerb to the rank, then head for the eastern stair at Pasar Pon.
    await click('[data-mode="cab"]')
    await walk(284, -7.1)
    assert.match(await bearing(), /Becak Pasar Pon/)
    await walk(279, -7.1)
    assert.equal((await walk(272.5, -7.1)).action, 'cab')
    await shot('bst-rank')
    await key('z')
    await walk(277.7, -7.1)
    assert.match(await bearing(), /Tangga Pasar Pon/)
    await walk(277.7, 1)
    await p.evaluate(() => journey.walk(journey.train.platforms[4].at(-3.6, 2.72)))
    assert((await p.evaluate(() => journey.walk(journey.train.platforms[4].at(2.52, 2.72), false))).deck)
    await shot('bst-platform')
    console.log('BST to rank and platform OK')
    const queue = await p.evaluate(() => journey.cycleInQueue())
    console.log('City Walk', queue)
    assert(queue.initial >= queue.contact && queue.initial < queue.contact + .02)
    assert(queue.stopped < 0.02 && queue.travel > 1 && queue.final >= queue.contact)
    console.log('City Walk bicycle stops and starts again OK')
    assert.deepEqual(errors, [])
    console.log('journey OK')
  }
} finally {
  await browser.close()
}
