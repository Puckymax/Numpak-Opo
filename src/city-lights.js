import * as T from 'three'
import { lightLevels, lightField, fieldSize } from './night.mjs'

// Channel, pool radius (m), relative power and halo size (m).
const types = {
  road: [0, 23, 0.98, 2.8],
  hall: [0, 8, 0.65, 1.2],
  lantern: [1, 12, 0.8, 2.1],
  wash: [1, 9, 0.92, 0],
  bulb: [2, 5.2, 0.58, 0.62],
  shop: [2, 6.6, 0.85, 0.94],
  market: [3, 7, 0.95, 1.12],
}

// One batch of camera-facing halos. Depth testing keeps light behind
// buildings. A small bias moves each centre to the outside of its housing.
function halos(sources, levels, mist) {
  const geometry = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2, 2))
  const centres = [],
    lamps = []
  for (const { x, y, z, kind, channel } of sources) {
    const radius = types[kind][3]
    if (!radius) continue
    centres.push(x, y, z)
    lamps.push(radius, channel)
  }
  geometry.setAttribute('centre', new T.InstancedBufferAttribute(new Float32Array(centres), 3))
  geometry.setAttribute('lamp', new T.InstancedBufferAttribute(new Float32Array(lamps), 2))
  geometry.instanceCount = centres.length / 3
  const material = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { levels, mist },
    vertexShader: `
      attribute vec3 centre;
      attribute vec2 lamp;
      varying vec2 local;
      varying vec3 glow;
      uniform vec4 levels;
      uniform float mist;
      void main(){
        vec4 eye=viewMatrix*vec4(centre,1.);
        float dist=length(eye.xyz);
        local=position.xy;
        float lampLevel=lamp.y<1.5?levels.x:levels.y;
        vec3 tint=lamp.y<.5 ? vec3(1.,.82,.56) : lamp.y>2.5 ? vec3(.75,.9,1.) : vec3(1.,.48,.14);
        glow=lampLevel*tint*exp(-mist*mist*dist*dist);
        eye.xyz-=normalize(eye.xyz)*min(.36,lamp.x*.2);
        eye.xy+=local*(lamp.x+dist*.004);
        gl_Position=projectionMatrix*eye;
        if(dist>305. || lampLevel==0.) gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader: `
      varying vec2 local;
      varying vec3 glow;
      uniform vec4 levels;
      void main(){
        float r=length(local);
        if(r>1.) discard;
        float core=1.-smoothstep(.05,.105,r);
        float halo=exp(-r*5.5)*(1.-r);
        gl_FragColor=vec4(glow*(core*5.+halo*(.55+.38*levels.w)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 3
  return mesh
}

const spill = `
  vec2 offset=cityPos.xz-cityOrigin;
  float fade=1.-smoothstep(84.,124.,max(abs(offset.x),abs(offset.y)));
  if(fade>0. && cityPos.y<13.){
    vec4 energy=texture2D(cityField,offset/${fieldSize}.+.5);
    vec3 street=energy.r*vec3(1.,.78,.51)+energy.g*vec3(1.,.53,.21);
    vec3 shop=energy.b*vec3(1.,.55,.24)+energy.a*vec3(.73,.88,1.);
    vec3 light=street*levels.x*(1.-smoothstep(4.,13.,cityPos.y))
              +shop*levels.y*(1.-smoothstep(1.5,4.5,cityPos.y));
    outgoingLight+=diffuseColor.rgb*light*fade*1.25;
  }
`

// UVs repeat every storey and every two windows. Keep the jambs, central
// mullion and upper sash dark. The facade plane is constant along a wall.
const windows = `
  vec2 bay=vMapUv*vec2(2.,1.);
  vec2 px=fract(bay)*vec2(256.,512.);
  float seed=fract(dot(floor(bay),vec2(.75488,.56984))+planeSeed);
  float lit=smoothstep(.44,.52,seed);
  float mask=step(abs(px.x-128.),frame.x)*step(5.,abs(px.x-128.))
            *step(frame.y,px.y)*step(px.y,frame.z)*step(5.,abs(px.y-frame.z+61.));
  vec3 tint=mix(vec3(1.,.5,.18),vec3(.76,.89,1.),smoothstep(.73,.97,seed));
  float curtain=.54+.46*smoothstep(.14,.63,fract(bay.y));
  outgoingLight+=tint*(.19+diffuseColor.rgb*1.25)*levels.z*lit*mask*curtain;
`

const shops = `
  vec2 tile=vMapUv*4.;
  vec2 p=fract(tile);
  float row=floor(tile.y);
  float top=row>1.5?.87:row>.5?.48:.62;
  float door=row>1.5?.52:row>.5?.31:.39;
  float inside=step(.09,p.x)*step(p.x,.91)*step(.036,p.y)*step(p.y,door);
  float fascia=step(door,p.y)*step(p.y,top);
  vec3 warm=vec3(1.,.76,.48);
  outgoingLight+=diffuseColor.rgb*levels.y*(1.06*fascia+.98*inside*warm+.075);
`

const displays = `
  vec2 tile=vMapUv*3.;
  vec2 p=fract(tile);
  vec3 tint=tile.y>2.?vec3(.86,.96,1.):vec3(1.,.73,.43);
  float falloff=.8+.6*p.y;
  outgoingLight+=levels.y*tint*diffuseColor.rgb*(falloff+1.5*smoothstep(.7,1.,diffuseColor.g));
`

function patch(material, uniforms, code, key, facade) {
  const previous = material.onBeforeCompile.bind(material)
  const base = material.customProgramCacheKey()
  material.customProgramCacheKey = () => base + ':city:' + key
  material.onBeforeCompile = (shader, renderer) => {
    previous(shader, renderer)
    Object.assign(shader.uniforms, uniforms)
    const vary = 'varying vec3 cityPos; varying float planeSeed;\n'
    shader.vertexShader =
      vary +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      cityPos=position;
      planeSeed=dot(position.xz,normal.xz)*.037;
    `,
      )
    shader.fragmentShader =
      vary +
      `
      uniform vec4 levels;
      uniform vec2 cityOrigin;
      uniform sampler2D cityField;
      ${facade ? 'uniform vec3 frame;' : ''}
    ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      if(levels.x+levels.y+levels.z>0.){
        ${code}
      }
      #include <opaque_fragment>
    `,
      )
  }
}

export function cityLights(scene, world, climate) {
  const sources = world.fixtures.map((f) => {
    const [channel, radius, power] = types[f.kind]
    return { ...f, channel, radius, power }
  })
  const field = lightField(sources)
  const map = new T.DataTexture(field.data, fieldSize, fieldSize)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  const levels = { value: new T.Vector4() }
  const origin = { value: new T.Vector2() }
  const mist = { value: 0 }
  const fixtures = halos(sources, levels, mist)
  scene.add(fixtures)
  const uniforms = { levels, cityOrigin: origin, cityField: { value: map } }
  const surfaces = new Set([
    'avenueRoad',
    'asphalt',
    'walk',
    'paint',
    'kerb',
    'flat',
    'plaster',
    'pavers',
    'threshold',
    'kawung',
    'parkBlock',
    'sloWall',
    'sloFloor',
    'courtStone',
    'palaceField',
    'cloth',
    'teak',
  ])
  const signs = new Set([
    'pasarName',
    'pasarDial',
    'sloName',
    'sloGate',
    'sloTicket',
    'sloSign',
    'sloJpo',
    'staPlaque',
    'staClock',
    'staTicket',
    'stationName',
    'stationGuide',
    'stationClock',
    'keraton',
    'pagelaran',
    'gladag',
    'gading',
    'westHall',
  ])
  for (const [key, material] of Object.entries(world.materials)) {
    if (surfaces.has(key)) patch(material, uniforms, spill, 'pool')
    else if (/^b[0-5]$/.test(key)) {
      const frame = Number(key[1]) % 3 === 0 ? [117, 34, 500] : [77, 143, 409]
      patch(material, { ...uniforms, frame: { value: new T.Vector3(...frame) } }, windows, 'windows', true)
    } else if (key === 'shops') patch(material, uniforms, shops, key)
    else if (key === 'etalase') patch(material, uniforms, displays, key)
    else if (key.startsWith('name-'))
      patch(material, uniforms, 'outgoingLight+=diffuseColor.rgb*(levels.x*.19+levels.y*1.22);', 'sign')
    else if (signs.has(key))
      patch(material, uniforms, 'outgoingLight+=diffuseColor.rgb*levels.x*.86;', 'public')
  }
  return (x, z) => {
    const { street, shop, home } = lightLevels(
      climate.elevation,
      climate.daylight.minute,
      climate.current === 2,
    )
    levels.value.set(street, shop, home, climate.moisture)
    mist.value = scene.fog.density
    fixtures.visible = street + shop > 0
    if (fixtures.visible && field.update(x, z)) {
      origin.value.set(field.x, field.z)
      map.needsUpdate = true
    }
  }
}
