import * as T from 'three'
import { modelling, batchTransit } from './vehicles'
import { passenger } from './transit'
import { texture } from './world'

const { box, egg, rod, put, label } = modelling
const dark = 0x1c2734,
  red = 0xb62c22,
  lime = 0xe2ed42,
  silver = 0xe4ebef
const group = (parent) => put(parent, new T.Group(), 0, 0, 0)
const V = T.Vector3

function kit(avatar) {
  const helmet = group(avatar.head),
    coat = group(avatar.torso),
    grip = group(avatar.torso)
  egg(helmet, red, 0, 0.086, 0.01, 0.191, 0.165, 0.201)
  egg(helmet, red, 0, 0.032, 0.015, 0.232, 0.031, 0.268)
  box(helmet, red, 0, 0.23, 0.01, 0.051, 0.054, 0.237, 0.021)
  box(helmet, dark, 0, 0.095, -0.185, 0.112, 0.131, 0.045, 0.018)
  box(helmet, lime, 0, 0.09, -0.211, 0.072, 0.074, 0.008)
  box(helmet, lime, 0, 0.097, 0.198, 0.184, 0.035, 0.012)
  box(helmet, dark, 0, -0.04, 0.132, 0.31, 0.174, 0.118, 0.036)
  box(coat, dark, 0, 0.247, 0.008, 0.44, 0.557, 0.337, 0.075)
  for (const y of [0.11, 0.36]) {
    box(coat, lime, 0, y, 0, 0.455, 0.065, 0.358, 0.026)
    box(coat, silver, 0, y, 0, 0.46, 0.028, 0.362, 0.012)
  }
  for (const s of [-1, 1]) {
    rod(coat, dark, [s * 0.14, 0.02, 0.178], [s * 0.14, 0.418, 0.178], 0.044)
    box(coat, lime, s * 0.146, 0.291, 0.215, 0.049, 0.128, 0.019, 0.008)
    const elbow = [s * 0.268, 0.203, -0.092]
    const hand = [s * 0.049, 0.244, s > 0 ? -0.333 : -0.49]
    rod(grip, dark, [s * 0.2, 0.418, 0], elbow, 0.091)
    egg(grip, dark, ...elbow, 0.093, 0.092, 0.09)
    rod(grip, dark, elbow, hand, 0.076)
    rod(grip, lime, [s * 0.24, 0.312, -0.047], [s * 0.25, 0.27, -0.065], 0.095)
    egg(grip, 0x322d2b, ...hand, 0.073, 0.075, 0.082)
  }
  rod(coat, 0x8996a2, [0, 0.07, 0.231], [0, 0.432, 0.231], 0.097)
  for (const y of [0.123, 0.365]) rod(coat, dark, [0, y, 0.231], [0, y + 0.055, 0.231], 0.102)
  rod(grip, dark, [0, 0.248, -0.265], [0, 0.248, -0.717], 0.045)
  rod(grip, red, [0, 0.248, -0.54], [0, 0.248, -0.64], 0.061)
  rod(grip, silver, [0, 0.248, -0.66], [0, 0.248, -0.72], 0.059)
  for (const g of [helmet, coat, grip]) batchTransit(g)
  const tip = put(grip, new T.Group(), 0, 0.248, -0.72)
  const coupling = put(grip, new T.Group(), 0, 0.248, -0.27)
  return {
    tip,
    coupling,
    show(active, holding) {
      helmet.visible = coat.visible = active
      grip.visible = holding
      if (active) avatar.pack.visible = false
      for (const arm of avatar.arms) arm.visible = !holding
    },
  }
}

