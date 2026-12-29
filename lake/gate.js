import * as T from './three.js'

// The small torii on the original banner, built as a single indexed mesh.
// Curved roof members and tapered posts share the same wet lacquer shader.
export function gateway(scene) {
  const vertices = [],
    colors = [],
    indices = []
  const wood = [0.31, 0.052, 0.047],
    black = [0.032, 0.04, 0.049],
    stone = [0.113, 0.119, 0.121],
    gold = [0.34, 0.25, 0.16]
  function face(a, b, c, d, color) {
    const i = vertices.length / 3
    vertices.push(...a, ...b, ...c, ...d)
    colors.push(...color, ...color, ...color, ...color)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function post(X, y1, y2, r1, r2, c, lean) {
    function p(i, y, r) {
      let a = (i * Math.PI) / 14
      return [X + Math.cos(a) * r - lean * y, y, Math.sin(a) * r]
    }
    for (let i = 0; i < 28; i++) {
      const a = p(i, y1, r1),
        b = p(i + 1, y1, r1),
        d = p(i, y2, r2),
        e = p(i + 1, y2, r2)
      face(a, d, e, b, c)
      face(d, [X - lean * y2, y2, 0], [X - lean * y2, y2, 0], e, c)
    }
  }
  function beam(half, y, thickness, width, curve, c, z = 0, x = 0) {
    const steps = curve ? 52 : 1
    function section(t) {
      const yy = y + curve * Math.pow(Math.abs(t), 3.8)
      return [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1],
      ].map(([h, w]) => [x + t * half, yy + h * thickness * 0.5, z + w * width * 0.5])
    }
    for (let i = 0; i < steps; i++) {
      const a = section((i * 2) / steps - 1),
        b = section(((i + 1) * 2) / steps - 1)
      for (let k = 0; k < 4; k++) face(a[k], b[k], b[(k + 1) % 4], a[(k + 1) % 4], c)
      if (!i) face(...a, c)
      if (i === steps - 1) face(...b.reverse(), c)
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 1.49
    function column(y, y2, a, b, c) {
      post(x, y, y2, a, b, c, sign * 0.049)
    }
    column(-0.12, 0.13, 0.236, 0.211, stone)
    column(0.13, 0.19, 0.217, 0.19, black)
    column(0.19, 0.49, 0.169, 0.161, black)
    column(0.477, 0.504, 0.162, 0.162, gold)
    column(0.49, 3.03, 0.152, 0.127, wood)
    column(2.928, 2.966, 0.15, 0.15, black)
    column(2.97, 3.031, 0.158, 0.182, wood)
    column(3.03, 3.068, 0.19, 0.19, black)
    beam(0.17, 2.47, 0.05, 0.23, 0, black, 0, sign * 1.561)
    beam(0.114, 3.07, 0.056, 0.27, 0, black, 0, sign * 1.34)
  }
  beam(1.856, 2.355, 0.158, 0.137, 0, wood)
  beam(0.077, 2.731, 0.596, 0.121, 0, wood)
  beam(0.106, 2.728, 0.481, 0.157, 0, black)
  beam(2.024, 3.035, 0.117, 0.234, 0.124, wood)
  beam(2.15, 3.135, 0.095, 0.295, 0.19, black)
  beam(2.182, 3.199, 0.031, 0.352, 0.218, stone)
  beam(2.216, 3.233, 0.05, 0.378, 0.24, black)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('tint', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const gate = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      vertexShader: `attribute vec3 tint; varying vec3 pos,n,c;
   void main(){
   c=tint;pos=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;
   gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }`,
      fragmentShader: `varying vec3 pos,n,c;
   void main(){
    if(pos.y<0.)discard;
    vec3 N=normalize(n),V=normalize(cameraPosition-pos),L=normalize(vec3(-.22,1.,-.53));
    float spec=pow(abs(dot(normalize(V+L),N)),28.);
    float edge=pow(1.-abs(dot(N,V)),5.);
    float grain=sin(252.*(pos.x+pos.z)+.82*sin(pos.y*8.+pos.z*3.));
    vec3 lit=c*(.42+.33*abs(dot(N,L))+.045*grain)+vec3(.18,.21,.27)*(edge*.75+spec);
    float fog=smoothstep(3.,22.,distance(cameraPosition,pos))*.73;
    vec3 mist=vec3(.17,.19,.22)*(.68+.32*exp(-pos.y*2.));
    gl_FragColor=vec4(mix(lit,mist,fog),1.-smoothstep(12.,21.,distance(cameraPosition,pos)));
   }`,
    }),
  )
  gate.scale.set(0.86, 0.82, 0.86)
  gate.position.set(1.02, 0, -21.1)
  gate.rotation.y = -0.085
  scene.add(gate)
  return gate
}
