import * as T from 'three';

// Short, curved, translucent guard hairs anchored to random points on the mesh.
// Keep their root UV across the whole hair so a white fiber can cross red wool.
export function fuzz(
  surface: T.BufferGeometry,
  part: number,
  pattern: T.Texture,
  base: T.Color,
) {
  const count = [48000, 15500, 15500, 5500][part]!,
    steps = 4;
  const points = new Float32Array(count * (steps + 1) * 3),
    uv = new Float32Array(count * (steps + 1) * 2);
  const fade = new Float32Array(count * (steps + 1)),
    indices = new Uint32Array(count * steps * 2);
  let seed = 547 + part;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const index = surface.index!,
    source = surface.attributes;
  const origin = new T.Vector3(),
    normal = new T.Vector3(),
    v = new T.Vector3(),
    dir = new T.Vector3(),
    cross = new T.Vector3();
  for (let i = 0; i < count; i++) {
    const tri = 3 * Math.floor((rand() * index.count) / 3),
      a = Math.sqrt(rand()),
      b = rand() * a;
    let u = 0,
      w = 0;
    origin.setScalar(0);
    normal.setScalar(0);
    for (let k = 0; k < 3; k++) {
      const j = index.getX(tri + k),
        weight = k === 0 ? 1 - a : k === 1 ? a - b : b;
      origin.addScaledVector(
        v.fromBufferAttribute(source.position!, j),
        weight,
      );
      normal.addScaledVector(v.fromBufferAttribute(source.normal!, j), weight);
      u += weight * source.uv!.getX(j);
      w += weight * source.uv!.getY(j);
    }
    normal.normalize();
    dir
      .set(rand() - 0.5, rand() - 0.5, rand() - 0.5)
      .cross(normal)
      .normalize();
    cross.crossVectors(dir, normal);
    const length = 0.004 + 0.022 * rand() ** 3,
      curve = rand() - 0.5,
      depth = 0.18 + rand() * 0.65;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps,
        n = i * (steps + 1) + j;
      v.copy(origin)
        .addScaledVector(dir, length * t)
        .addScaledVector(normal, length * depth * Math.sin(t * 2.35))
        .addScaledVector(cross, length * curve * Math.sin(t * 4.4));
      v.toArray(points, n * 3);
      uv[2 * n] = u;
      uv[2 * n + 1] = w;
      fade[n] = 1 - 0.8 * t;
      if (j < steps) {
        const start = (i * steps + j) * 2;
        indices[start] = n;
        indices[start + 1] = n + 1;
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(points, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  geo.setAttribute('fade', new T.BufferAttribute(fade, 1));
  geo.setIndex(new T.BufferAttribute(indices, 1));
  return new T.LineSegments(
    geo,
    new T.ShaderMaterial({
      uniforms: {
        pattern: { value: pattern },
        base: { value: base },
        part: { value: part },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
    uniform sampler2D pattern;
    uniform vec3 base;
    uniform float part;
    attribute float fade;
    varying vec4 tint;
    void main(){
      vec2 p=uv;
      if(part>0. && part<3.)p.x=72.+(p.x-48.)*.865;
      vec3 dye=part==3.||p.y>151.?base:texture2D(pattern,(floor(p)+.5)/vec2(288.,168.)).rgb;
      tint=vec4(mix(dye,vec3(1.,.945,.84),.21),fade*.36);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `varying vec4 tint;void main(){gl_FragColor=tint;}`,
    }),
  );
}
