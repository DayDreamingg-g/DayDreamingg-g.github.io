import * as T from './three.js'
import { gateway } from './gate.js'
import { raven } from './raven.js'
import { garden, random } from './roses.js'
import { lake } from './water.js'
const V = T.Vector3,
  smooth = T.MathUtils.smoothstep
export async function createScene(canvas, state) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    powerPreference: 'high-performance',
    antialias: false,
  })
  renderer.info.autoReset = false
  const camera = new T.PerspectiveCamera(50, 1, 0.07, 140),
    scene = new T.Scene()
  camera.rotation.order = 'YXZ'
  const water = await lake(scene, renderer)
  const gate = gateway(scene)
  await new Promise((resolve) => requestAnimationFrame(resolve))
  const drawGarden = garden(scene),
    fly = raven(scene),
    rng = random()
  const path = new T.CatmullRomCurve3(
    [
      [0, 1.6, 6],
      [0.05, 1.51, 4.4],
      [-0.31, 1.19, 1.25],
      [-0.8, 0.92, -2],
      [0.13, 1.05, -5],
      [0.85, 0.88, -8],
      [0.43, 0.76, -11],
      [-0.74, 0.96, -14],
      [-0.54, 1.2, -17],
      [0.38, 1.08, -20],
      [0.86, 0.74, -22.5],
      [0.27, 0.63, -23.6],
      [0, 0.56, -24.3],
    ].map((v) => new V(...v)),
  )
  const fog = new T.PlaneGeometry(32, 2),
    clouds = []
  for (let i = 0; i < 5; i++) {
    const mat = new T.ShaderMaterial({
      uniforms: { t: { value: i }, seed: { value: i * 31 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `varying vec2 st; void main(){ st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 st; uniform float t,seed;
   void main(){
    float f=st.y+.065*sin(st.x*21.+t*.16)+.042*sin(39.*st.x-t*.27+seed);
    float a=exp(-abs(f-.23)*7.)*(.055+.037*sin(21.*st.x+t*.15+seed))*smoothstep(.0,.14,st.y);
    gl_FragColor=vec4(.46,.55,.62,a);
   }`,
    })
    const mesh = new T.Mesh(fog, mat)
    mesh.position.set(0, 0.9, -9 - i * 9)
    clouds.push(mesh)
    scene.add(mesh)
  }
  const dust = new T.BufferGeometry(),
    vertices = []
  for (let i = 0; i < 960; i++) vertices.push(rng() * 18 - 9, 0.2 + rng() * 7, 5 - rng() * 40)
  dust.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  const motes = new T.Points(
    dust,
    new T.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader: `uniform float t; varying float alpha;
  void main(){vec3 p=position;p.x+=.28*sin(t*.34+p.z);p.y+=.24*sin(t*.47+p.x);
  vec4 v=modelViewMatrix*vec4(p,1.);
  alpha=(.28+.25*sin(p.z*73.+t))*(1.-smoothstep(2.,18.,-v.z))*smoothstep(.15,1.,-v.z);
  gl_PointSize=clamp(8./-v.z,1.,4.);gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying float alpha;
  void main(){gl_FragColor=vec4(1.,.93,.88,alpha*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(motes)
  // A luminous counterpart of each HTML panel is seen by the reflection camera.
  const sheet = document.createElement('canvas')
  sheet.width = 768
  sheet.height = 512
  const ctx = sheet.getContext('2d'),
    texture = new T.CanvasTexture(sheet)
  const projection = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  scene.add(projection)
  let oldWidth = 0,
    oldHeight = 0,
    previous = '',
    aspect = 1,
    frame = 0,
    lastRing = -1,
    oldP = 0,
    lastSize = '',
    ratio = 1,
    level = -1
  const screen = new V(),
    foot = new V(),
    target = new V(),
    mouse = new T.Vector2(),
    ray = new T.Raycaster(),
    plane = new T.Plane(new V(0, 1, 0), 0)
  function render(p, time, quality, animate, slow) {
    const W = innerWidth,
      H = innerHeight
    if (level !== quality || oldWidth !== W || oldHeight !== H) {
      oldWidth = W
      oldHeight = H
      level = quality
      ratio = Math.min(
        devicePixelRatio,
        [0.76, 1.15, 1.65][quality],
        Math.sqrt([8e5, 2.05e6, 4e6][quality] / (W * H)),
      )
    }
    if (slow && ratio > 0.58) ratio *= 0.89
    const size = W + ':' + H + ':' + ratio,
      resize = size !== lastSize
    if (resize) {
      lastSize = size
      aspect = W / H
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(ratio)
      renderer.setSize(W, H, false)
    }
    mouse.lerp(animate ? state.pointer : { x: 0, y: 0 }, 0.052)
    path.getPoint(p, camera.position)
    gate.visible = camera.position.z < 0.4 && camera.position.z > -21.5
    camera.position.x += mouse.x * 0.052
    camera.position.y += mouse.y * 0.023
    const end = smooth(p, 0.802, 1)
    camera.rotation.y =
      Math.sin(p * 14) * Math.min(0.036, 0.011 * aspect + 0.007) * smooth(p, 0.04, 0.23) * (1 - end) +
      0.006 * mouse.x
    camera.rotation.x =
      0.067 - 0.03 * smooth(p, 0.06, 0.25) + 0.014 * Math.sin(p * 12) + end * 0.005 + mouse.y * 0.005
    camera.updateMatrixWorld()
    if (state.tap && animate) {
      ray.setFromCamera(state.pointer, camera)
      if (ray.ray.intersectPlane(plane, target)) water.impact(target.x, target.z, 0.53)
      state.tap = false
    }
    if (p > 0.81 && time - lastRing > 1.38) {
      water.impact(0, -29, 1.62)
      lastRing = time
    }
    motes.material.uniforms.t.value = time
    for (const mesh of clouds) {
      mesh.material.uniforms.t.value = time
      mesh.visible = mesh.position.z < camera.position.z - 2
    }
    fly(camera, p, time, aspect)
    drawGarden(camera, aspect, time, p, quality, water.impact)
    const card = state.card
    projection.visible = !!card
    if (card) {
      const side = aspect < 1 ? 0 : card.side
      const offset = (p - card.at) * card.speed
      path.getPoint(card.at, projection.position)
      projection.position.z -= 4.8
      projection.position.x += side * aspect * 1.25
      projection.position.y = 1.06 + 0.04 * Math.sin(time) + Math.min(0.25, offset * 0.35)
      projection.scale.set(Math.min(3.9, 3.85 * aspect), 1.82, 1)
      projection.rotation.y = -side * 0.14
      screen.copy(projection.position).project(camera)
      state.project(Math.max(-1, Math.min(1, screen.x)), screen.y, offset)
      const box = card.el.getBoundingClientRect()
      const bottom = Math.max(0.64, box.bottom / H)
      ray.setFromCamera({ x: ((box.left + box.width * 0.5) / W) * 2 - 1, y: 1 - bottom * 2 }, camera)
      if (ray.ray.intersectPlane(plane, foot)) {
        const scale = (camera.position.distanceTo(foot) * 0.932) / H
        projection.scale.set(box.width * scale, box.height * scale, 1)
        projection.position.copy(foot)
        projection.position.y = 0.04 + projection.scale.y * 0.5
        projection.rotation.y = camera.rotation.y - side * 0.07
      }
      const img = card.el.querySelector('img')
      const key = card.title + (img?.naturalWidth || 0)
      if (key !== previous) {
        previous = key
        ctx.clearRect(0, 0, 768, 512)
        ctx.fillStyle = '#37474e'
        ctx.fillRect(0, 0, 768, 512)
        ctx.strokeStyle = '#b8dbeb'
        ctx.lineWidth = 5
        ctx.strokeRect(3, 3, 762, 506)
        ctx.fillStyle = '#e4ebee'
        ctx.font = '57px Georgia'
        ctx.fillText(card.title, 38, 115, 686)
        if (img?.naturalWidth) ctx.drawImage(img, 38, 152, 690, 262)
        else {
          ctx.font = '22px Arial'
          let line = '',
            y = 182
          for (const word of [...card.el.querySelectorAll('p')]
            .map((e) => e.textContent)
            .join(' ')
            .split(' ')) {
            if (ctx.measureText(line + word).width > 670) {
              ctx.fillText(line, 38, y)
              line = ''
              y += 34
            }
            line += word + ' '
          }
          ctx.fillText(line, 38, y)
        }
        ctx.font = '20px Arial'
        ctx.fillText(
          card.el.querySelector('.textlink')?.textContent ||
            card.el.querySelector('#serviceTech')?.textContent ||
            '',
          38,
          470,
          670,
        )
        texture.needsUpdate = true
      }
    }
    renderer.info.reset()
    water.reflect(
      camera,
      time,
      p,
      quality,
      resize || quality === 2 || frame++ % 2 === 0 || Math.abs(p - oldP) > 0.0005 || !animate,
    )
    projection.visible = false
    renderer.render(scene, camera)
    oldP = p
    return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, ratio }
  }
  return render
}
