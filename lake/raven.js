import * as T from './three.js'
// Local axes: -Z is the beak, X is the span. Build all feather vanes,
// body and bill into one mesh, with a shared shoulder and wrist rig.
export function raven(scene) {
  const pts = [],
    idx = [],
    tone = [],
    bones = []
  const { sin, cos, PI } = Math
  function patch(A, B, shade, wing, sample) {
    let start = pts.length / 3
    for (let j = 0; j <= B; j++)
      for (let i = 0; i <= A; i++) {
        let u = i / A,
          v = j / B,
          k = start + j * (A + 1) + i
        pts.push(...sample(u, v))
        tone.push(shade * (0.78 + 0.22 * sin(PI * u)))
        bones.push(wing)
        if (i < A && j < B) idx.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1)
      }
  }
  function body(x, y, z, w, h, len, shade) {
    patch(20, 14, shade, 0, (u, v) => {
      let a = 2 * PI * u,
        b = PI * v,
        r = sin(b)
      return [x + cos(a) * w * r, y + sin(a) * h * r + 0.026 * cos(b), z - len * cos(b)]
    })
  }
  body(0, 0, 0.025, 0.128, 0.128, 0.342, 0.72)
  body(0, 0.042, -0.213, 0.105, 0.11, 0.18, 0.69)
  body(0, 0.087, -0.337, 0.093, 0.092, 0.119, 0.84)
  patch(16, 9, 1.35, 0, (u, v) => [
    cos(2 * PI * u) * 0.056 * (1 - v),
    0.082 + 0.028 * sin(PI * v) - 0.042 * v * v + 0.051 * sin(2 * PI * u) * (1 - v),
    -0.392 - v * 0.19,
  ])
  function feather(x, y, z, dx, dz, width, curve, shade, wing) {
    let length = Math.hypot(dx, dz)
    patch(5, 10, shade, wing, (u, v) => {
      let w = (u * 2 - 1) * width * powSin(v)
      return [
        x + dx * v + (w * dz) / length,
        y + curve * v * v + 0.014 * sin(PI * u) * sin(PI * v),
        z + dz * v - (w * dx) / length,
      ]
    })
  }
  function powSin(v) {
    return Math.pow(Math.max(0, sin(v * PI)), 0.47) * (1.08 - 0.19 * v)
  }
  for (let f = -5; f <= 5; f++) {
    let t = f / 5
    feather(
      0.062 * t,
      0.016 - 0.01 * Math.abs(t),
      0.176,
      t * 0.111,
      0.47 - 0.1 * Math.abs(t),
      0.047,
      -0.042,
      0.72 + f * 0.017,
      0,
    )
  }
  for (const s of [-1, 1]) {
    body(s * 0.078, 0.108, -0.379, 0.013, 0.014, 0.014, 2.1)
    // Curved leading edge, broad arm and a narrower wrist.
    patch(19, 8, 0.69, 1, (u, v) => [
      s * (0.045 + u * 0.703),
      0.021 + 0.062 * sin(u * PI) + 0.045 * sin(v * PI),
      -0.11 - 0.055 * u + 0.075 * sin(PI * u) + (0.325 - 0.09 * u) * v,
    ])
    for (let f = 0; f < 14; f++) {
      let t = f / 13
      feather(
        s * (0.075 + 0.54 * t),
        0.015 + 0.044 * sin(PI * t),
        -0.061,
        s * (0.045 + 0.145 * t),
        0.39 - 0.052 * t,
        0.078,
        -0.038,
        0.67 + 0.18 * sin(8 * f),
        1,
      )
    }
    for (let f = 0; f < 10; f++) {
      let t = f / 9
      feather(
        s * (0.52 - 0.055 * t),
        0.048 - 0.005 * f,
        -0.145 + 0.1 * t,
        s * (0.57 + 0.1 * sin(t * PI) - 0.245 * t),
        0.009 + 0.39 * t,
        0.061 + 0.014 * t,
        -0.08 + 0.055 * t,
        0.72 + 0.11 * cos(f * 3),
        1,
      )
    }
    for (let f = 0; f < 17; f++) {
      let t = f / 16
      feather(
        s * (0.08 + 0.61 * t),
        0.057 + 0.04 * sin(PI * t),
        -0.115 - 0.04 * t,
        s * (0.087 + 0.09 * t),
        0.27 - 0.065 * t,
        0.069,
        -0.048,
        0.91 + 0.12 * cos(f * 7),
        1,
      )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  geo.setIndex(idx)
  geo.setAttribute('shade', new T.Float32BufferAttribute(tone, 1))
  geo.setAttribute('wing', new T.Float32BufferAttribute(bones, 1))
  geo.computeVertexNormals()
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { flap: { value: 0 }, wrist: { value: 0 } },
    vertexShader: `
 attribute float shade,wing;
 uniform float flap,wrist;
 varying float shadeV;varying vec3 N,P;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  vec3 p=position,n=normal;
  if(wing>.5){
   float s=sign(p.x);
   float w=smoothstep(.44,.67,abs(p.x));
   mat2 R=rot(wrist*w*s);
   p.xy=vec2(.54*s,.07)+R*(p.xy-vec2(.54*s,.07));n.xy=R*n.xy;
   R=rot(flap*s);
   p.xy=vec2(.07*s,0.)+R*(p.xy-vec2(.07*s,0.));n.xy=R*n.xy;
  }
  P=(modelMatrix*vec4(p,1.)).xyz;N=mat3(modelMatrix)*n;shadeV=shade;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
    fragmentShader: `
 varying float shadeV;varying vec3 N,P;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P),l=normalize(vec3(-.35,1.,-.55));
  float rim=pow(1.-abs(dot(n,v)),4.);
  float f=abs(dot(n,l));
  gl_FragColor=vec4((vec3(.012,.014,.018)+vec3(.065,.076,.091)*f*f+vec3(.65,.71,.82)*rim*(.38+f))*shadeV,1.);
 }`,
  })
  const bird = new T.Mesh(geo, mat)
  bird.frustumCulled = false
  scene.add(bird)
  const flight = new T.CatmullRomCurve3(
    [
      [-0.3, 0.51, 3.8],
      [0.025, 0.57, 4.5],
      [0.64, 0.45, 6.3],
      [0.45, 0.1, 7.2],
      [-0.45, 0.39, 5.8],
      [-0.65, 0.32, 6.8],
      [0.32, 0.63, 7],
      [0.64, 0.17, 5.3],
      [-0.07, 0.7, 6.1],
      [-0.58, 0.32, 5.4],
      [0.46, 0.37, 6.3],
      [0.69, 0.46, 7.2],
      [-0.53, 0.68, 8],
      [-0.69, 0.53, 9],
      [-0.32, 1.35, 11],
    ].map((a) => new T.Vector3(...a)),
  )
  let at = new T.Vector3(),
    tangent = new T.Vector3()
  return (camera, p, time, aspect) => {
    bird.visible = p < 0.94
    if (!bird.visible) return
    const u = Math.min(1, p / 0.94),
      breath = time * 3.7 + u * 90
    flight.getPoint(u, at)
    flight.getTangent(u, tangent)
    const glide = 0.5 + 0.5 * sin(1.57 * time + u * 51),
      s = aspect < 1 ? 0.173 : 0.423
    bird.position.set(at.x * at.z * 0.466 * aspect, at.y * at.z * 0.466 + 0.036 * sin(breath), -at.z)
    bird.position.applyQuaternion(camera.quaternion).add(camera.position)
    bird.rotation.set(
      -0.055 + tangent.y * 0.19,
      -Math.atan2(tangent.x * 1.48, 0.53),
      -0.62 * tangent.x + 0.13 * sin(time + u * 29),
      'YXZ',
    )
    bird.scale.setScalar(s * (1 + 0.19 * sin(u * 27) + 0.31 * sin(u * PI)))
    mat.uniforms.flap.value = 0.31 + (0.19 + 0.68 * glide) * sin(breath)
    mat.uniforms.wrist.value = -0.14 + (0.12 + 0.27 * glide) * sin(breath - 1.41)
  }
}
