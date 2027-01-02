import { solarClock, sunAt } from './solar.mjs'
import { clouds } from './atmosphere'
import { tileSize, frameCount, period, rippleFrames } from './ripples.mjs'
import * as T from 'three'
import { skyProbe } from './sky'
import { grain } from './surfaces'
import { texture } from './world'

const names = ['Cerah', 'Pagi', 'Hujan']

function rippleMap() {
  const map = new T.DataArrayTexture(rippleFrames(), tileSize, tileSize, frameCount)
  map.format = T.RGFormat
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

function rainfall(compact, time) {
  const positions = [],
    ends = []
  let seed = 184
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223) >>> 0
  for (let i = 0; i < (compact ? 2400 : 4700); i++) {
    const x = (random() % 36000) / 1000,
      y = (random() % 14000) / 1000,
      z = (random() % 36000) / 1000
    positions.push(x, y, z, x, y, z)
    ends.push(0, 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('tip', new T.Float32BufferAttribute(ends, 1))
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time,
      minRange: { value: 1 },
      cabins: { value: Array.from({ length: 4 }, () => new T.Vector4()) },
    },
    vertexShader: `
      attribute float tip;
      uniform float time,minRange;
      uniform vec4 cabins[4];
      varying float alpha;
      void main(){
        vec3 box=vec3(36.,14.,36.);
        float speed=10.+fract(position.x*13.)*4.;
        vec3 velocity=vec3(-1.75,-speed,.55);
        vec3 p=mod(position+velocity*time-cameraPosition+box*.5,box)-box*.5;
        float r=length(p);
        alpha=(.33-tip*.23)*smoothstep(minRange,minRange+1.,r)*(1.-smoothstep(10.,18.,r));
        p+=cameraPosition;
        // The four oriented roofs follow the bus and the three rail coaches.
        for(int i=0;i<4;i++){
          vec4 roof=cabins[i];
          vec2 local=mat2(roof.zw,-roof.w,roof.z)*(p.xz-roof.xy);
          if(abs(local.x)<1.56 && abs(local.y)<(i==0?4.45:8.55) && p.y<4.4) alpha=0.;
        }
        p+=velocity*tip*.022;
        if(p.y<.08) alpha=0.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){ gl_FragColor=vec4(.82,.9,1.,alpha); }`,
  })
  const drops = new T.LineSegments(g, material)
  drops.frustumCulled = false
  drops.renderOrder = 4
  return drops
}

// Integrate sunlit haze up to the visible surface using the existing shadow
// camera. Both ends are in orthographic shadow space, so linear steps suffice.
function lightShafts(material, strength, compact) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.haze = strength
    shader.vertexShader =
      'varying vec3 shadowEye;\n' +
      shader.vertexShader.replace(
        '#include <shadowmap_vertex>',
        `
      #include <shadowmap_vertex>
      #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
        shadowEye = (directionalShadowMatrix[0]*vec4(cameraPosition,1.)).xyz;
      #endif`,
      )
    shader.fragmentShader =
      'uniform float haze; varying vec3 shadowEye;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      #if defined(USE_SHADOWMAP) && defined(USE_FOG) && NUM_DIR_LIGHT_SHADOWS > 0
        if(haze>0. && vFogDepth>0.) {
          const int N=${compact ? 5 : 9};
          float pathLength=min(vFogDepth,46.);
          vec3 rayStep=(vDirectionalShadowCoord[0].xyz-shadowEye)*pathLength/(float(N)*vFogDepth);
          float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          vec3 sampleAt=shadowEye+rayStep*jitter;
          float lit=0.;
          for(int i=0;i<N;i++){
            if(all(lessThan(abs(sampleAt-vec3(.5)),vec3(.5))))
              lit+=texture2DCompare(directionalShadowMap[0],sampleAt.xy,sampleAt.z);
            sampleAt+=rayStep;
          }
          outgoingLight+=vec3(1.,.65,.28)*lit*pathLength*haze/float(N);
        }
      #endif
      #include <opaque_fragment>`,
      )
  }
}

