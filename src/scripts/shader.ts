// A sky that lives for one day. Raw WebGL, no 3D library, a few KB.
// Scroll progress 0 -> 1 walks the palette through dawn, noon, dusk and night.

type RGB = [number, number, number];
interface Key { at: number; c1: RGB; c2: RGB; c3: RGB; orb: RGB; stars: number }

const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];

const KEYS: Key[] = [
  { at: 0.0, c1: hex('#1a0f36'), c2: hex('#ff7a59'), c3: hex('#5b1f6e'), orb: hex('#ffc27a'), stars: 0.35 }, // dawn
  { at: 0.34, c1: hex('#07243d'), c2: hex('#26d0c4'), c3: hex('#1c46b8'), orb: hex('#fff3c4'), stars: 0 },   // midday
  { at: 0.68, c1: hex('#1b0a30'), c2: hex('#ff4f8b'), c3: hex('#5a2bd6'), orb: hex('#ff9d6b'), stars: 0.1 }, // dusk
  { at: 1.0, c1: hex('#04040c'), c2: hex('#2b30a8'), c3: hex('#0a2a52'), orb: hex('#cfe0ff'), stars: 1 },   // night
];

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: RGB, b: RGB, t: number): RGB => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function sampleSky(p: number) {
  const x = Math.min(Math.max(p, 0), 1);
  let i = 0;
  while (i < KEYS.length - 2 && x > KEYS[i + 1].at) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = smooth(Math.min(Math.max((x - a.at) / (b.at - a.at), 0), 1));
  return {
    c1: mix3(a.c1, b.c1, t),
    c2: mix3(a.c2, b.c2, t),
    c3: mix3(a.c3, b.c3, t),
    orb: mix3(a.orb, b.orb, t),
    stars: mix(a.stars, b.stars, t),
  };
}

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uOrb;
uniform vec2 uOrbPos; uniform float uGlow; uniform float uStars;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i+vec2(1.,0.)), c = hash(i+vec2(0.,1.)), d = hash(i+vec2(1.,1.));
  vec2 u = f*f*(3.-2.*f);
  return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<4;i++){ v += a*noise(p); p = p*2.02 + 17.0; a *= 0.5; }
  return v;
}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5*uRes) / min(uRes.x, uRes.y);
  float t = uTime * 0.045;
  vec2 m = (uMouse - 0.5) * 0.35;

  vec2 q = vec2(fbm(p*1.5 + t), fbm(p*1.5 + vec2(5.2,1.3) - t));
  vec2 r = vec2(fbm(p*1.5 + 3.0*q + vec2(1.7,9.2) + t*1.4), fbm(p*1.5 + 3.0*q + vec2(8.3,2.8) - t*1.1));
  float f = fbm(p*1.3 + 3.0*r + m);

  vec3 col = mix(uC1, uC2, clamp(f*f*2.4, 0.0, 1.0));
  col = mix(col, uC3, clamp(length(q)*0.95, 0.0, 1.0));
  col = mix(col, uC2*1.15, clamp(length(r.x)*0.35*f, 0.0, 0.5));

  // sun / moon halo
  float d = length(p - uOrbPos);
  col += uOrb * (exp(-d*d*16.0)*0.5 + exp(-d*d*80.0)*0.75) * uGlow;

  // stars
  vec2 sp = p * vec2(46.0);
  vec2 id = floor(sp); vec2 fr = fract(sp) - 0.5;
  float h = hash(id);
  float star = step(0.987, h) * smoothstep(0.2, 0.0, length(fr)) * (0.55 + 0.45*sin(uTime*1.7 + h*60.0));
  col += vec3(0.8,0.88,1.0) * star * uStars * smoothstep(-0.1, 0.35, p.y + 0.1);

  // keep text readable: soft vignette + gentle dim
  col *= smoothstep(1.5, 0.15, length(p*vec2(0.85,1.0)));
  col *= 0.82;
  gl_FragColor = vec4(col, 1.0);
}`;

export interface Sky {
  setProgress(p: number, immediate?: boolean): void;
  destroy(): void;
}

export function createSky(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean }): Sky {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) {
    document.documentElement.classList.add('no-webgl');
    return { setProgress: () => {}, destroy: () => {} };
  }

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('shader error', gl.getShaderInfoLog(s));
    }
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    document.documentElement.classList.add('no-webgl');
    return { setProgress: () => {}, destroy: () => {} };
  }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uRes = U('uRes'), uTime = U('uTime'), uMouse = U('uMouse');
  const uC1 = U('uC1'), uC2 = U('uC2'), uC3 = U('uC3'), uOrb = U('uOrb');
  const uOrbPos = U('uOrbPos'), uGlow = U('uGlow'), uStars = U('uStars');

  let width = 1, height = 1;
  const resize = () => {
    // Render small and let CSS stretch it: the sky is soft anyway, and phones stay cool.
    const narrow = window.innerWidth < 760;
    const scale = (narrow ? 0.5 : 0.42) * Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(2, Math.floor(window.innerWidth * scale));
    height = Math.max(2, Math.floor(window.innerHeight * scale));
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    if (opts.reducedMotion) draw(performance.now());
  };

  let target = 0, current = 0;
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let time = 0, last = 0, raf = 0, running = false;

  const onMove = (e: PointerEvent) => {
    mouse.tx = e.clientX / window.innerWidth;
    mouse.ty = 1 - e.clientY / window.innerHeight;
  };

  let lastAccent = 0, lastColor = '', pickedAt = 0, picked = false;
  const userAccent = () => { const n = performance.now(); if (n - pickedAt > 2000) { pickedAt = n; try { picked = !!JSON.parse(localStorage.getItem('d2d-prefs-v1') || '{}').accent; } catch { picked = false; } } return picked; };

  function draw(now: number) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    time += dt;
    current += (target - current) * (opts.reducedMotion ? 1 : 0.07);
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;

    const s = sampleSky(current);
    const aspect = width / height;
    // sun arcs across until ~80% of the day, then the moon rises
    let ox: number, oy: number, glow = 1;
    if (current < 0.8) {
      const k = current / 0.8;
      // keep the sun in the upper band so it never sits behind body copy
      ox = (k - 0.5) * Math.min(aspect, 1.6) * 0.95;
      oy = 0.1 + 0.3 * Math.sin(k * Math.PI);
    } else {
      const k = (current - 0.8) / 0.2;
      ox = Math.min(aspect, 1.6) * 0.22 - k * 0.06;
      oy = 0.12 + k * 0.26;
    }
    glow = 1 - 0.75 * Math.exp(-Math.pow((current - 0.8) / 0.035, 2));

    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uTime, time);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.uniform3fv(uC1, s.c1);
    gl.uniform3fv(uC2, s.c2);
    gl.uniform3fv(uC3, s.c3);
    gl.uniform3fv(uOrb, s.orb);
    gl.uniform2f(uOrbPos, ox, oy);
    gl.uniform1f(uGlow, glow * 0.7);
    gl.uniform1f(uStars, s.stars);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Writing a CSS variable on <html> restyles the whole page, so do it rarely, and never over a colour the person picked.
    if (now - lastAccent > 500 && !userAccent()) {
      lastAccent = now;
      const c = `rgb(${Math.round(s.orb[0] * 255)} ${Math.round(s.orb[1] * 255)} ${Math.round(s.orb[2] * 255)})`;
      if (c !== lastColor) { lastColor = c; document.documentElement.style.setProperty('--accent', c); }
    }
  }

  let lastDraw = 0;
  const loop = (now: number) => {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    if (now - lastDraw < 33) return; // 30 fps is plenty for a soft sky and leaves the main thread free for scrolling
    lastDraw = now;
    draw(now);
  };
  const start = () => {
    if (running || opts.reducedMotion) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const onVisibility = () => (document.hidden ? stop() : start());

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  resize();
  if (opts.reducedMotion) draw(performance.now());
  else start();

  return {
    setProgress(p, immediate) {
      target = Math.min(Math.max(p, 0), 1);
      if (immediate) current = target;
      if (opts.reducedMotion) draw(performance.now());
    },
    destroy() {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}
