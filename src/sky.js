import * as T from 'three'

// Bake the volume only when weather changes. The photo supplies low-frequency
// colour; the radiance of the sun and the cloud layer is generated in linear HDR.
export function skyProbe(renderer, scene, sky, street, compact) {
  const type = renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType
  const target = (size) => new T.WebGLCubeRenderTarget(size, { type, depthBuffer: false })
  const background = target(compact ? 256 : 512)
  const reflection = target(128)
  const dome = new T.Scene()
  const camera = new T.CubeCamera(0.1, 5, background)
  let state = 741
  const data = Uint8Array.from(
    { length: 32 ** 3 },
    () => (state = Math.imul(state, 1664525) + 1013904223) >>> 24,
  )
  const noise = new T.Data3DTexture(data, 32, 32, 32)
  noise.format = T.RedFormat
  noise.minFilter = noise.magFilter = T.LinearFilter
  noise.wrapS = noise.wrapT = noise.wrapR = T.RepeatWrapping
  noise.needsUpdate = true
  const uniforms = {
    panorama: { value: sky },
    street: { value: street },
    field: { value: noise },
    sunDir: { value: new T.Vector3() },
    reflectStreet: { value: false },
    weather: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      precision highp sampler3D;
      varying vec3 ray;
      uniform sampler3D field;
      uniform sampler2D panorama, street;
      uniform int weather;
      uniform bool reflectStreet;
      uniform vec3 sunDir;
      float density(vec3 p){
        float n=texture(field,p).r*.62+texture(field,p*2.4).r*.26+texture(field,p*5.9).r*.12;
        float edge=abs(p.y-.06)/.053;
        return smoothstep(.38,.67,n+.19*float(weather==2)-edge*edge*.25);
      }
      void main(){
        vec3 d=normalize(ray);
        vec2 uv=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);
        vec3 base=texture2D(panorama,vec2(fract(uv.x-.064),uv.y)).rgb;
        float high=smoothstep(0.,.6,d.y);
        bool dawn=weather==1, rain=weather==2;
        vec3 tint=dawn?vec3(1.,.59,.28):vec3(1.,.94,.85);
        vec3 haze=dawn?vec3(1.,.56,.26):vec3(.65,.77,.89);
        if(dawn) base=mix(base*vec3(.85,.68,.8),haze,.78*(1.-high));
        if(rain) base=mix(base*.18,vec3(.32,.43,.56),.75);
        float facing=max(dot(d,sunDir),0.);
        vec3 radiance=base+tint*(.24*pow(facing,12.)+1.2*pow(facing,300.)+32.*smoothstep(.99978,.99998,facing))*float(!rain);
        if(d.y>.02){
          // Integrate a slab of turbulent water vapour. Sample towards the
          // light for self-shadowing and composite from back to front.
          vec3 stepRay=d/max(d.y,.085);
          for(int i=0;i<12;i++){
            float h=.111-float(i)*.0092;
            vec3 p=stepRay*(h+.14);
            p.y=h;
            float rho=density(p);
            float light=exp(-2.6*density(p+sunDir*.018));
            vec3 scatter=rain ? vec3(.12,.16,.21)+vec3(.18)*light :
               tint*(.32+.62*light+2.*pow(facing,24.)*light)+vec3(.09,.12,.17);
            float coverage=1.-exp(-rho*(rain?.48:.235));
            radiance=mix(radiance,scatter,coverage*smoothstep(.02,.17,d.y));
          }
        }
        if(reflectStreet) {
          vec3 city=texture2D(street,uv).rgb;
          radiance=mix(city*(rain?.52:1.),radiance,smoothstep(rain?.025:.09,rain?.23:.38,d.y));
        }
        gl_FragColor=vec4(radiance,1.);
      }`,
  })
  dome.add(new T.Mesh(new T.BoxGeometry(2, 2, 2), material))
  scene.backgroundRotation.y = 0
  scene.background = background.texture
  scene.environment = reflection.texture
  return function bake(index, direction) {
    uniforms.weather.value = index
    uniforms.sunDir.value.copy(direction).normalize()
    for (const target of [background, reflection]) {
      uniforms.reflectStreet.value = target === reflection
      camera.renderTarget = target
      camera.update(renderer, dome)
    }
  }
}