function wetSurface(material, pools, rain, time, ripples, storm) {
  const previous = material.onBeforeCompile
  material.onBeforeCompile = (shader) => {
    previous(shader)
    Object.assign(shader.uniforms, { pools: { value: pools }, rain, time, ripples, storm })
    shader.fragmentShader =
      'uniform float rain,time,storm; uniform sampler2D pools; uniform highp sampler2DArray ripples;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
        #include <normal_fragment_maps>
        if(rain>0.) {
          vec2 uv=vRoughnessMapUv;
          float wet=smoothstep(.415,.615,texture2D(pools,uv).r);
          roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*.52,.085,wet),rain);
          diffuseColor.rgb*=mix(1.,mix(.72,.44,wet),rain);
          // Both surfaces are horizontal. World-space normals keep the rings
          // round across mirrored sidewalks, road seams and camera rotations.
          vec3 positionWS=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition;
          vec2 tile=positionWS.xz/3.;
          float frame=fract(time/${period})*${frameCount}.;
          vec2 a=texture(ripples,vec3(tile,floor(frame))).rg;
          vec2 b=texture(ripples,vec3(tile,mod(floor(frame)+1.,${frameCount}.))).rg;
          vec2 n=(mix(a,b,fract(frame))*255.-128.)/127.;
          n*=storm*wet*.82*(1.-smoothstep(5.,18.,length(vViewPosition)));
          vec3 surface=mat3(viewMatrix)*vec3(n.x,sqrt(max(0.,1.-dot(n,n))),n.y);
          normal=normalize(mix(normal,surface,wet*rain));
          // Bright crests scatter a little of the overcast sky into the eye.
          diffuseColor.rgb+=vec3(.36,.45,.55)*length(n);
        }`,
      )
  }
}

export function weather(renderer, scene, sky, street, sun, hemi, materials, compact, cabins) {
  const { bake, probe } = skyProbe(renderer, scene, sky, street, compact)
  // Three uses scene.environmentIntensity for implicit envMaps. Bind the
  // probe explicitly so each surface can have its own reflection intensity.
  for (const key of ['shopGlass', 'avenueRoad', 'walk']) materials[key].envMap = scene.environment
  const rain = { value: 0 },
    storm = { value: 0 },
    haze = { value: 0 },
    time = { value: 0 }
  const pools = grain(texture)
  pools.colorSpace = T.NoColorSpace
  const ripples = { value: null }
  const drops = rainfall(compact, time)
  const daylight = solarClock()
  const solar = { value: new T.Vector3() }
  scene.add(drops, clouds(pools, time, storm, probe, solar))
  for (const key of ['avenueRoad', 'walk', 'flat', 'plaster', 'shops', 'asphalt'])
    lightShafts(materials[key], haze, compact)
  for (const key of ['avenueRoad', 'walk']) wetSurface(materials[key], pools, rain, time, ripples, storm)
  // Fade in the proxy only beyond the local directional shadow coverage.
  materials.shade.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      #ifdef USE_FOG
        diffuseColor.a *= smoothstep(42., 70., vFogDepth);
      #endif
      #include <opaque_fragment>`,
    )
  }
  for (const key of ['trees', 'canopy']) {
    const material = materials[key]
    const previous = material.onBeforeCompile.bind(material)
    material.customProgramCacheKey = () => key
    material.onBeforeCompile = (shader) => {
      previous(shader)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        #if NUM_DIR_LIGHTS > 0
          vec3 sun=directionalLights[0].direction;
          float through=max(0.,-dot(normal,sun));
          outgoingLight+=diffuseColor.rgb*vec3(.7,1.,.35)*directionalLights[0].color*through*.22;
        #endif
        #include <opaque_fragment>`,
      )
    }
  }
  const direction = new T.Vector3()
  const lastShadow = new T.Vector3()
  const warmSun = new T.Color(0xff9344),
    warmSky = new T.Color(0xffc3ab)
  const warmMist = new T.Color(0xffb277),
    nightMist = new T.Color(0x394e6b)
  const nightSky = new T.Color(0x9bc1ff),
    nightGround = new T.Color(0x8193ad)
  const smooth = T.MathUtils.smoothstep
  let current = -1,
    lastMinute = -1,
    lastDate,
    elevation = 0
  function illuminate(force = false) {
    if (!force && lastDate === daylight.date && lastMinute === daylight.minute) return
    lastMinute = daylight.minute
    lastDate = daylight.date
    const p = sunAt(lastDate, lastMinute)
    elevation = p.altitude
    const wet = current === 2
    solar.value.set(p.x, p.y, p.z)
    const day = smooth(elevation, -6, 13)
    const warmth = (1 - smooth(elevation, 3, 31)) * smooth(elevation, -9, 1) * (wet ? 0.08 : 1)
    const direct = smooth(elevation, -0.83, 7)
    direction.copy(solar.value).multiplyScalar(96)
    sun.position.copy(sun.target.position).add(direction)
    // Software shadows are cached while stationary. Limit invalidations to
    // roughly 0.4 degrees of travel, even with the fastest clock setting.
    if (force || (direct > 0 && lastShadow.distanceToSquared(direction) > 0.48)) {
      lastShadow.copy(direction)
      sun.shadow.needsUpdate = true
    }
    sun.color.set(wet ? 0xdceaff : 0xffeccf).lerp(warmSun, warmth)
    sun.intensity = direct * (wet ? 0.58 : 3.05 + 0.48 * warmth)
    hemi.color
      .set(wet ? 0xb9d3f1 : 0xd7e9ff)
      .lerp(warmSky, warmth * 0.56)
      .lerp(nightSky, 1 - day)
    hemi.groundColor.set(0xeacbaa).lerp(nightGround, 1 - day)
    hemi.intensity = 0.51 + day * (wet ? 1.15 : 0.97 - 0.19 * warmth)
    scene.fog.color
      .set(wet ? 0xa9bed3 : 0xd6e1e7)
      .lerp(warmMist, warmth)
      .lerp(nightMist, 1 - smooth(elevation, -7, 6))
    scene.fog.density = wet ? 0.012 : 0.00495 + 0.002 * warmth + 0.001 * (1 - day)
    scene.environmentIntensity = 0.22 + day * (wet ? 0.66 : 0.7 - 0.17 * warmth)
    materials.shopGlass.envMapIntensity = scene.environmentIntensity * 1.57
    for (const key of ['avenueRoad', 'walk'])
      materials[key].envMapIntensity = wet ? 0.31 + day * 1.14 : scene.environmentIntensity
    materials.shade.opacity = 0.43 * direct * (wet ? 0.35 : 1)
    haze.value = 0.0022 * warmth * direct
  }
  function choose(index) {
    if (index === 1) daylight.set(Math.round(daylight.date.dawn + 48))
    const changed = (current === 2) !== (index === 2) || current === -1
    current = index
    const wet = index === 2
    illuminate(true)
    if (wet && !ripples.value) ripples.value = rippleMap()
    storm.value = Number(wet)
    if (wet) rain.value = 1
    drops.visible = wet
    renderer.domElement.style.filter = wet ? 'saturate(.76) contrast(1.06)' : 'saturate(1.035)'
    if (changed) bake(wet ? 2 : 0, new T.Vector3(-39, 76, 36))
  }
  choose(0)
  return {
    names,
    daylight,
    probe,
    get elevation() {
      return elevation
    },
    choose,
    direction,
    get current() {
      return current
    },
    get moisture() {
      return rain.value
    },
    update(clock, interior) {
      illuminate()
      if (!drops.visible) rain.value = Math.max(0, rain.value - Math.max(0, clock - time.value) / 36)
      time.value = clock
      materials.canopy.userData.wind.value.set(clock, drops.visible ? 0.14 : 0.078)
      if (!drops.visible) return
      for (const [i, cabin] of cabins.entries()) {
        const { position, rotation } = cabin
        drops.material.uniforms.cabins.value[i].set(
          position.x,
          position.z,
          Math.cos(rotation.y),
          Math.sin(rotation.y),
        )
      }
      drops.material.uniforms.minRange.value = interior ? 3.5 : 1.2
    },
  }
}
