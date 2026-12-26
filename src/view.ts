import * as T from 'three';
import { knit, colors, type Spec } from './pattern';

import { fuzz } from './fuzz';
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
 bool neck=part==3.;
 bool sleeve=part>0. && !neck;
 // Distort the repeating swatch slightly with irregular yarn tension.
 vec2 p=st;
 p.x+=.06*sin(st.y*.79+st.x*.31)+.032*sin(st.y*2.1);
 p.y+=.076*sin(st.x*1.35+st.y*.26)+.04*sin(st.x*3.1+st.y*.53);
 vec3 woolSample=texture2D(wool,p/6.).rgb;
 // Each fiber encodes the location of its parent stitch, even over a neighbor.
 vec2 id=floor(p+(255.*woolSample.gb-128.)/120.);
 vec2 uv=id+.5;
 if(sleeve) uv.x=72.+(uv.x-48.)*.865;
 bool rib=neck || uv.y>(sleeve?150.:151.);
 vec3 col=texture2D(pattern,(floor(uv)+.5)/vec2(288.,168.)).rgb;
 if(rib) {
   col=base;
   if(!neck && (abs(uv.y-155.)<1. || abs(uv.y-159.)<1.))col=vec3(1.,.945,.81);
 }
 float thread=woolSample.r;
 float shade=.16+1.26*thread+.09*(hash(id)-.5);
 if(rib) shade*=.86+.17*sin(p.x*3.14159)+.05*cos(p.x*6.283);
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
 float key=.67+.52*light;
 vec3 result=col*shade*key*ao+vec3(.16,.131,.115)*rim*shade;
 result+=vec3(1.,.91,.79)*(.045*thread+.23*max(0.,thread-.64))*ao;
 // Roll off bright yarn highlights while preserving the contrast of pale strands.
 vec3 highlight=max(result-.73,vec3(0.));
 result=min(result,vec3(.73))+.29*(1.-exp(-highlight/.32));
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
  const [mesh, wool] = await Promise.all([
    fetch('./knit.bin').then((r) => r.arrayBuffer()),
    new T.TextureLoader().loadAsync('./wool.png'),
  ]);
  const data = new Int16Array(mesh);
  wool.flipY = false;
  wool.wrapS = wool.wrapT = T.RepeatWrapping;
  wool.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const pattern = new T.CanvasTexture(knit(spec));
  pattern.flipY = false;
  pattern.minFilter = pattern.magFilter = T.NearestFilter;
  pattern.generateMipmaps = false;
  const uniforms = {
    pattern: { value: pattern },
    wool: { value: wool },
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
    group.add(fuzz(geo, part, pattern, uniforms.base.value));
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
      if (level === 1) x = y = 0;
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