// Shape the flame front with upward advected noise in a camera-facing plane.
function blaze(parent) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { time: { value: 0 } },
    vertexShader: `varying vec2 coords;
      void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `varying vec2 coords;
      uniform float time;
      float random2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(random2(i),random2(i+vec2(1,0)),f.x),
          mix(random2(i+vec2(0,1)),random2(i+vec2(1,1)),f.x),f.y);
      }
      void main(){
        float y=coords.y;
        vec2 p=coords*vec2(6.,3.)-vec2(0.,time*2.1);
        float n=noise(p)*.57+noise(p*2.3+time*.44)*.29+noise(p*5.)*.14;
        float x=abs(coords.x-.5+(noise(p*.8)-.5)*y*.46);
        float density=n+.49-y*.99-x*(1.4+y*.95);
        float a=smoothstep(.21,.4,density)*smoothstep(0.,.13,y)*(1.-smoothstep(.83,1.,y))*(1.-smoothstep(.39,.5,x));
        vec3 col=mix(vec3(1.,.16,.018),vec3(1.,.77,.06),smoothstep(.28,.63,density));
        col=mix(col,vec3(1.,.99,.74),smoothstep(.6,.95,density));
        gl_FragColor=vec4(col,a);
      }`,
  })
  const flame = put(parent, new T.Mesh(new T.PlaneGeometry(1, 1), material), 0, 0, 0)
  flame.renderOrder = 3
  const cloud = texture(128, 128, (c) => {
    for (let i = 0; i < 28; i++) {
      const x = 64 + Math.sin(i * 2.4) * 26,
        y = 64 + Math.cos(i * 3.3) * 24
      const g = c.createRadialGradient(x, y, 0, x, y, 35)
      g.addColorStop(0, '#ffffff6a')
      g.addColorStop(1, '#ffffff00')
      c.fillStyle = g
      c.fillRect(0, 0, 128, 128)
    }
  })
  const smoke = Array.from({ length: 13 }, (_, i) => {
    const m = new T.SpriteMaterial({ map: cloud, color: i % 2 ? 0x383840 : 0x615853, depthWrite: false })
    const sprite = put(parent, new T.Sprite(m), 0, 0, 0)
    sprite.renderOrder = 1
    return sprite
  })
  const sparks = particles(parent, 52, 0.073, 0xffaa32)
  return (time, cam, c) => {
    const strength = c.left / c.job.litres
    const size = (1 + c.job.id * 0.22) * Math.sqrt(strength)
    const height = size * (3.45 + 0.22 * Math.sin(time * 9))
    material.uniforms.time.value = time
    flame.scale.set(3.38 * size, height, 1)
    flame.position.y = 0.38 + height * 0.5
    flame.quaternion.copy(cam.quaternion)
    smoke.forEach((s, i) => {
      const t = (i / 13 + time * 0.23) % 1
      s.position.set(t * t * 3 + Math.sin(i * 3.8 + time) * 0.39, 1 + t * 8.7, Math.cos(i * 2.7) * 0.5)
      s.scale.setScalar((1.5 + 4.2 * t) * size)
      s.material.opacity = (1 - t) * 0.85 * strength
      s.material.rotation = time * 0.25 + i
    })
    sparks.update((p, i) => {
      const t = (time * (0.41 + 0.01 * (i % 14)) + i * 0.537) % 1
      p.set(Math.sin(i * 9 + t * 4) * 0.91 + t * t, 0.72 + size * 4.8 * t, Math.cos(i * 3 + t * 2) * 0.74)
    })
  }
}

function particles(parent, count, size, color) {
  const pos = new T.BufferAttribute(new Float32Array(count * 3), 3)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', pos)
  const points = put(
    parent,
    new T.Points(
      geo,
      new T.PointsMaterial({ size, color, transparent: true, opacity: 0.82, depthWrite: false }),
    ),
    0,
    0,
    0,
  )
  points.frustumCulled = false
  points.renderOrder = 4
  const p = new V()
  return {
    update(fn) {
      for (let i = 0; i < count; i++) {
        fn(p, i)
        pos.setXYZ(i, p.x, p.y, p.z)
      }
      pos.needsUpdate = true
    },
  }
}

// A shared cylinder mesh bends along the supply hose or the ballistic stream.
function tube(parent, radius, material) {
  const count = 26
  const mesh = new T.InstancedMesh(new T.CylinderGeometry(radius, radius, 1, 8), material, count)
  parent.add(mesh)
  mesh.frustumCulled = false
  const a = new V(),
    b = new V(),
    up = new V(0, 1, 0),
    dir = new V()
  const unit = new T.Object3D()
  return (sample) => {
    sample(a, 0)
    for (let i = 0; i < count; i++) {
      sample(b, (i + 1) / count)
      dir.subVectors(b, a)
      unit.position.lerpVectors(a, b, 0.5)
      unit.scale.y = dir.length() + radius * 0.4
      unit.quaternion.setFromUnitVectors(up, dir.normalize())
      unit.updateMatrix()
      mesh.setMatrixAt(i, unit.matrix)
      a.copy(b)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}

function hoses(parent, kit) {
  const supply = group(parent),
    water = group(parent)
  const hose = tube(supply, 0.039, new T.MeshStandardMaterial({ color: 0xda451d }))
  const jet = tube(
    water,
    0.04,
    new T.MeshBasicMaterial({ color: 0xa8edff, transparent: true, opacity: 0.86, depthWrite: false }),
  )
  const mist = particles(water, 170, 0.067, 0xebfcff)
  const pump = new V(),
    start = new V(),
    tip = new V(),
    end = new V()
  return (time, truck, c, holding) => {
    supply.visible = holding
    water.visible = holding && c.spraying
    if (!holding) return
    pump.set(-1.14, 0.85, 3.76).applyAxisAngle(new V(0, 1, 0), truck.angle)
    pump.x += truck.x
    pump.z += truck.z
    kit.coupling.getWorldPosition(start)
    hose((p, t) => {
      p.lerpVectors(pump, start, t)
      p.y = 0.095 + 0.76 * (1 - t) ** 9 + (start.y - 0.095) * t ** 7
      p.x -= Math.cos(truck.angle) * Math.sin(Math.PI * t) * 0.87
      p.z += Math.sin(truck.angle) * Math.sin(Math.PI * t) * 0.87
    })
    if (!water.visible) return
    kit.tip.getWorldPosition(tip)
    end.set(c.job.fire[0], 1.14, c.job.fire[1])
    const arc = tip.distanceToSquared(end) * 0.0034
    const sample = (p, t) => {
      p.lerpVectors(tip, end, t)
      p.y += arc * 4 * t * (1 - t)
    }
    jet(sample)
    mist.update((p, i) => {
      const t = i < 110 ? (time * 1.65 + i * 0.31) % 1 : 1
      sample(p, t)
      const delta = i < 110 ? 0.014 + 0.11 * t : 0.62
      p.x += Math.sin(i * 28 + time * 13) * delta
      p.z += Math.cos(i * 17 + time * 16) * delta
      p.y += Math.sin(i * 33 + time * 8) * delta
    })
  }
}

function source(parent, id) {
  const g = group(parent)
  if (id === 1) {
    for (let i = 0; i < 5; i++) {
      box(g, 0x673c23, ((i % 3) - 1) * 0.71, 0.32 + Math.floor(i / 3) * 0.62, 0, 0.695, 0.61, 0.85, 0.018)
      for (const dx of [-0.242, 0.242])
        box(g, 0xba8045, ((i % 3) - 1) * 0.71 + dx, 0.32 + Math.floor(i / 3) * 0.62, 0, 0.065, 0.636, 0.88)
    }
  } else {
    const w = id === 2 ? 2.35 : 1.65
    box(g, id === 2 ? 0x277367 : 0x9a4025, 0, 0.68, 0, w, 0.83, 0.93, 0.035)
    box(g, 0x332c28, 0, 1.12, 0, w + 0.1, 0.08, 1)
    for (const s of [-1, 1]) {
      rod(g, dark, [s * w * 0.44, 0.97, -0.39], [s * w * 0.44, 2.04, -0.39], 0.041)
      if (id === 0) rod(g, dark, [s * 0.58, 0.29, 0.34], [s * 0.58, 0.29, 0.53], 0.27, 20)
    }
    box(g, 0x7f2922, 0, 2.06, 0, w + 0.23, 0.136, 1.29, 0.035)
    for (let i = -2; i <= 2; i++) box(g, 0xe4bb85, i * w * 0.2, 2.06, 0, w * 0.095, 0.144, 1.294)
  }
  batchTransit(g)
  return g
}

export function fireView(scene, fire, foot, soft) {
  let draw
  return (time, cam, x, z) => {
    if (!draw && fire.current) draw = createScene(scene, foot, soft)
    draw?.(time, cam, x, z, fire.current)
  }
}
function createScene(scene, foot, soft) {
  const root = group(scene),
    smoke = group(root)
  const gear = kit(foot.avatar),
    lines = hoses(root, gear)
  const effects = blaze(smoke)
  const props = [0, 1, 2].map((id) => source(root, id))
  const people = [passenger(0x2b87a4, false), passenger(0xec9b37, false)]
  for (const person of people) root.add(person.g)
  const ring = put(
    root,
    new T.Mesh(new T.RingGeometry(1.95, 2.12, 40), new T.MeshBasicMaterial({ color: 0xff6343 })),
    0,
    0.093,
    0,
  )
  ring.rotation.x = -Math.PI / 2
  const signs = ['PARKIR', 'WARGA', 'ISI AIR'].map((text, i) => {
    const sign = label(
      root,
      text,
      0,
      0,
      0,
      2.3,
      0.6,
      ['#c83920', '#ffd348', '#147594'][i],
      i === 1 ? '#182336' : '#ffffff',
    )
    sign.castShadow = false
    return sign
  })
  if (soft) root.traverse((o) => (o.castShadow = false))
  return (time, cam, x, z, c) => {
    const holding = c?.phase === 'fire' && !foot.transition
    gear.show(!!c && foot.active, holding)
    root.visible = !!c
    if (!c) return
    const { job, phase, saved } = c
    const [u, v, a, b] = job.fire
    props.forEach((prop, i) => {
      prop.visible = i === job.id
      if (prop.visible) {
        prop.position.set(u, 0.03, v)
        prop.rotation.y = Math.atan2(-b, a)
      }
    })
    smoke.position.set(u, 0, v)
    smoke.visible = c.left > 0 && Math.hypot(x - u, z - v) < 230
    if (smoke.visible) effects(time, cam, c)
    people.forEach(({ g, wave }, i) => {
      g.visible = i >= saved && i < job.residents && Math.hypot(x - u, z - v) < 108
      if (g.visible) {
        const [px, pz] = job.people[i]
        g.position.set(px, 0.04, pz)
        g.rotation.y = Math.atan2(px - x, pz - z)
        wave.rotation.z = 0.5 * Math.sin(time * 5 + i)
      }
    })
    lines(time, foot.parked, c, holding)
    const at = phase === 'drive' ? job.at : phase === 'rescue' ? job.people[saved] : c.pump
    const mark = phase === 'drive' ? 0 : phase === 'rescue' ? 1 : c.refilling ? 2 : -1
    ring.visible = mark === 0
    ring.position.set(at[0], 0.093, at[1])
    signs.forEach((sign, i) => {
      sign.visible = i === mark
      if (sign.visible) {
        sign.position.set(at[0], (i === 1 ? 2.28 : 3.78) + Math.sin(time * 3) * 0.08, at[1])
        sign.lookAt(cam.position)
      }
    })
  }
}
