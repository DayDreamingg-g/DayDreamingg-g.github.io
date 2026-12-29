import * as T from './three.js'
const { sin, cos, PI, pow } = Math,
  tau = 2 * PI
export function random(seed = 71) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
// Each petal is a rolled sheet around a phyllotactic spiral. Both poses
// use the same vertices so the curl and shading change continuously.
function sheets(lod, kind) {
  const rand = random(358),
    open = [],
    closed = [],
    uv = [],
    indices = [],
    color = []
  const leaf = kind === 'leaf',
    single = kind !== 'rose',
    count = single ? 1 : 39
  for (let i = 0; i < count; i++) {
    const f = single ? 1 : (i + 0.5) / count,
      a = i * 2.39996 + rand() * 0.2,
      seed = rand() * 6,
      base = open.length / 3,
      nx = [6, 12, 27][lod],
      ny = [5, 9, 18][lod],
      shade = 0.8 + rand() * 0.26
    for (let j = 0; j <= ny; j++)
      for (let k = 0; k <= nx; k++) {
        const u = (k / nx) * 2 - 1,
          v = j / ny
        if (k < nx && j < ny) {
          let h = base + j * (nx + 1) + k
          indices.push(h, h + 1, h + nx + 1, h + nx + 1, h + 1, h + nx + 2)
        }
        uv.push(u, v)
        color.push(shade, f, seed)
        for (const arr of [open, closed]) {
          if (leaf) {
            let w = sin(PI * v) ** 0.78 * (1 + 0.045 * cos(48 * v))
            arr.push(u * 0.29 * w, 0.14 * sin(v * 3.6) + 0.11 * Math.abs(u) * w + 0.09 * u * v, v)
            continue
          }
          const bloom = arr === open ? 1 : 0.11,
            t = f * bloom
          const edge = pow(v, 4),
            scallop = 0.022 * sin(u * 9 + seed) + 0.012 * sin(19 * u + seed) + 0.005 * sin(36 * u - seed)
          const angle =
            a + u * (1.46 - 0.64 * f) * (0.48 + 0.63 * Math.sqrt(v)) + 0.58 * (1 - v) + 0.18 * u * u
          const roll = edge * (0.06 + 0.18 * f) * (0.82 + 0.35 * sin(u * 5 + seed))
          let radius =
            0.012 +
            0.11 * f +
            0.012 * v +
            (0.06 + 0.29 * f) * sin(v * 2.31) +
            t ** 1.9 * (0.44 * v * v + 0.13 * v) +
            roll * (0.16 + t)
          radius += 0.024 * sin(u * 4 + seed) * v * f + 0.46 * scallop * edge - 0.115 * u * u * f * v
          let height = (0.98 + 0.09 * sin(PI * f) - 0.37 * t * t) * v - 0.055 * f + 0.14 * sin(PI * v) * t
          height +=
            edge * (scallop - 0.16 * u * u + 0.068 * u + 0.048 * sin(seed) - roll * 0.62 * t) -
            0.08 * v * u * u
          arr.push(sin(angle) * radius, height, cos(angle) * radius)
        }
      }
  }
  const geo = new T.BufferGeometry(),
    attr = (a, n = 3) => new T.Float32BufferAttribute(a, n)
  geo.setIndex(indices)
  geo.setAttribute('uv', attr(uv, 2))
  geo.setAttribute('data', attr(color))
  geo.setAttribute('position', attr(closed))
  geo.computeVertexNormals()
  geo.setAttribute('bud', geo.attributes.position)
  geo.setAttribute('budN', geo.attributes.normal.clone())
  geo.setAttribute('position', attr(open))
  geo.computeVertexNormals()
  return geo
}
function velvet(leaf = false) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    defines: leaf ? { LEAF: 1 } : {},
    vertexShader: `
 attribute vec3 bud,budN,data;
 varying vec2 st; varying vec3 d,n,p;
 void main(){
 float t=1.;
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 t=instanceColor.r;
 #endif
 st=uv; d=data;
 vec3 pt=mix(bud,position,t);
 n=mat3(m)*mix(budN,normal,t);
 p=(m*vec4(pt,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `
 varying vec2 st; varying vec3 d,n,p;
 void main(){
 if(p.y<0.) discard;
 vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(vec3(.42,.85,-.65));
 float rim=pow(1.-abs(dot(N,V)),3.);
 float light=abs(dot(N,L)),edge=smoothstep(.90,1.,st.y);
 float veins=sin(st.x*115.+4.*sin(st.y*3.+st.x*6.))*.026;
 veins+=.025*(fract(sin(dot(floor(st*235.),vec2(47.37,9.52)))*12553.)-.5);
 float glint=pow(abs(dot(N,normalize(V+L))),13.);
 #ifdef LEAF
 float rib=(1.-smoothstep(.0,.023,abs(st.x)))+.38*pow(abs(sin(31.*st.y-9.*abs(st.x))),28.);
 vec3 c=vec3(.026,.047,.042)*(.44+1.3*light+rib)+vec3(.19,.23,.25)*(glint*.46+rim*.44);
 #else
 float ao=pow(st.y,1.8)*.89+.11;
 float silk=(.16+.66*light*light+veins+.13*glint)*d.x*ao;
 vec3 c=mix(vec3(.083,.001,.012),vec3(.78,.015,.076),silk);
 c*=.32+.68*smoothstep(.03,.93,st.y);
 c+=vec3(.23,.049,.064)*edge*(.3+light)+vec3(.36,.21,.225)*(rim*.86+glint*.56)*ao;
 float silkLight=smoothstep(-.42,.94,dot(N,L)*sign(dot(N,V)));
 c*=.85+.51*silkLight;
 c+=vec3(.21,.095,.104)*pow(st.y,25.)*(.32+silkLight);
 c+=vec3(.22,.24,.27)*rim*max(0.,N.y*sign(dot(N,V)));
 #endif
 gl_FragColor=vec4(c*smoothstep(0.,.11,p.y),1.);
 }`,
  })
}
export function garden(scene) {
  const rng = random(),
    dummy = new T.Object3D(),
    vec = T.Vector3,
    blossoms = []
  const mats = [velvet(), velvet(true)]
  function batch(g, m, num) {
    const mesh = new T.InstancedMesh(g, m, num)
    scene.add(mesh)
    mesh.setColorAt(0, new T.Color(1, 1, 1))
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count = 0
    mesh.frustumCulled = false
    return mesh
  }
  const heads = [0, 1, 2].map((l) => batch(sheets(l, 'rose'), mats[0], 144))
  const stem = batch(
    new T.CylinderGeometry(0.014, 0.024, 1, 7),
    new T.MeshBasicMaterial({ color: 0x182222 }),
    100,
  )
  const blade = batch(sheets(1, 'leaf'), mats[1], 800)
  const drop = batch(
    new T.SphereGeometry(1, 7, 5),
    new T.MeshPhongMaterial({ color: 0x64565a, specular: 0xffffff, shininess: 50 }),
    500,
  )
  const litter = batch(sheets(0, 'single'), mats[0], 96)
  const light = new T.DirectionalLight(0xffffff, 2)
  light.position.set(0, 4, 1)
  scene.add(light)
  function flower(x, y, z, s, tilt, lean, t, bank = false) {
    let item = { x, y, z, s, tilt, lean, t, bank, spin: rng() * tau, leaves: [] }
    for (let i = 0; i < 7; i++)
      item.leaves.push([i * 2.4 + rng(), 0.13 + 0.106 * i, 0.38 + 0.51 * rng(), -0.6 + rng()])
    blossoms.push(item)
  }
  for (const side of [-1, 1]) {
    flower(side * 0.85, side < 0 ? 0.81 : 1.01, 2.62, 0.505, 1.02, side * 0.39, 0.98, true)
    flower(side * 0.6, 0.53, 3.4, 0.29, 1.18, side * 0.25, 0.86, true)
    flower(side * 0.94, side < 0 ? 1.44 : 0.62, 1.45, 0.38, 0.73, side * 0.38, 0.48, true)
    flower(side * 0.54, 0.54, 1.05, 0.38, 0.95, side * 0.42, 0.79, true)
    for (let i = 0; i < 19; i++) {
      const z = rng() * 5 - 1.2,
        x = side * (0.53 + rng() * 0.68)
      flower(
        x,
        0.14 + rng() ** 2 * 0.83,
        z,
        0.14 + rng() * 0.28,
        0.56 + rng(),
        side * rng() * 0.65,
        0.12 + rng() * 0.86,
        true,
      )
    }
    for (let i = 0; i < 22; i++)
      flower(
        side * (2.25 + 2.6 * rng()),
        0.015,
        -1 - i * 1.41,
        0.12 + rng() * 0.24,
        0.44 + rng() * 0.8,
        side * 0.22,
        rng(),
        false,
      )
  }
  // Group the mid-lake flowers on alternating sides of the camera path.
  for (const [x, z, y, scale] of [
    [1.26, -5.3, 0.62, 0.69],
    [-1.95, -7.4, 0.67, 0.68],
    [2.32, -11, 0.57, 0.64],
    [-2.14, -14.7, 0.52, 0.82],
    [1.2, -17.3, 0.61, 0.74],
    [-2.28, -21.3, 0.38, 0.84],
    [2.93, -24.7, 0.48, 0.62],
    [-1.84, -27.5, 0.26, 0.55],
  ]) {
    for (let j = 0; j < 5; j++) {
      flower(
        x + Math.sign(x) * (0.06 + j * 0.34),
        y / (1 + j * 0.77),
        z + 0.65 * sin(j * 2.6),
        scale / (1 + j * 0.48),
        0.93 + rng() * 0.31,
        Math.sign(x) * 0.36,
        0.97 - j * 0.14,
      )
      blossoms.at(-1).island = true
    }
  }
  const drops = []
  for (let i = 0; i < 70; i++)
    drops.push({
      x: (rng() - 0.5) * 10,
      z: 4 - rng() * 34,
      y: rng() * 4,
      spin: rng() * 6,
      s: 0.035 + rng() * 0.08,
    })
  const temp = new vec(),
    fr = new T.Frustum(),
    sphere = new T.Sphere(),
    proj = new T.Matrix4(),
    point = new vec(),
    col = new T.Color()
  const centerZ = -29,
    smoothDistance = (d) => T.MathUtils.smoothstep(d, 7, 12)
  function put(mesh, o, b = 1) {
    o.updateMatrix()
    mesh.setMatrixAt(mesh.count, o.matrix)
    mesh.setColorAt(mesh.count++, col.setRGB(b, b, b))
  }
  function render(cam, aspect, time, progress, quality, impact) {
    const meshes = [...heads, blade, stem, drop, litter]
    meshes.forEach((m) => (m.count = 0))
    fr.setFromProjectionMatrix(proj.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
    const portrait = aspect < 0.9,
      shrink = Math.min(1, aspect / 0.99)
    const bloom = T.MathUtils.smoothstep(progress, 0.805, 0.995)
    function plant(item, final = false) {
      const { x, y, z, s, tilt, lean, t, bank, spin } = item
      let X = bank ? x * (6 - z) * 0.466 * aspect : x,
        Y = y,
        S = s * (bank ? shrink : 1)
      if (bank && portrait) Y -= 0.18
      if (item.island && portrait) {
        X = x * 0.72
        S *= 0.54
      }
      sphere.center.set(X, Y, z)
      sphere.radius = S * 1.55 + 0.25
      if (!fr.intersectsSphere(sphere) && !final) return
      const dist = cam.position.distanceTo(sphere.center)
      if (!final && dist > 12) return
      if (!final && z > cam.position.z - 0.25) return
      if (item.island) S *= 0.8
      if (!bank && !final) S *= T.MathUtils.smoothstep(cam.position.z - z, 0.25, 1.59)
      if (!bank && !final && dist > 7) S *= 1 - smoothDistance(dist)
      if (item.island && progress < 0.15) S *= T.MathUtils.smoothstep(progress, 0.015, 0.13)
      if (S < 0.005) return
      let wind = 0.033 * sin(time * 0.86 + spin + z) + 0.018 * sin(time * 1.49 + x)
      dummy.position.set(X + wind * S, Y, z)
      dummy.rotation.set(tilt + wind, spin + wind, lean + wind, 'ZXY')
      dummy.scale.setScalar(S)
      let level = final ? 2 : S / dist > 0.129 ? Math.min(quality + 1, 2) : S / dist > 0.072 ? 1 : 0
      if (quality === 0 && !final) level = Math.min(1, level)
      put(heads[level], dummy, t)
      if (level > 0 && quality > 0) {
        const g = heads[level].geometry,
          step = level === 2 ? 28 : 13
        for (let j = 0; j < (final ? 20 : 6); j++) {
          let id =
            (38 - j) * (step * (level === 2 ? 19 : 10)) +
            step * (level === 2 ? 16 : 8) +
            Math.floor(step * (0.51 + 0.28 * sin(j * 39)))
          point
            .fromBufferAttribute(g.attributes.bud, id)
            .lerp(temp.fromBufferAttribute(g.attributes.position, id), t)
            .applyMatrix4(dummy.matrix)
          const radius = S * (0.003 + 0.004 * (1 + sin(j * 19)))
          drop.setMatrixAt(drop.count++, proj.makeScale(radius, radius, radius).setPosition(point))
        }
      }
      if (Y <= 0.02 || S < 0.055) return
      dummy.position.set(X, Y * 0.5, z)
      dummy.rotation.set(0, 0, (-wind * S) / Y)
      dummy.scale.set(S * 1.55, Y, S * 1.55)
      put(stem, dummy)
      for (const [a, h, w, r] of item.leaves) {
        dummy.position.set(X + wind * S * h, Y * h, z)
        dummy.rotation.set(r + wind, a, wind + 0.21, 'YXZ')
        dummy.scale.setScalar(w * S * 1.5)
        put(blade, dummy)
      }
    }
    blossoms.forEach((item) => plant(item))
    if (progress > 0.79)
      plant(
        {
          x: 0,
          y: -2.2 + 2.27 * T.MathUtils.smoothstep(progress, 0.8, 0.915),
          z: centerZ,
          s: Math.min(1.19, aspect * 1.3),
          tilt: 1.01,
          lean: -0.035,
          t: bloom,
          spin: 0.5 + time * 0.035,
          leaves: [],
        },
        true,
      )
    for (const [i, o] of drops.entries()) {
      let h = (o.y + 4 - ((time * 0.29) % 4)) % 4,
        air = i % 3 === 0
      let x = o.x + 0.34 * sin(time * 0.75 + o.spin),
        z = o.z + 0.19 * sin(time * 0.71 + i)
      if (air && o.prev > h && h < 0.065 && o.prev >= 0.065 && Math.abs(x) < 2.7) impact(x, z)
      o.prev = h
      dummy.position.set(x, air ? h : 0.033, z)
      dummy.rotation.set(air ? time + o.spin : 1.6, o.spin + 0.15 * time, air ? time * 1.6 + i : 0)
      dummy.scale.setScalar(o.s * (air ? Math.min(1, (4 - h) * 3) : 1))
      put(litter, dummy, 0.9)
    }
    for (const m of meshes) {
      m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
  }
  return render
}
