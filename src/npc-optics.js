import * as T from 'three'
import { runningLights } from './npc-lamps.mjs'

// Per end: depth from the axle midpoint, lateral spacing from centre,
// height, lens width/height, lateral position of amber indicator (metres).
const housings = {
  car: [
    [2.17, 0.66, 0.65, 0.39, 0.139, 0.83],
    [2.207, 0.66, 0.774, 0.34, 0.108, 0.83],
  ],
  bike: [
    [0.7, 0, 0.95, 0.27, 0.12, 0.17],
    [0.8, 0, 0.72, 0.23, 0.08, 0.145],
  ],
  bst: [
    [4.066, 0.842, 0.941, 0.41, 0.12, 1.04],
    [4.066, 0.842, 0.941, 0.41, 0.12, 1.04],
  ],
  bus: [
    [3.96, 0.861, 0.915, 0.395, 0.16, 1.106],
    [3.95, 0.965, 1.082, 0.135, 0.5, 1.107],
  ],
}
const warm = [1, 0.87, 0.68],
  white = [0.81, 0.91, 1],
  red = [1, 0.009, 0.004],
  amber = [1, 0.21, 0.002]

// One draw for all lenses and halos. Only emit from the visible end of
// each vehicle. Depth testing still masks lamps behind opaque geometry.
function makeBatch(scene, capacity) {
  const geometry = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2, 2))
  const attribute = (name, size) => {
    const data = new T.InstancedBufferAttribute(new Float32Array(capacity * size), size)
    data.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute(name, data)
    return data
  }
  const centres = attribute('centre', 3),
    shapes = attribute('shape', 4),
    colours = attribute('colour', 3)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec3 centre, colour;
      attribute vec4 shape;
      varying vec2 local, lens;
      varying vec3 radiance;
      void main(){
        vec4 eye=viewMatrix*vec4(centre,1.);
        float d=length(eye.xyz);
        float size=shape.z+d*.004;
        local=position.xy;
        lens=(shape.xy*.5+d*.00085)/size;
        radiance=colour*shape.w;
        eye.xyz-=normalize(eye.xyz)*.028;
        eye.xy+=local*size;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 local, lens;
      varying vec3 radiance;
      void main(){
        float r=length(local);
        if(r>1.) discard;
        vec2 q=abs(local)/lens;
        float edge=length(max(q-.65,0.));
        float core=1.-smoothstep(.18,.48,edge);
        // Resolve twin projectors at close range. Blend to a solid lens at distance.
        if(radiance.b>radiance.r*.5){
          float bulb=length(vec2((q.x-.46)*2.85,q.y*1.34));
          float led=smoothstep(.62,.85,q.y);
          float housing=.08+.4*led+.92*(1.-smoothstep(.62,1.,bulb));
          core*=mix(1.,housing,smoothstep(.055,.135,lens.x));
        }
        float bloom=exp(-r*6.)*(1.-r)*(1.-r);
        float streak=exp(-abs(local.y)*55.-abs(local.x)*3.)*(1.-r);
        gl_FragColor=vec4(radiance*(core*3.+bloom*.4+streak*.11),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        // Keep the stop and turn colours distinct on the direct sRGB path.
        if(radiance.g<.04*radiance.r) gl_FragColor.gb*=.22;
        else if(radiance.g<.4*radiance.r) gl_FragColor.gb*=vec2(.72,.25);
      }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Lampu kendaraan NPC'
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  scene.add(mesh)
  let count = 0
  return {
    emit(x, y, z, width, height, size, colour, power) {
      if (power < 0.002 || count >= capacity) return
      centres.setXYZ(count, x, y, z)
      shapes.setXYZW(count, width, height, size, power)
      colours.setXYZ(count, ...colour)
      count++
    },
    flush() {
      geometry.instanceCount = count
      mesh.visible = count > 0
      for (const data of [centres, shapes, colours]) {
        data.clearUpdateRanges()
        data.addUpdateRange(0, count * data.itemSize)
        data.needsUpdate = true
      }
      count = 0
    },
  }
}

// Add the low beams to the wet-road material after the static city pass.
// Intersect the reflected view ray with each pair of lenses in road space.
// Broaden vertically for a long grazing highlight, preserving separate tracks.
const projection = `
  float npcFade=1.-smoothstep(52.,76.,length(cityPos.xz-cameraPosition.xz));
  if(npcCount>0 && npcFade>0.){
    vec3 npcRay=reflect(normalize(cityPos-cameraPosition),
      normalize(mix(vec3(0.,1.,0.),transpose(mat3(viewMatrix))*normal,.22)));
    vec2 sight=npcRay.xz/max(.001,length(npcRay.xz));
    vec2 across=vec2(-sight.y,sight.x);
    float grain=fract(52.982*fract(dot(floor(cityPos.xz*35.),vec2(.06711,.00584))));
    float gloss=1.-smoothstep(.09,.52,roughnessFactor);
    float wet=levels.w*(.12+.88*gloss)*(.5+grain)*smoothstep(.005,.055,npcRay.y);
    vec3 energy=vec3(0.);
    for(int i=0;i<npcCount;i++){
      vec4 pose=npcPose[i], spec=npcSpec[i], lamp=npcLamp[i], dims=npcDims[i];
      vec2 delta=cityPos.xz-pose.xy;
      vec2 right=vec2(-pose.w,pose.z);
      float along=dot(delta,pose.zw);
      bool front=along>0.;
      float dist=abs(along)-(front?spec.x:spec.y);
      float side=dot(delta,right);
      if(dist<0. || dist>26. || abs(side)>7.) continue;
      vec3 tint=front ? (spec.z<0. ? vec3(.77,.88,1.) : vec3(1.,.84,.62)) : vec3(1.,.014,.005);
      vec3 power=tint*(front?lamp.x:lamp.y);
      float span=front?abs(spec.z):dims.z;
      float reach=front ? lamp.w : 2.3;
      float offset=abs(side)-span;
      float width=(front?.78:.63)+dist*(front?.18:.25);
      float cone=exp(-1.5*offset*offset/(width*width));
      float falloff=(1.-smoothstep(reach*.24,reach+.01,dist))/(1.+dist*dist*.017);
      float start=front?.18+.82*smoothstep(0.,2.6,dist):1.;
      energy+=power*cone*falloff*start*(front?.27:.13)*(.21+diffuseColor.rgb*5.);
      vec3 signal=vec3(1.,.24,.004)*abs(lamp.z);
      float signX=sign(lamp.z)*(front?spec.w:dims.w);
      if(lamp.z!=0.) energy+=signal*.085*exp(-dist*dist-2.*pow(abs(side-signX),2.));
      if(wet>.001){
        vec2 toLamp=-delta+pose.zw*(front?spec.x:-spec.y);
        float depth=dot(toLamp,sight);
        if(depth<-.1) continue;
        float crossError=dot(toLamp,across);
        float heightError=depth*npcRay.y-(front?dims.x:dims.y)*length(npcRay.xz);
        float radius=.14+depth*(.018+.026*(1.-gloss));
        float blur=.38+depth*.045;
        float weight=wet*exp(-heightError*heightError/(blur*blur))/(1.+depth*.15);
        float pair=abs(crossError)-abs(dot(across,right))*span;
        energy+=weight*power*exp(-pair*pair/(radius*radius))*1.65;
        if(lamp.z!=0.){
          float turn=crossError+dot(across,right)*signX;
          energy+=weight*signal*exp(-turn*turn/(radius*radius))*2.;
        }
      }
    }
    outgoingLight+=energy*npcFade;
  }
`

function roadProjection(material, limit) {
  const prior = material.onBeforeCompile.bind(material)
  const key = material.customProgramCacheKey()
  const vectors = () => ({ value: Array.from({ length: limit }, () => new T.Vector4()) })
  const pose = vectors(),
    spec = vectors(),
    lamp = vectors(),
    dims = vectors()
  const count = { value: 0 }
  material.customProgramCacheKey = () => key + ':npc:' + limit
  material.onBeforeCompile = (shader, renderer) => {
    prior(shader, renderer)
    Object.assign(shader.uniforms, {
      npcCount: count,
      npcPose: pose,
      npcSpec: spec,
      npcLamp: lamp,
      npcDims: dims,
    })
    shader.fragmentShader =
      `
      uniform int npcCount;
      uniform vec4 npcPose[${limit}], npcSpec[${limit}], npcLamp[${limit}], npcDims[${limit}];
    ` +
      shader.fragmentShader.replace('#include <opaque_fragment>', projection + '\n#include <opaque_fragment>')
  }
  return (near) => {
    near.sort((a, b) => a.distance - b.distance)
    count.value = Math.min(limit, near.length)
    for (let i = 0; i < count.value; i++) {
      const v = near[i]
      const [nose, tail] = housings[v.car.lampKind]
      const fade = 1 - T.MathUtils.smoothstep(v.distance, 38, 58)
      pose.value[i].set(v.car.g.position.x, v.car.g.position.z, v.fx, v.fz)
      spec.value[i].set(nose[0], tail[0], v.cool ? -nose[1] : nose[1], nose[5])
      dims.value[i].set(nose[2] + 0.04, tail[2] + 0.04, tail[1], tail[5])
      lamp.value[i].set(
        v.head * fade,
        v.tail * fade,
        v.car.lamps.flash * fade,
        Math.min(20, v.car.lamps.room + 1),
      )
    }
  }
}

export function npcOptics(scene, world, climate, traffic, cam, quality) {
  const batch = makeBatch(scene, traffic.length * 4)
  const road = roadProjection(world.materials.avenueRoad, quality.mobile || quality.level < 2 ? 6 : 10)
  const near = []
  const records = new WeakMap()
  return () => {
    const rain = climate.current === 2
    near.length = 0
    for (const car of traffic) {
      if (!car.g.visible || !car.lamps) continue
      const { lampKind: kind, lamps, g } = car
      const { x, y, z } = g.position
      const bike = kind === 'bike'
      const head = runningLights(climate.elevation, rain, bike)
      const tail = lamps.brake ? 1 : head * 0.21
      car.brake.emissiveIntensity = lamps.brake ? 1.45 : 0.05 + tail * 1.35
      if (!head && !tail && !lamps.flash) continue
      const distance = cam.position.distanceTo(g.position)
      if (distance > 155) continue
      const fx = -Math.sin(g.rotation.y),
        fz = -Math.cos(g.rotation.y)
      let record = records.get(car)
      if (!record) {
        record = { car, cool: kind === 'bst' || (kind === 'car' && car.spd > 8.5) }
        records.set(car, record)
      }
      if (distance < 58) {
        record.fx = fx
        record.fz = fz
        record.distance = distance
        record.head = head
        record.tail = tail
        near.push(record)
      }
      const view = (cam.position.x - x) * fx + (cam.position.z - z) * fz
      const front = view > 0
      const [depth, span, h, w, height, signal] = housings[kind][front ? 0 : 1]
      const facing = (Math.abs(view) - depth) / Math.max(0.1, distance - depth)
      if (facing <= 0) continue
      const fade =
        T.MathUtils.smoothstep(facing, 0, 0.55) *
        (1 - T.MathUtils.smoothstep(distance, 100, 155)) *
        Math.exp(-((scene.fog.density * distance) ** 2))
      const power = front ? head * 1.6 : tail
      const tint = front ? (record.cool ? white : warm) : red
      const at = front ? depth : -depth
      const u = x + fx * at,
        v = z + fz * at
      const size = (front ? 1.09 : lamps.brake ? 0.81 : 0.59) * (rain ? 1.22 : 1)
      for (let dx = -span; dx <= span; dx += span * 2 || 1) {
        batch.emit(u - fz * dx, y + h, v + fx * dx, w * facing, height, size, tint, power * fade)
      }
      if (!front && kind === 'car' && lamps.brake)
        batch.emit(x - fx * 1.398, y + 1.382, z - fz * 1.398, 0.435 * facing, 0.043, 0.43, red, fade)
      if (lamps.flash) {
        const dx = signal * lamps.flash
        batch.emit(
          u - fz * dx,
          y + h + (kind === 'bst' ? 0.19 : 0),
          v + fx * dx,
          (bike ? 0.065 : kind === 'bst' ? 0.205 : 0.12) * facing,
          bike ? 0.08 : 0.134,
          0.69,
          amber,
          fade * 1.18,
        )
      }
    }
    batch.flush()
    road(near)
  }
}
