import * as T from 'three'

export const qualities = ['low', 'medium', 'high', 'ultra']

export function graphics(software) {
  const params = new URLSearchParams(location.search)
  const requested = params.get('quality')
  const profile = params.get('performance')
  const mobile = profile === 'mobile' ||
    (profile !== 'quality' && matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 900)
  const fallback = software ? 0 : innerWidth < 800 ? 1 : 2
  const level = qualities.includes(requested) ? qualities.indexOf(requested) : fallback
  return {
    level,
    requested,
    mobile,
    pixels: [595000, 1100000, 1800000, 2600000][level],
    shadow: ['basic', 'pcf', 'pcss', 'pcss'][level],
    size: (mobile ? [1024, 1280, 1536, 1536] : [1536, 1536, 2048, 2048])[level],
  }
}

// Use the depth from the main draw, rather than rendering every mesh twice.
// Keep the light path available on WebGL devices without floating point targets.
export function lighting(renderer, scene, cam, { level, mobile }) {
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.93
  const direct = () => renderer.render(scene, cam)
  if (level < 2 || !renderer.extensions.has('EXT_color_buffer_float')) return { draw: direct, effects: false }

  const taps = mobile ? (level === 3 ? 8 : 6) : (level === 3 ? 16 : 10)
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: mobile ? 0 : Math.min(renderer.capabilities.maxSamples, level === 3 ? 4 : 2),
  })
  const size = new T.Vector2()
  const pass = new T.Scene()
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const material = new T.ShaderMaterial({
    defines: mobile ? { EDGE_FILTER: 1 } : {},
    depthTest: false,
    depthWrite: false,
    uniforms: {
      frame: { value: target.texture },
      depthMap: { value: target.depthTexture },
      resolution: { value: size },
      unproject: { value: cam.projectionMatrixInverse },
    },
    vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D frame,depthMap;
      uniform mat4 unproject;
      uniform vec2 resolution;
      vec3 viewAt(vec2 uv){
        vec4 p=unproject*vec4(uv*2.-1.,texture2D(depthMap,uv).r*2.-1.,1.);
        return p.xyz/p.w;
      }
      // Use the nearer neighbour at depth discontinuities to avoid black halos.
      vec3 tangentAt(vec3 p, vec2 delta){
        vec3 a=viewAt(vUv+delta)-p,b=p-viewAt(vUv-delta);
        return abs(a.z)<abs(b.z)?a:b;
      }
      void main(){
        vec3 p=viewAt(vUv);
        vec3 rgb=texture2D(frame,vUv).rgb;
        vec2 pixel=1./resolution;
        float occlusion=0.;
        vec3 glow=vec3(0.);
        #ifdef EDGE_FILTER
          // Smooth high contrast edges during the existing composite pass.
          // No multisample HDR colour or depth resolves on the mobile path.
          vec3 horizontal=texture2D(frame,vUv+vec2(pixel.x,0.)).rgb
                         +texture2D(frame,vUv-vec2(pixel.x,0.)).rgb;
          vec3 vertical=texture2D(frame,vUv+vec2(0.,pixel.y)).rgb
                       +texture2D(frame,vUv-vec2(0.,pixel.y)).rgb;
          vec3 luma=vec3(.2126,.7152,.0722);
          vec2 contrast=abs(vec2(dot(horizontal-2.*rgb,luma),dot(vertical-2.*rgb,luma)));
          vec3 alongEdge=contrast.x<contrast.y ? horizontal : vertical;
          float edge=smoothstep(.04,.3,max(contrast.x,contrast.y)/(1.+dot(rgb,luma)));
          rgb=mix(rgb,.5*alongEdge,.35*edge);
        #endif
        const int N=${taps};
        // Occlusion already fades to zero at 55 m. Avoid four neighbouring
        // depth reads and normal reconstruction for distant surfaces and sky.
        bool nearby=-p.z<55.;
        vec3 normal=vec3(0.);
        float radius=0.;
        if(nearby){
          normal=cross(tangentAt(p,vec2(pixel.x,0.)),tangentAt(p,vec2(0.,pixel.y)));
          normal/=max(length(normal),.00000001);
          radius=clamp(.29*resolution.y/(-p.z*unproject[1][1]),2.,34.);
        }
        for(int i=0;i<N;i++){
          float a=float(i)*2.399963;
          vec2 axis=vec2(cos(a),sin(a))*pixel;
          float t=(float(i)+.5)/float(N);
          if(nearby){
            vec3 delta=viewAt(vUv+axis*(1.+radius*t))-p;
            float d=length(delta);
            occlusion+=max(0.,(dot(normal,delta)-.009)/max(d,.001)-.08)*(1.-smoothstep(.08,.64,d));
          }
          vec3 light=texture2D(frame,vUv+axis*(1.+8.*t)).rgb;
          glow+=min(max(light-1.35,vec3(0.)),vec3(5.));
        }
        rgb*=1.-min(.48,1.64*occlusion/float(N))*(1.-smoothstep(27.,55.,-p.z));
        gl_FragColor=vec4(rgb+glow*.066/float(N),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  pass.add(new T.Mesh(new T.PlaneGeometry(2, 2), material))
  return {
    effects: true,
    taps,
    samples: target.samples,
    draw() {
      renderer.getDrawingBufferSize(size)
      target.setSize(size.x, size.y)
      renderer.setRenderTarget(target)
      renderer.render(scene, cam)
      renderer.setRenderTarget(null)
      // Preserve the world counters and include the composite in METRICS.
      renderer.info.autoReset = false
      renderer.render(pass, ortho)
      renderer.info.autoReset = true
    },
  }
}
