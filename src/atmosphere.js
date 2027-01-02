import * as T from 'three'

// Draw only sky pixels at the far plane after opaque geometry. The weather
// cube holds baked cloud scattering and transmittance, independent of time.
export function clouds(noise, time, storm, probe, solar, cover) {
  const material = new T.ShaderMaterial({
    uniforms: { field: { value: noise }, time, storm, cover, probe:{value:probe}, solar },
    depthWrite: false,
    side: T.BackSide,
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader: `
      uniform sampler2D field;
      uniform samplerCube probe;
      uniform vec3 solar;
      uniform float time,storm,cover;
      varying vec3 ray;
      float star(vec3 d){
        vec2 p=d.xz/(1.+d.y)*380.;
        vec3 h=fract(floor(p).xyx*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        float k=fract((h.x+h.y)*h.z);
        return smoothstep(.992,1.,k)*(1.-smoothstep(0.,.43,length(fract(p)-.5)));
      }
      void main(){
        vec3 d=normalize(ray);
        vec4 sky=textureCube(probe,d);
        float day=smoothstep(-.085,.26,solar.y);
        float twilight=smoothstep(-.18,.01,solar.y)*(1.-smoothstep(.04,.43,solar.y));
        float high=smoothstep(0.,.75,d.y);
        float facing=max(0.,dot(d,solar));
        float halo=pow(facing,8.);
        float warm=twilight*(1.-.88*cover);
        // Keep the hazy horizon, but expose blue sky through thinner patches.
        vec3 air=mix(vec3(.54,.72,.92),vec3(.055,.21,.56),smoothstep(.04,.72,d.y));
        float gap=smoothstep(.17,.94,sky.a)*smoothstep(.015,.32,d.y);
        vec3 clear=mix(sky.rgb,air,gap*(1.-cover)*.92);
        // Moving lower deck, independently advected at two scales.
        vec2 p=.18*d.xz/max(.07,d.y);
        vec2 wind=vec2(.003,.0012)*time;
        float n=texture2D(field,p-wind).r*.72+texture2D(field,p*2.8-wind*2.).r*.28;
        float opacity=smoothstep(.45,.74,n+.28*cover)*smoothstep(.04,.32,d.y);
        clear=mix(clear,vec3(1.,.96,.9),opacity*(.25+.53*cover));
        // As the front approaches, optically thick patches coalesce. The
        // thinner edges transmit more light on the sunward side.
        if(cover>0.){
          float folds=texture2D(field,p*1.63+wind*.32).r;
          float depth=smoothstep(.19,.83,.65*n+.35*folds);
          float blanket=smoothstep(.14,.83,depth+.53*cover);
          vec3 base=mix(vec3(.59,.67,.74),vec3(.14,.18,.24),depth);
          base*=1.-.42*storm;
          base+=vec3(.42,.4,.34)*halo*(1.-depth)*(1.-.82*storm);
          vec3 horizon=mix(vec3(.59,.68,.74),vec3(.37,.46,.56),storm);
          clear=mix(clear,mix(horizon,base,smoothstep(.01,.27,d.y)),cover*(.24+.76*blanket));
        }
        float through=sky.a*(1.-opacity*.75)*(1.-cover*cover);
        vec3 night=mix(vec3(.029,.043,.087),vec3(.003,.008,.025),high);
        night*=.46+clear*.78;
        if(solar.y<-.07 && d.y>.05 && cover<1.)
          night+=vec3(.65,.77,1.)*star(d)*through*smoothstep(.05,.47,d.y)*(1.-smoothstep(-.23,-.07,solar.y));
        vec3 colour=mix(night,clear,day);
        vec3 dusk=mix(vec3(.94,.24,.082),vec3(.07,.12,.33),smoothstep(.0,.42,d.y));
        colour=mix(colour,dusk*(.38+.62*clear)*(.39+.61*facing),warm*.81);
        colour+=warm*(vec3(.34,.083,.032)+vec3(1.28,.31,.03)*halo)*exp(-max(0.,d.y)*6.);
        // Solar angular radius ~0.266 degrees. A softened edge avoids aliasing.
        float separation=length(d-solar);
        float aa=clamp(fwidth(separation),.0003,.003);
        float disc=1.-smoothstep(.00465-aa,.00465+aa,separation);
        float glare=.24*pow(facing,15.)+.85*pow(facing,280.)+1.6*exp(-separation*75.);
        vec3 tint=mix(vec3(1.,.95,.85),vec3(1.,.41,.095),twilight);
        colour+=tint*(glare+disc*27.)*through*(1.-cover)*smoothstep(-.014,.013,solar.y);
        gl_FragColor=vec4(colour,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const layer = new T.Mesh(new T.BoxGeometry(2, 2, 2), material)
  layer.frustumCulled = false
  layer.renderOrder = 999
  return layer
}

export function flutter(material, wind) {
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  for (const m of [material, depth]) {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = wind
      shader.vertexShader =
        'uniform vec2 breeze;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        float phase=position.x*.45+position.z*.28+uv.x*7.-breeze.x*5.;
        float wave=breeze.y*uv.x;
        transformed+=wave*vec3(.32*sin(phase),.62*cos(phase),1.3*sin(phase));
      `,
        )
    }
  }
  return depth
}

