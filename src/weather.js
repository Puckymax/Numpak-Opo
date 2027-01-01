import * as T from 'three'
import { skyProbe } from './sky'
import { grain } from './surfaces'
import { texture } from './world'

const names = ['Cerah', 'Pagi', 'Hujan']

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
    uniforms: { time, minRange: { value: 1 } },
    vertexShader: `
      attribute float tip;
      uniform float time,minRange;
      varying float alpha;
      void main(){
        vec3 box=vec3(36.,14.,36.);
        float speed=10.+fract(position.x*13.)*4.;
        vec3 velocity=vec3(-1.75,-speed,.55);
        vec3 p=mod(position+velocity*time-cameraPosition+box*.5,box)-box*.5;
        float r=length(p);
        alpha=(.33-tip*.23)*smoothstep(minRange,minRange+1.,r)*(1.-smoothstep(10.,18.,r));
        p+=cameraPosition+velocity*tip*.022;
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

function wetSurface(material, pools, rain, time) {
  const previous = material.onBeforeCompile
  material.onBeforeCompile = (shader) => {
    previous(shader)
    Object.assign(shader.uniforms, { pools: { value: pools }, rain, time })
    shader.fragmentShader =
      'uniform float rain,time; uniform sampler2D pools;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
        #include <normal_fragment_maps>
        if(rain>0.) {
          vec2 uv=vRoughnessMapUv;
          float wet=smoothstep(.46,.68,texture2D(pools,uv).r);
          roughnessFactor=mix(roughnessFactor*.52,.085,wet);
          diffuseColor.rgb*=mix(.72,.44,wet);
          // Small expanding rings break up the grazing reflection.
          vec2 cell=uv*vec2(84.,42.);
          float age=fract(time*1.9+texture2D(pools,floor(cell)*.038).r*16.);
          vec2 offset=fract(cell)-.5;
          float ring=1.-smoothstep(.01,.075,abs(length(offset)-age*.45));
          normal.xz+=offset*ring*wet*(1.-age)*.45;
          normal=normalize(normal);
        }`,
      )
  }
}

export function weather(renderer, scene, sky, street, sun, hemi, materials, compact) {
  const bake = skyProbe(renderer, scene, sky, street, compact)
  const rain = { value: 0 },
    haze = { value: 0 },
    time = { value: 0 }
  const pools = grain(texture)
  pools.colorSpace = T.NoColorSpace
  const drops = rainfall(compact, time)
  scene.add(drops)
  for (const key of ['avenueRoad', 'walk', 'flat', 'plaster', 'shops', 'asphalt'])
    lightShafts(materials[key], haze, compact)
  for (const key of ['avenueRoad', 'walk']) wetSurface(materials[key], pools, rain, time)
  for (const key of ['trees', 'canopy']) {
    materials[key].onBeforeCompile = (shader) => {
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
  let current = -1
  function choose(index) {
    if (index === current) return
    current = index
    const dawn = index === 1,
      wet = index === 2
    direction.set(...(dawn ? [72, 32, 19] : [-39, 76, 36]))
    sun.position.copy(sun.target.position).add(direction)
    sun.shadow.needsUpdate = true
    sun.color.set(dawn ? 0xffbb77 : wet ? 0xdceaff : 0xffeccf)
    sun.intensity = dawn ? 3.55 : wet ? 0.58 : 3.05
    hemi.color.set(dawn ? 0xffe2cc : wet ? 0xb9d3f1 : 0xd7e9ff)
    hemi.intensity = dawn ? 1.28 : wet ? 1.66 : 1.48
    scene.fog.color.set(dawn ? 0xffcc99 : wet ? 0xa9bed3 : 0xd6e1e7)
    scene.fog.density = dawn ? 0.007 : wet ? 0.012 : 0.00495
    scene.environmentIntensity = wet ? 0.88 : dawn ? 0.78 : 0.92
    rain.value = Number(wet)
    haze.value = dawn ? 0.0022 : 0
    drops.visible = wet
    renderer.domElement.style.filter = dawn
      ? 'contrast(1.06) saturate(1.09) sepia(.09)'
      : wet
        ? 'saturate(.76) contrast(1.06)'
        : 'saturate(1.035)'
    bake(index, direction)
  }
  choose(0)
  return {
    names,
    choose,
    direction,
    get current() {
      return current
    },
    update(clock, interior) {
      time.value = clock
      drops.material.uniforms.minRange.value = interior ? 3.5 : 1.2
    },
  }
}
