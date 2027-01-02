import { puddleAt } from './ambience.mjs'
import { forecast } from './forecast.mjs'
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

function rainfall(compact, time, storm, site, market, spbu) {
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
      storm,
      minRange: { value: 1 },
      spbu: {value: new T.Vector4(...spbu.at(1.85,0), spbu.a, spbu.b)},
      market: {value: new T.Vector4(market.x, market.z, market.a, market.b)},
      warung: { value: new T.Vector4(site.x, site.z, site.a, site.b) },
      cabins: { value: Array.from({ length: 4 }, () => new T.Vector4()) },
    },
    vertexShader: `
      attribute float tip;
      uniform float time,minRange,storm;
      uniform vec4 warung,market,spbu;
      uniform vec4 cabins[4];
      varying float alpha;
      void main(){
        vec3 box=vec3(36.,14.,36.);
        float speed=10.+fract(position.x*13.)*4.;
        vec3 velocity=vec3(-1.75,-speed,.55);
        vec3 p=mod(position+velocity*time-cameraPosition+box*.5,box)-box*.5;
        float r=length(p);
        alpha=(.33-tip*.23)*(.46+.54*storm)*smoothstep(minRange,minRange+1.,r)*(1.-smoothstep(10.,18.,r));
        p+=cameraPosition;
        vec2 w=p.xz-warung.xy;
        float depth=dot(w,vec2(warung.w,-warung.z));
        if(abs(dot(w,warung.zw))<5.12 && depth> -1.3 && depth<8.8 && p.y<4.1) alpha=0.;
        w=p.xz-market.xy;
        depth=dot(w,vec2(market.w,-market.z));
        if(abs(dot(w,market.zw))<5.7 && depth> -1.95 && depth<9.5 && p.y<3.85) alpha=0.;
        w=p.xz-spbu.xy;
        if(abs(dot(w,spbu.zw))<7.98 && abs(dot(w,vec2(-spbu.w,spbu.z)))<6.5 && p.y<5.95) alpha=0.;
        // The four oriented roofs follow the bus and the three rail coaches.
        for(int i=0;i<4;i++){
          vec4 roof=cabins[i];
          vec2 local=mat2(roof.zw,-roof.w,roof.z)*(p.xz-roof.xy);
          if(abs(local.x)<1.56 && abs(local.y)<(i==0?4.45:8.55) && p.y<4.4) alpha=0.;
        }
        p+=velocity*tip*mix(.009,.022,storm);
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
          float wet=smoothstep(.415,.615,texture2D(pools,uv).r-.19*(1.-rain));
          roughnessFactor=mix(roughnessFactor,mix(roughnessFactor*.52,.085,wet),rain);
          diffuseColor.rgb*=mix(1.,mix(.72,.44,wet),rain);
          // Both surfaces are horizontal. World-space normals keep the rings
          // round across mirrored sidewalks, road seams and camera rotations.
          vec3 positionWS=cameraPosition-transpose(mat3(viewMatrix))*vViewPosition;
          vec3 surface=mat3(viewMatrix)[1];
          if(storm>0. && wet>0. && length(vViewPosition)<18.) {
            vec2 tile=positionWS.xz/3.;
            float frame=fract(time/${period})*${frameCount}.;
            vec2 a=texture(ripples,vec3(tile,floor(frame))).rg;
            vec2 b=texture(ripples,vec3(tile,mod(floor(frame)+1.,${frameCount}.))).rg;
            vec2 n=(mix(a,b,fract(frame))*255.-128.)/127.;
            n*=storm*wet*.82*(1.-smoothstep(5.,18.,length(vViewPosition)));
            surface=mat3(viewMatrix)*vec3(n.x,sqrt(max(0.,1.-dot(n,n))),n.y);
            // Bright crests scatter a little of the overcast sky into the eye.
            diffuseColor.rgb+=vec3(.36,.45,.55)*length(n);
          }
          normal=normalize(mix(normal,surface,wet*rain));
        }`,
      )
  }
}

