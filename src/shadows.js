import * as T from 'three'

// The directional map stores packed, linear orthographic depths. Keep the
// original compare for fog rays, point lights and the built-in quality modes.
export function sunlight(renderer, sun, fallback, mobile) {
  const requested = new URLSearchParams(location.search).get('shadows')
  const mode = ['basic', 'pcf', 'pcss'].includes(requested)
    ? requested
    : fallback
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = mode === 'basic' ? T.BasicShadowMap : T.PCFShadowMap
  if (mode !== 'pcss') return mode

  const { left, right, near, far } = sun.shadow.camera
  // Apply once, before Three compiles the scene. Only replace the directional
  // call site, so existing material hooks (wetness, shafts, transmission) compose.
  const search = mobile ? 5 : 9
  const filter = mobile ? 8 : 16
  const chunks = T.ShaderChunk
  const call = 'getShadow( directionalShadowMap'
  if (!chunks.lights_fragment_begin.includes(call)) return 'pcf'
  chunks.lights_fragment_begin = chunks.lights_fragment_begin.replace(call, 'sunPCSS( directionalShadowMap')
  chunks.shadowmap_pars_fragment += `
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  // Fixed sunflower disk avoids temporal noise as the camera pans.
  vec2 sunTap(int i, float count) {
    float a = float(i)*2.39996323;
    return vec2(cos(a),sin(a))*sqrt(float(i)/count);
  }
  float sunPCSS(sampler2D depths, vec2 size, float intensity, float bias, float radius, vec4 coord) {
    vec3 p = coord.xyz / coord.w;
    // Project the receiving plane to avoid treating the road itself as a
    // blocker, especially at low sun angles.
    vec3 dx=dFdx(p), dy=dFdy(p);
    float det=dx.x*dy.y-dx.y*dy.x;
    vec2 slope=abs(det)>1.e-12 ? vec2(dx.z*dy.y-dx.y*dy.z,dx.x*dy.z-dx.z*dy.x)/det : vec2(0.);
    slope=clamp(slope,vec2(-2.),vec2(2.));
    if(any(greaterThan(abs(p-.5),vec3(.5)))) return 1.;
    p.z+=bias;
    float sum=0., blockers=0.;
    for(int i=0;i<${search};i++){
      vec2 uv=(floor(p.xy*size+sunTap(i,${search}.)*5.)+.5)/size;
      float depth=unpackRGBAToDepth(texture2D(depths,uv));
      float gap=p.z+dot(uv-p.xy,slope)-depth;
      if(gap>0.) { sum+=gap; blockers+=1.; }
    }
    if(blockers==0.) return 1.;
    // Convert mean light-space separation to metres, then back to UV
    // using a finite angular radius for the sun.
    float separation=sum/blockers*${(far - near).toFixed(4)};
    float penumbra=clamp(.023*separation/${(right - left).toFixed(4)},.85/size.x,5./size.x);
    float lit=0.;
    for(int i=0;i<${filter};i++){
      vec2 uv=(floor((p.xy+sunTap(i,${filter}.)*penumbra)*size)+.5)/size;
      lit+=texture2DCompare(depths,uv,p.z+dot(uv-p.xy,slope));
    }
    return mix(1.,lit/${filter}.,intensity);
  }
#endif
`
  return mode
}
