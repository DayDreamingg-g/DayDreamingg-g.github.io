import * as T from './three.js'
const noise = `
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}`
export async function lake(scene, renderer) {
  const loader = new T.TextureLoader()
  const [skyMap, arch] = await Promise.all(
    ['rosarium', 'arch'].map((name) => loader.loadAsync('./lake/' + name + '.webp')),
  )
  const rt = new T.WebGLRenderTarget(640, 360, { depthBuffer: true })
  const mirror = new T.PerspectiveCamera()
  const uniforms = {
    time: { value: 0 },
    tex: { value: skyMap },
    arch: { value: arch },
    aspect: { value: 1 },
    mirrorMap: { value: rt.texture },
    res: { value: new T.Vector2() },
    pulse: { value: Array.from({ length: 7 }, () => new T.Vector4(0, 0, -30, 0)) },
    bloom: { value: 0 },
    low: { value: 0 },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(105, 36, 20),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
      fragmentShader:
        noise +
        `
  varying vec3 dir;uniform sampler2D tex,arch; uniform float time,aspect,low;
  void main(){
   vec3 ray=normalize(dir);
   float az=atan(ray.x,-ray.z);
   float h=atan(.4663*aspect);
   float slope=atan(ray.y,-ray.z);
   bool portrait=aspect<1.06;
   float k=portrait?min(2.08,.476/h):min(.80,.467/h);
   float off=az*k;
   // Keep the lunar disc round in the centre and let the arch fill the edges.
   float centre=portrait?1.635:.643;
   off=mix(az*centre,off,smoothstep(.044,.19,abs(az)));
   if(abs(off)>.485)off=sign(off)*(.485+.011*(1.-exp(-90.*(abs(off)-.485))));
   float v=(portrait?.033:.04)+1.832*slope;
   if(v>.95)v=.95+.049*(1.-exp(-20.*(v-.95)));
   vec2 uv=vec2(.498+off,v);
   vec3 c=portrait?texture2D(arch,uv).rgb:texture2D(tex,uv).rgb;
   float x=uv.x-.497;
   float moonRadius=length(vec2(x*(portrait?1.:2.5),uv.y-.658));
   c+=vec3(.085,.092,.10)*exp(-moonRadius*10.);
   float fog=noise(vec2(uv.x*23.+time*.042,uv.y*31.))*.65+
             noise(vec2(uv.x*46.-time*.055,uv.y*58.))*.35;
   float shaft=sin(atan(x,.67-uv.y)*79.+time*.06)+sin(atan(x,.67-uv.y)*35.-time*.1);
   c+=vec3(.11,.14,.155)*fog*exp(-abs(ray.y-.04)*16.);
   c+=vec3(.015,.019,.021)*(1.+.5*shaft)*exp(-abs(x)*16.)*smoothstep(.0,.13,ray.y);
   // Sample moving veils along the eye ray. Thin gaps in the cloud cover
   // project the moonlight into the haze below it.
   if(low<.5 && ray.y<.32 && ray.y>0.){
    float mist=0.;
    for(int i=1;i<=5;i++){
     float depth=2.+float(i)*3.;
     vec3 sampleP=cameraPosition+ray*depth;
     vec2 plane=sampleP.xz*.32+vec2(.032*time,-.009*time);
     float density=noise(plane+sampleP.y*.38);
     float angle=atan(ray.x,.345-ray.y);
     float beam=noise(vec2(angle*12.+time*.045,depth*.039));
     mist+=density*beam*beam*exp(-.08*sampleP.y);
    }
    c+=vec3(.057,.067,.079)*mist*exp(-abs(ray.x)*3.8)*smoothstep(.0,.07,ray.y)*(1.-smoothstep(.24,.32,ray.y));
   }
   c*=1.-.32*smoothstep(.43,.53,abs(x));
   c+=vec3(.13,.15,.17)*exp(-pow(abs(ray.y-.22)*5.6,2.))*(.42+fog*.7);
   c*=vec3(.93,.95,1.);
   gl_FragColor=vec4(c,1.);
  }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -5
  scene.add(sky)
  const geo = new T.PlaneGeometry(135, 138, 160, 200)
  geo.rotateX(-Math.PI / 2)
  const water = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec3 pos;
 uniform float time;
 void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 pos.y+=.009*sin(3.7*pos.z+time*1.1+pos.x)+.004*cos(pos.x*5.+pos.z*7.-time);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
      fragmentShader:
        noise +
        `
 varying vec3 pos;
 uniform float time,bloom,low; uniform vec2 res;
 uniform vec4 pulse[7];uniform sampler2D mirrorMap;
 float swell(vec2 p){
   return noise(p*vec2(1.8,7.)+vec2(.14,.46)*time)*.66+
    noise(p*vec2(5.,15.)-vec2(.37,.87)*time)*.34+
    (low>.5?0.:noise(p*vec2(11.,37.)+vec2(.64,1.1)*time)*.18);
 }
 void main(){
   vec3 V=normalize(cameraPosition-pos);
   vec2 coord=gl_FragCoord.xy/res;
   vec2 p=pos.xz;
   float farFade=smoothstep(.001,.2,V.y);
   float a=swell(p);
   vec2 slope=vec2(swell(p+vec2(.021,0))-a,swell(p+vec2(0,.021))-a);
   vec2 ring=vec2(0.);
   for(int i=0;i<7;i++){
     vec4 drop=pulse[i];
     float age=time-drop.z;
     if(age>3.8)continue;
     vec2 delta=p-drop.xy;
     float dist=length(delta);
     float w=dist-age*(drop.w>1.?1.36:.73);
     ring+=delta/max(dist,.01)*cos(w*31.)*exp(-abs(w)*5.-age*.85)*drop.w;
   }
   slope+=ring*.38;
   float shimmer=sin(87.*p.y+a*19.+time)*.018;
   vec2 offset=vec2(slope.x*1.24+shimmer,slope.y*.46)*(.04+.72*farFade);
   vec2 uv=vec2(coord.x,1.-coord.y)+offset;
   vec3 reflection=texture2D(mirrorMap,clamp(uv,.002,.998)).rgb;
   vec3 N=normalize(vec3(slope.x,1.,slope.y));
   float fresnel=pow(1.-clamp(dot(N,V),0.,1.),3.);
   vec3 deep=mix(vec3(.014,.029,.034),vec3(.072,.106,.119),fresnel);
   vec3 c=mix(deep,reflection,.39+.49*fresnel);
   float moon=exp(-abs(V.x+slope.x*.95+shimmer)*(10.+42.*(1.-farFade)));
   float glint=pow(max(0.,dot(reflect(-V,N),normalize(vec3(0.,.32,-1.)))),60.);
   c+=vec3(.8,.88,.95)*moon*(.22+1.25*glint)*(.21+2.*abs(slope.y));
   c+=vec3(.23,.27,.29)*length(ring);
   c+=vec3(.19,.008,.025)*bloom*exp(-length(p-vec2(0.,-29.))*1.55);
   gl_FragColor=vec4(c,1.);
 }`,
    }),
  )
  water.position.z = -52
  scene.add(water)
  let next = 0
  function impact(x, z, amp = 0.55) {
    uniforms.pulse.value[next++ % 7].set(x, z, uniforms.time.value, amp)
  }
  function reflect(camera, time, p, quality, refresh) {
    uniforms.aspect.value = camera.aspect
    uniforms.time.value = time
    uniforms.bloom.value = T.MathUtils.smoothstep(p, 0.82, 0.93)
    uniforms.low.value = quality === 0 ? 1 : 0
    renderer.getDrawingBufferSize(uniforms.res.value)
    if (!refresh) return
    const ratio = [0.32, 0.48, 0.68][quality],
      size = uniforms.res.value
    rt.setSize(Math.ceil(size.x * ratio), Math.ceil(size.y * ratio))
    mirror.copy(camera)
    mirror.position.y *= -1
    mirror.rotation.x *= -1
    mirror.updateMatrixWorld()
    water.visible = false
    renderer.setRenderTarget(rt)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    water.visible = true
  }
  return { reflect, impact }
}
