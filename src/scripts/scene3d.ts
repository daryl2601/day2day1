import * as THREE from 'three';

/** A real 3D scene behind the landing page: a living sun-orb, orbit rings and a star-dust field that follow your scroll and pointer. */
export function createScene(canvas: HTMLCanvasElement, opts: { reduced: boolean }) {
  const coarse = matchMedia('(pointer: coarse)').matches;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !coarse, powerPreference: 'high-performance' });
  } catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1 : 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 0, 7.5);

  const uni = { uTime: { value: 0 }, uA: { value: new THREE.Color('#ffc27a') }, uB: { value: new THREE.Color('#ff5d73') }, uK: { value: 0.5 } };
  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, coarse ? 14 : 28),
    new THREE.ShaderMaterial({
      uniforms: uni,
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uK;
        varying vec3 vN; varying vec3 vP; varying float vD;
        vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;} vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
        vec4 perm(vec4 x){return mod289(((x*34.)+1.)*x);}
        float noise(vec3 p){vec3 a=floor(p);vec3 d=p-a;d=d*d*(3.-2.*d);vec4 b=a.xxyy+vec4(0.,1.,0.,1.);vec4 k1=perm(b.xyxy);vec4 k2=perm(k1.xyxy+b.zzww);
          vec4 c=k2+a.zzzz;vec4 k3=perm(c);vec4 k4=perm(c+1.);vec4 o1=fract(k3*(1./41.));vec4 o2=fract(k4*(1./41.));
          vec4 o3=o2*d.z+o1*(1.-d.z);vec2 o4=o3.yw*d.x+o3.xz*(1.-d.x);return o4.y*d.y+o4.x*(1.-d.y);}
        void main(){
          float n = noise(position*1.6 + vec3(0., uTime*.35, uTime*.2));
          float n2 = noise(position*3.4 - uTime*.25);
          float d = (n*.55 + n2*.22) * (.35 + uK*.3);
          vec3 p = position + normal * d;
          vD = d; vN = normalize(normalMatrix*normal); vP = (modelViewMatrix*vec4(p,1.)).xyz;
          gl_Position = projectionMatrix * vec4(vP,1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uA; uniform vec3 uB; uniform float uTime;
        varying vec3 vN; varying vec3 vP; varying float vD;
        void main(){
          vec3 v = normalize(-vP);
          float f = pow(1. - max(dot(normalize(vN), v), 0.), 2.4);
          vec3 base = mix(uA, uB, smoothstep(0., .6, vD) + .15*sin(uTime*.4));
          vec3 col = base*(.55 + .6*vD) + f*mix(uA, vec3(1.), .35)*1.4;
          gl_FragColor = vec4(col, .42 + f*.4);
        }`,
      transparent: true,
    }),
  );
  scene.add(orb);

  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  const rings: THREE.Mesh[] = [1.9, 2.5, 3.2].map((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008 + i * 0.002, 8, 220), ringMat.clone());
    m.rotation.set(1.1 + i * 0.35, i * 0.6, i * 0.9);
    orb.add(m); return m;
  });
  // little moons riding the rings
  const moons = rings.map((rg, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06 + i * 0.015, 16, 16), new THREE.MeshBasicMaterial({ color: i === 1 ? 0xff8fb3 : 0xfff0c8 }));
    rg.add(m); return m;
  });

  const N = coarse ? 650 : 1800;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 4 + Math.random() * 14, t = Math.random() * 6.283, u = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(u) * Math.cos(t), r * Math.sin(u) * Math.sin(t) * 0.7, r * Math.cos(u) - 2], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe8c4, size: 0.035, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  let W = 0, H = 0;
  let maxScroll = 1;
  const resize = () => { W = innerWidth; H = innerHeight; maxScroll = Math.max(1, document.documentElement.scrollHeight - H); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize); addEventListener('load', resize); setTimeout(resize, 2500);

  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5; }, { passive: true });

  const A = [new THREE.Color('#ffc27a'), new THREE.Color('#ff8fb3'), new THREE.Color('#9d7bff'), new THREE.Color('#5a4bd6')];
  const B = [new THREE.Color('#ff5d73'), new THREE.Color('#c44dff'), new THREE.Color('#4f6bff'), new THREE.Color('#1d1b5e')];
  const lerpK = (arr: THREE.Color[], s: number, out: THREE.Color) => { const x = s * (arr.length - 1), i = Math.min(arr.length - 2, Math.floor(x)); return out.copy(arr[i]).lerp(arr[i + 1], x - i); };

  let s = 0, sSmooth = 0, running = true, raf = 0;
  const clock = new THREE.Clock();
  let lastF = 0;
  const frame = (now = 0) => {
    raf = requestAnimationFrame(frame);
    if (!running || now - lastF < (coarse ? 33 : 16)) return;
    lastF = now;
    const t = clock.getElapsedTime();
    s = Math.min(1, Math.max(0, scrollY / maxScroll));
    sSmooth += (s - sSmooth) * 0.06;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;

    uni.uTime.value = opts.reduced ? 0 : t;
    uni.uK.value = 0.4 + Math.sin(sSmooth * 12) * 0.2;
    lerpK(A, sSmooth, uni.uA.value); lerpK(B, sSmooth, uni.uB.value);

    // the orb travels with the story: drifts side to side, shrinks into the night
    const wide = W > 820;
    const x = wide ? Math.sin(sSmooth * Math.PI * 3.2 + 0.6) * 2.6 : 0;
    const y = wide ? Math.cos(sSmooth * Math.PI * 2) * 0.5 : 1.8 - sSmooth * 1.2;
    orb.position.set(x + mx * 0.8, y - my * 0.5, -sSmooth * 1.5);
    orb.scale.setScalar((wide ? (H < 820 ? 0.82 : 1) : 0.62) * (1.05 - sSmooth * 0.35));
    orb.rotation.y = t * 0.12 + sSmooth * 6; orb.rotation.x = Math.sin(t * 0.2) * 0.25 + my * 0.4;
    rings.forEach((r, i) => { r.rotation.z += 0.0016 * (i + 1) * (i % 2 ? -1 : 1); (r.material as THREE.MeshBasicMaterial).color.copy(uni.uA.value); });
    moons.forEach((m, i) => { const a = t * (0.5 + i * 0.25) + i * 2; const R = 1.9 + i * 0.65; m.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); });
    dust.rotation.y = t * 0.012 + sSmooth * 1.4; dust.rotation.x = sSmooth * 0.5;
    camera.position.x = mx * 0.6; camera.position.y = -my * 0.4; camera.position.z = 7.5 + sSmooth * 1.5;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });
  frame();
  document.documentElement.classList.add('has-3d');
  return { destroy() { cancelAnimationFrame(raf); renderer.dispose(); } };
}
