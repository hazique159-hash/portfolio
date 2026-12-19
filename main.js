/* ════════════════════════════════════════════════════════════
   Muhammad Hazique Qureshi — portfolio

   One effect only: the hero's 3D frame. It is bounded by
   .hero__visual and stops rendering when that frame scrolls off,
   so nothing on the page sits on top of moving pixels.
   ════════════════════════════════════════════════════════════ */

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Header, nav, year ─────────────────────────────────────── */
const hdr = document.getElementById('hdr');
const onScroll = () => hdr.classList.toggle('stuck', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const nav = document.getElementById('nav');
const burger = document.getElementById('burger');

burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.body.style.overflow = open ? 'hidden' : '';
});

nav.addEventListener('click', (e) => {
  if (e.target.tagName !== 'A' || !nav.classList.contains('open')) return;
  nav.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'Open menu');
  document.body.style.overflow = '';
});

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) burger.click();
});

// Mark the section being read
const links = [...nav.querySelectorAll('a[href^="#"]')];
const marked = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    for (const a of links) {
      a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id);
    }
  }
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main > section[id]').forEach((s) => marked.observe(s));

document.getElementById('year').textContent = new Date().getFullYear();

/* ── The hero entrance: once, on load ──────────────────────── */
const hero = document.querySelector('[data-enter]');
requestAnimationFrame(() => hero.classList.add('ready'));

/* ── The one effect ────────────────────────────────────────── */
const canvas = document.getElementById('webgl');
const frame = canvas.parentElement;

let THREE = null;
try {
  THREE = await import('three');
} catch (err) {
  console.warn('[portfolio] Three.js did not load; the hero frame keeps its still ground.', err);
}

const SNOISE = /* glsl */`
vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}`;

if (THREE) initVisual();

function initVisual() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  camera.position.set(0, 0, 6.4);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    console.warn('[portfolio] No WebGL context; the hero frame keeps its still ground.', err);
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));

  const uniforms = {
    uTime: { value: 0 },
    uAmp:  { value: 0 },
    uDeep: { value: new THREE.Color('#0a0d10') },
    uMid:  { value: new THREE.Color('#13211b') },
    uEdge: { value: new THREE.Color('#3ddc84') }
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SNOISE + /* glsl */`
      uniform float uTime; uniform float uAmp;
      varying vec3 vNormal; varying vec3 vView; varying float vN;
      void main(){
        float n1 = snoise(position * 1.2 + vec3(0.0, uTime * 0.16, uTime * 0.06));
        float n2 = snoise(position * 2.7 - vec3(uTime * 0.11, 0.0, 0.0));
        float disp = n1 * 0.38 + n2 * 0.13;
        vN = disp;
        vec3 p = position + normal * disp * uAmp;
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uEdge;
      varying vec3 vNormal; varying vec3 vView; varying float vN;
      void main(){
        vec3 N = normalize(vNormal);
        vec3 V = normalize(vView);
        float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.3);
        vec3 col = mix(uDeep, uMid, smoothstep(-0.5, 0.5, vN));
        col = mix(col, uEdge * 0.75, clamp(pow(fres, 1.6) * 0.9, 0.0, 1.0));
        float key = 0.30 + 0.70 * max(dot(N, normalize(vec3(0.5, 0.8, 0.85))), 0.0);
        gl_FragColor = vec4(col * key + uEdge * pow(fres, 2.0) * 0.5, 1.0);
      }`
  });

  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.65, 44), mat);
  scene.add(orb);

  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2.25, 2)),
    new THREE.LineBasicMaterial({ color: 0x3ddc84, transparent: true, opacity: 0.12 })
  );
  scene.add(shell);

  function size() {
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  size();
  new ResizeObserver(size).observe(frame);

  // Only draw while the frame is on screen
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; })
    .observe(frame);

  const clock = new THREE.Clock();
  let intro = 0;
  let paused = reduced;

  const pause = document.getElementById('pause');
  const pauseText = document.getElementById('pauseText');
  pause.hidden = false;
  if (paused) {
    pause.setAttribute('aria-pressed', 'true');
    pauseText.textContent = 'Play the animation';
  }
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.setAttribute('aria-pressed', String(paused));
    pauseText.textContent = paused ? 'Play the animation' : 'Pause the animation';
    if (!paused) clock.getDelta();          // drop the time spent paused
  });

  (function draw() {
    requestAnimationFrame(draw);
    if (!visible) return;
    if (paused && intro >= 1) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    intro = Math.min(intro + dt * 0.55, 1);
    const ease = 1 - Math.pow(1 - intro, 3);

    uniforms.uTime.value = reduced ? 0.6 : t;
    uniforms.uAmp.value = 0.30 * ease;

    orb.rotation.y = (reduced ? 0.4 : t * 0.12);
    orb.rotation.x = reduced ? 0.2 : Math.sin(t * 0.15) * 0.2;
    orb.scale.setScalar(0.72 + 0.28 * ease);

    shell.rotation.y = reduced ? -0.3 : -t * 0.08;
    shell.rotation.z = reduced ? 0.1 : t * 0.045;
    shell.scale.setScalar(0.72 + 0.28 * ease);
    shell.material.opacity = 0.12 * ease;

    renderer.render(scene, camera);
  })();
}
