import * as T from 'three';
import { knit, colors, type Spec } from './pattern';

// A repeating bundle of twisted strands, with fuzz between the loops.
function wool() {
  const n = 512,
    pixels = new Uint8Array(n * n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = i / n - 0.5,
        y = j / n;
      const d = Math.abs(x) - 0.415 + 0.33 * y;
      const fiber =
        8 * d + 1.85 * y + 0.28 * Math.sin(6.283 * (y + Math.abs(x)));
      const noise = Math.random() - 0.5;
      const a = d + 0.009 * noise + 0.01 * Math.sin(fiber * 2);
      const light =
        Math.sqrt(Math.max(0, 1 - (a / 0.242) ** 2)) *
          (0.72 + 0.32 * Math.sin(y * Math.PI)) -
        0.48 * a;
      const twist =
        0.046 * Math.sin(fiber * 6.283) +
        0.038 * Math.cos(fiber * 16) +
        0.025 * Math.cos(fiber * 36);
      pixels[j * n + i] = Math.min(
        255,
        Math.max(0, 39 + 182 * light + 272 * twist + noise * 61),
      );
    }
  const t = new T.DataTexture(pixels, n, n, T.RedFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipMapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}
const vertexShader = `
varying vec2 st;
varying vec3 norm;
varying vec3 pos;
void main(){
 st=uv;norm=normalMatrix*normal;pos=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragmentShader = `
varying vec2 st;
varying vec3 norm;
varying vec3 pos;
uniform sampler2D wool, pattern;
uniform vec3 base;
uniform float part, progress;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.5453);}
void main(){
 vec2 uv=st;
 bool neck=part==3.;
 bool sleeve=part>0. && !neck;
 bool rib=neck || uv.y>(sleeve?150.:151.);
 if(sleeve) uv.x=72.+(uv.x-48.)*.865;
 vec2 p=uv;
 if(sleeve)p.x=st.x;
 if(neck)p.y*=.9;
 p.x+=.024*sin(p.y*1.14);
 p.y+=.16*cos(p.x*6.283)+.018*sin(p.x*31.+p.y*4.);
 uv.y=p.y;
 if(!sleeve)uv.x=p.x;
 vec2 id=floor(p);
 vec2 sampleAt=(floor(uv)+.5)/vec2(288.,168.);
 vec3 col=texture2D(pattern,sampleAt).rgb;
 if(rib) {
   col=base;
   if(!neck && (abs(uv.y-155.)<1. || abs(uv.y-159.)<1.))col=vec3(1.,.945,.81);
 }
 float thread=texture2D(wool,p).r;
 float shade=.53+.86*thread+.11*(hash(id)-.5);
 if(rib) shade*=.84+.17*sin(p.x*3.14159)+.05*cos(p.x*6.283);
 vec3 N=normalize(norm);
 float light=dot(N,normalize(vec3(-.54,.72,.68)));
 float ao=1.;
 if(!neck && !sleeve) {
  ao-=.26*smoothstep(.81,1.14,abs(pos.x))*smoothstep(-.5,.51,pos.y);
  ao-=.28*smoothstep(1.02,1.35,pos.y)*(1.-smoothstep(.38,.57,abs(pos.x)));
 }
 if(sleeve)ao-=.36*(1.-smoothstep(.93,1.31,abs(pos.x)));
 if(!gl_FrontFacing)ao*=.37;
 float rim=pow(1.-abs(N.z),3.);
 vec3 result=col*shade*(.72+.46*light)*ao+vec3(.11,.075,.08)*rim;
 float wave=progress*2.6-distance(pos.xy,vec2(0.,0.))-.12*hash(id);
 if(progress<1.) result=mix(result,base*shade,smoothstep(.0,.08,-wave))+.28*exp(-abs(wave)*16.);
 gl_FragColor=vec4(result,1.);
}`;
export async function makeView(canvas: HTMLCanvasElement, spec: Spec) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const scene = new T.Scene(),
    group = new T.Group(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  scene.add(group);
  camera.position.z = 10;
  const data = new Int16Array(await (await fetch('./knit.bin')).arrayBuffer());
  const pattern = new T.CanvasTexture(knit(spec));
  pattern.flipY = false;
  pattern.minFilter = pattern.magFilter = T.NearestFilter;
  pattern.generateMipmaps = false;
  const uniforms = {
    pattern: { value: pattern },
    wool: { value: wool() },
    base: { value: new T.Color(colors[spec.color]!).convertLinearToSRGB() },
    progress: { value: 1 },
  };
  let offset = 0;
  for (let part = 0; part < 4; part++) {
    const n = data[offset++]!,
      m = data[offset++]!,
      geo = new T.BufferGeometry();
    const points = [],
      normals = [],
      uv = [],
      indices = [];
    for (let i = 0; i < (n + 1) * (m + 1); i++) {
      for (let k = 0; k < 3; k++) points.push(data[offset++]! / 10000);
      for (let k = 0; k < 3; k++) normals.push(data[offset++]! / 10000);
      uv.push(data[offset++]! / 100, data[offset++]! / 100);
      if (i % (n + 1) < n && i < m * (n + 1)) {
        const face = [i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2];
        indices.push(...(part >= 2 ? face.reverse() : face));
      }
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    group.add(
      new T.Mesh(
        geo,
        new T.ShaderMaterial({
          uniforms: { ...uniforms, part: { value: part } },
          vertexShader,
          fragmentShader,
          side: T.DoubleSide,
        }),
      ),
    );
  }
  let zoom = 1,
    target = 1,
    angle = -0.12,
    tilt = 0.075,
    x = 0,
    y = 0,
    frame = 0,
    start = -9999;
  function draw() {
    cancelAnimationFrame(frame);
    const aspect = canvas.width / canvas.height;
    zoom += (target - zoom) * 0.19;
    if (Math.abs(target - zoom) < 0.002) zoom = target;
    const h = Math.max(1.64, 2.4 / aspect) / zoom;
    Object.assign(camera, {
      left: -h * aspect,
      right: h * aspect,
      top: h,
      bottom: -h,
    });
    camera.updateProjectionMatrix();
    group.rotation.set(tilt, angle, 0.018);
    group.position.set(x, y - 0.05, 0);
    uniforms.progress.value = Math.min(1, (performance.now() - start) / 700);
    renderer.render(scene, camera);
    if (zoom !== target || uniforms.progress.value < 1)
      frame = requestAnimationFrame(draw);
  }
  function resize() {
    const scale = Math.min(2.5, Math.max(1.5, devicePixelRatio));
    renderer.setSize(
      canvas.clientWidth * scale,
      canvas.clientHeight * scale,
      false,
    );
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  let last: PointerEvent | undefined;
  canvas.onpointerdown = (e) => {
    last = e;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture = () => (last = undefined);
  canvas.onpointermove = (e) => {
    if (!last) return;
    const dx = e.clientX - last.clientX,
      dy = e.clientY - last.clientY;
    if (target === 1) {
      angle += dx * 0.012;
      tilt = T.MathUtils.clamp(tilt + dy * 0.01, -0.65, 0.65);
    } else {
      const unit = (2 * camera.top) / canvas.clientHeight;
      x = T.MathUtils.clamp(x + unit * dx, -1, 1);
      y = T.MathUtils.clamp(y - unit * dy, -1.23, 1.23);
    }
    last = e;
    draw();
  };
  return {
    change(animate = true) {
      pattern.image = knit(spec);
      pattern.needsUpdate = true;
      uniforms.base.value.set(colors[spec.color]!).convertLinearToSRGB();
      if (animate) start = performance.now();
      draw();
    },
    zoom(level: number) {
      target = level;
      x = y = 0;
      angle = level === 1 ? -0.12 : 0;
      tilt = level === 1 ? 0.075 : 0;
      draw();
    },
    save() {
      const w = canvas.width,
        h = canvas.height,
        old = target;
      target = zoom;
      renderer.setSize(2400, 1680, false);
      start = -9999;
      draw();
      const link = document.createElement('a');
      link.download = 'sweater-lab-' + spec.seed + '.png';
      link.href = canvas.toDataURL();
      link.click();
      renderer.setSize(w, h, false);
      target = old;
      draw();
    },
  };
}