export function weather(renderer, scene, sky, street, sun, hemi, materials, compact, cabins, site, market, spbu) {
  const probe = skyProbe(renderer, scene, sky, street, compact)
  // Three uses scene.environmentIntensity for implicit envMaps. Bind the
  // probe explicitly so each surface can have its own reflection intensity.
  for (const key of ['shopGlass', 'avenueRoad', 'walk']) materials[key].envMap = scene.environment
  const rain = { value: 0 },
    storm = { value: 0 },
    haze = { value: 0 },
    time = { value: 0 }
  const samples = new Uint8Array(256 * 256)
  const pools = grain(texture, false, samples)
  pools.colorSpace = T.NoColorSpace
  const ripples = { value: null }
  const front = forecast()
  const drops = rainfall(compact, time, storm, site, market, spbu)
  const cover = { value: 0 }
  const daylight = solarClock()
  const solar = { value: new T.Vector3() }
  scene.add(drops, clouds(pools, time, storm, probe, solar, cover))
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
  const greySun = new T.Color(0xdceaff),
    greySky = new T.Color(0xb9d3f1),
    greyMist = new T.Color(0xa9bed3)
  let current = 0,
    lastMinute = -1,
    lastDate,
    elevation = 0
  function illuminate() {
    const cloud = front.cloud,
      rainRate = front.rain
    const change = cloud !== cover.value || rainRate !== storm.value
    if (change) {
      cover.value = cloud
      storm.value = rainRate
      // Reduce submitted geometry for drizzle. Reuse the same GPU buffer.
      const count = Math.floor(drops.geometry.attributes.position.count * 0.5 * Math.pow(rainRate, 0.76))
      drops.geometry.setDrawRange(0, count * 2)
      drops.visible = count > 0
      if (cloud > 0.8 && !ripples.value) ripples.value = rippleMap()
    }
    if (!change && lastDate === daylight.date && lastMinute === daylight.minute) return
    lastMinute = daylight.minute
    lastDate = daylight.date
    const p = sunAt(lastDate, lastMinute)
    elevation = p.altitude
    solar.value.set(p.x, p.y, p.z)
    const day = smooth(elevation, -6, 13)
    const warmth = (1 - smooth(elevation, 3, 31)) * smooth(elevation, -9, 1) * (1 - 0.92 * cloud)
    const direct = smooth(elevation, -0.83, 7)
    direction.copy(solar.value).multiplyScalar(96)
    sun.position.copy(sun.target.position).add(direction)
    // Software shadows are cached while stationary. Limit invalidations to
    // roughly 0.4 degrees of travel, even with the fastest clock setting.
    if (direct > 0 && lastShadow.distanceToSquared(direction) > 0.48) {
      lastShadow.copy(direction)
      sun.shadow.needsUpdate = true
    }
    sun.color.set(0xffeccf).lerp(greySun, cloud).lerp(warmSun, warmth)
    sun.intensity = direct * (3.05 + 0.48 * warmth - 2.17 * cloud - 0.45 * rainRate)
    hemi.color
      .set(0xd7e9ff)
      .lerp(greySky, cloud)
      .lerp(warmSky, warmth * 0.56)
      .lerp(nightSky, 1 - day)
    hemi.groundColor.set(0xeacbaa).lerp(nightGround, 1 - day)
    hemi.intensity = 0.51 + day * (0.97 + 0.18 * cloud - 0.19 * warmth)
    scene.fog.color
      .set(0xd6e1e7)
      .lerp(greyMist, cloud)
      .lerp(warmMist, warmth)
      .lerp(nightMist, 1 - smooth(elevation, -7, 6))
    scene.fog.density = 0.00495 + 0.002 * warmth + 0.001 * (1 - day) + 0.0018 * cloud + 0.006 * rainRate
    scene.environmentIntensity = 0.22 + day * (0.7 - 0.14 * cloud - 0.17 * warmth)
    materials.shopGlass.envMapIntensity = scene.environmentIntensity * 1.57
    for (const key of ['avenueRoad', 'walk'])
      materials[key].envMapIntensity = scene.environmentIntensity + (0.09 + 0.42 * day) * rainRate
    materials.shade.opacity = 0.43 * direct * (1 - 0.8 * cloud)
    haze.value = 0.0022 * warmth * direct
  }
  function choose(index) {
    if (index === 1) daylight.set(Math.round(daylight.date.dawn + 48))
    current = index
    front.select(index === 2 ? 4 : 0, true)
    rain.value = front.water
    illuminate()
  }
  function transition(to) {
    if (front.select(to)) current = -1
  }
  drops.visible = false
  renderer.domElement.style.filter = 'saturate(1.035)'
  illuminate()
  return {
    front,
    transition,
    get label() {
      return current < 0 ? front.label : names[current]
    },
    get lampDemand() {
      return Math.min(1, 0.35 * cover.value + 0.65 * Math.sqrt(storm.value))
    },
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
    puddle: (road, x, z) => puddleAt(samples, road, x, z, rain.value),
    get moisture() {
      return rain.value
    },
    update(clock, interior) {
      front.advance(clock - time.value)
      rain.value = front.water
      illuminate()
      time.value = clock
      materials.canopy.userData.wind.value.set(clock, 0.078 + 0.032 * cover.value + 0.03 * storm.value)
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