// The pane is attached to the car in world space. Use polar coordinates
// relative to the pivot so droplets reappear only after the blade passes.
function windshield(time, rain) {
  const mat = new T.ShaderMaterial({
    uniforms: { time, rain },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 glass;
      void main(){
        glass=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 glass;
      uniform float time,rain;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      void main(){
        vec2 p=(glass-vec2(.5,0.))*vec2(1.76,.88);
        float phase=fract(time*.76);
        float angle=1.57-1.39*cos(phase*6.283185);
        vec2 axis=vec2(cos(angle),sin(angle));
        float r=length(p);
        float crossing=acos(clamp((1.57-atan(p.y,p.x))/1.39,-1.,1.))/6.283185;
        float age=min(fract(phase-crossing),fract(phase+crossing));
        float clearArea=smoothstep(.12,.16,r)*(1.-smoothstep(.73,.75,r));
        float water=mix(1.,smoothstep(.025,.64,age),clearArea);
        vec2 cell=p*vec2(64.,35.);
        float seed=hash(floor(cell));
        float life=fract(time*(.38+.62*seed)+seed*26.);
        vec2 offset=vec2(hash(floor(cell)+8.)-.5,hash(floor(cell)+4.)*.6-.1-.4*life);
        vec2 drop=fract(cell)-.5-offset*.57;
        float radius=.041+.126*seed;
        float d=length(drop)/radius;
        float edge=clamp(fwidth(d),.12,.7);
        float alpha=(1.-smoothstep(1.-edge,1.+edge,d))*smoothstep(0.,.16,life)*(1.-smoothstep(.74,1.,life));
        alpha*=smoothstep(seed*.84,seed*.84+.16,rain)*smoothstep(.01,.08,glass.y)*.54*smoothstep(seed*.73,seed*.73+.27,water);
        vec3 color=mix(vec3(.018,.034,.05),vec3(1.6,1.7,1.8),smoothstep(-.2,.8,-drop.y/radius));
        float along=dot(p,axis);
        float blade=length(p-axis*clamp(along,.0,.74));
        float width=along<.145?.004:.007;
        float mask=1.-smoothstep(width-.001,width+.001,blade);
        gl_FragColor=vec4(mix(color,vec3(.012,.016,.021)+.045*step(width*.58,blade),mask),max(mask,alpha));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const pane = new T.Mesh(new T.PlaneGeometry(1.76, 0.88), mat)
  pane.rotation.x = 1.04
  pane.position.set(0, 1.069, -1.055)
  pane.renderOrder = 5
  return pane
}

export function roadMist(scene, compact) {
  const time = new T.Uniform(0)
  const rain = new T.Uniform(0)
  const pane = windshield(time, rain)
  let last = 0
  const count = compact ? 96 : 224
  const geo = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position', positions)
  const spray = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { strength: new T.Uniform(0) },
      vertexShader: `
      uniform float strength;
      varying float alpha;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        float age=fract(float(gl_VertexID)*.618034);
        gl_PointSize=clamp((7.+39.*age)/max(.1,-eye.z),1.,16.);
        alpha=strength*(.08+.29*age);
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader: `
      varying float alpha;
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.67,.78,.89,alpha*(1.-smoothstep(.06,.5,d)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  spray.frustumCulled = false
  const rig = new T.Group()
  rig.add(pane, spray)
  scene.add(rig)
  return {
    pane,
    spray,
    update(clock, weather, model, vehicle, cockpit, speed) {
      rain.value = weather.front.rain
      time.value += Math.max(0, clock - last) * (.28 + .72 * rain.value)
      last = clock
      pane.visible = cockpit && rain.value > .01
      const power = weather.moisture * T.MathUtils.smoothstep(speed, 1, 12)
      spray.visible = power > 0.01
      if (!pane.visible && !spray.visible) return
      rig.position.copy(model.position)
      rig.rotation.y = model.rotation.y
      if (!spray.visible) return
      spray.material.uniforms.strength.value = power
      const half = vehicle[3],
        width = vehicle[4] > 0.6 ? vehicle[4] * 0.82 : 0
      for (let i = 0; i < count; i++) {
        const flight = (clock * (1.94 + (i % 7) * 0.09) + i * 0.618034) % 1
        const side = i % 2 ? -1 : 1
        const y = flight * (1 - flight) * (0.7 + 1.9 * power) * (0.41 + (0.59 * ((i * 31) % 83)) / 83)
        positions.setXYZ(
          i,
          side * (width + flight * (0.1 + (i % 11) * 0.045)),
          0.035 + y,
          half * 0.67 + 0.22 + flight * (0.54 + 2.6 * power),
        )
      }
      positions.needsUpdate = true
    },
  }
}
