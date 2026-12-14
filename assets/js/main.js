/* Prime Construction — main script
   Sections: tracking · smooth scroll · loader · 3D build stage · reveals · portfolio · estimator · lead form · nav */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const CFG = window.PRIME_CONFIG || {};
const BIZ = CFG.business || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = matchMedia('(max-width: 860px)').matches;
const hasGSAP = typeof window.gsap !== 'undefined';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } }
};

/* ============ 1. Tracking (GTM / GA4 / Google Ads / Meta Pixel) ============ */
const T = CFG.tracking || {};
window.dataLayer = window.dataLayer || [];
function loadScript(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }
function initTracking() {
  if (T.gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${T.gtmId}`);
  }
  const gtagId = T.ga4Id || T.googleAdsId;
  if (gtagId) {
    window.gtag = function () { window.dataLayer.push(arguments); };
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${gtagId}`);
    window.gtag('js', new Date());
    if (T.ga4Id) window.gtag('config', T.ga4Id);
    if (T.googleAdsId) window.gtag('config', T.googleAdsId);
  }
  if (T.metaPixelId) {
    /* Standard Meta Pixel bootstrap */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', T.metaPixelId);
    window.fbq('track', 'PageView');
  }
}
function track(event, params = {}) {
  window.dataLayer.push({ event, ...params });
  if (window.gtag && T.ga4Id) window.gtag('event', event, params);
  if (event === 'generate_lead') {
    if (window.gtag && T.googleAdsId && T.googleAdsLeadLabel) window.gtag('event', 'conversion', { send_to: `${T.googleAdsId}/${T.googleAdsLeadLabel}` });
    if (window.fbq) window.fbq('track', 'Lead', params);
  }
  if ((event === 'click_call' || event === 'click_whatsapp') && window.fbq) window.fbq('track', 'Contact', { method: event });
}
/* Keep ad click IDs and UTM tags for the whole visit so every lead says where it came from. */
function captureAttribution() {
  const q = new URLSearchParams(location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  const found = {};
  keys.forEach((k) => { if (q.get(k)) found[k] = q.get(k); });
  if (Object.keys(found).length) store.set('prime_attr', { ...found, landing: location.pathname, ts: new Date().toISOString() });
  if (!store.get('prime_ref') && document.referrer) store.set('prime_ref', document.referrer);
}
initTracking();
captureAttribution();
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-track]');
  if (el) track(el.dataset.track, { label: (el.textContent || '').trim().slice(0, 60) });
});

/* ============ 2. Business details from config ============ */
function bindBusiness() {
  const wa = `https://wa.me/${BIZ.whatsapp || ''}?text=${encodeURIComponent('Hi Prime Construction, I would like to discuss a project.')}`;
  $$('[data-bind="phone"]').forEach((a) => { a.textContent = BIZ.phoneDisplay; a.href = `tel:${BIZ.phoneE164}`; });
  $$('[data-bind="email"]').forEach((a) => { a.textContent = BIZ.email; a.href = `mailto:${BIZ.email}`; });
  $$('[data-bind="street"]').forEach((a) => { a.textContent = BIZ.street; });
  $$('[data-bind="cityline"]').forEach((a) => { a.textContent = `${BIZ.city}, ${BIZ.state}`; });
  $$('[data-bind="hours"]').forEach((a) => { a.textContent = BIZ.hours; });
  $$('[data-bind="address"]').forEach((a) => { a.textContent = `${BIZ.tradeName}, ${BIZ.street}, ${BIZ.city}, ${BIZ.state} ${BIZ.pincode}`; a.href = BIZ.mapsUrl; });
  if (!BIZ.showPlaceholderTags) $$('[data-ph]').forEach((el) => el.remove());
  $('#waBtn').href = wa;
  if (BIZ.reviewUrl) { const r = $('#reviewBtn'); r.href = BIZ.reviewUrl; r.target = '_blank'; r.rel = 'noopener'; }
  $('#year').textContent = new Date().getFullYear();
}
if (BIZ.name) bindBusiness();

/* ============ 3. Smooth scroll ============ */
let lenis = null;
if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
if (!reduced && typeof window.Lenis !== 'undefined') {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  if (hasGSAP) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}
function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { offset: -20, duration: 1.4 });
  else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const t = document.querySelector(id);
  if (!t) return;
  e.preventDefault();
  closeMenu();
  if (a.closest('#modal')) closeModal();
  scrollToTarget(t);
});

/* ============ 4. Nav ============ */
const nav = $('#nav');
let lastY = 0;
function onScrollNav() {
  const y = window.scrollY;
  nav.classList.toggle('is-scrolled', y > 40);
  const hide = y > lastY && y > 600 && !document.body.classList.contains('menu-open');
  nav.classList.toggle('is-hidden', hide);
  lastY = y;
  // switch nav colour over light sections
  const probe = document.elementFromPoint(window.innerWidth / 2, 40);
  const light = !!(probe && probe.closest('.paper, .work, .process, .reviews, .contact, .marquee'));
  nav.classList.toggle('is-light', light);
}
window.addEventListener('scroll', onScrollNav, { passive: true });
onScrollNav();
const menuBtn = $('#menuBtn');
function closeMenu() { document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
menuBtn.addEventListener('click', () => {
  const open = !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  if (lenis) open ? lenis.stop() : lenis.start();
});

/* ============ 5. 3D build stage ============ */
const Stage = (() => {
  const host = $('#stageCanvas');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    host.innerHTML = '<div class="stage__fallback"></div>';
    return { setProgress() {}, intro() {}, ok: false };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const NIGHT = new THREE.Color('#0a121c');
  const DUSK = new THREE.Color('#141f2e');
  const LINE = new THREE.Color('#7fb4d9');
  const scene = new THREE.Scene();
  scene.background = NIGHT.clone();
  scene.fog = new THREE.Fog(NIGHT.clone(), 38, 90);

  const camera = new THREE.PerspectiveCamera(isMobile ? 46 : 34, 1, 0.1, 200);
  const world = new THREE.Group();
  scene.add(world);

  // lights
  const hemi = new THREE.HemisphereLight(0x9fb6d6, 0x2a2018, 0.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffc895, 0.0);
  sun.position.set(-22, 20, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 80 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  const inside = new THREE.PointLight(0xffb866, 0, 26, 1.6);
  inside.position.set(-1, 2.2, 3);
  scene.add(inside);
  const inside2 = new THREE.PointLight(0xffb866, 0, 18, 1.6);
  inside2.position.set(4, 5.2, 2);
  scene.add(inside2);

  // blueprint grid
  const grid = (() => {
    const size = 64, step = 2, pts = [];
    for (let i = -size / 2; i <= size / 2; i += step) {
      pts.push(-size / 2, 0, i, size / 2, 0, i, i, 0, -size / 2, i, 0, size / 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const m = new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.12, depthWrite: false });
    const l = new THREE.LineSegments(g, m);
    l.position.y = -0.01;
    return l;
  })();
  world.add(grid);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 1, transparent: true, opacity: 0 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);

  const MAT = {
    concrete: { color: 0x8f8b85, roughness: 0.9 },
    white: { color: 0xe6e0d6, roughness: 0.85 },
    dark: { color: 0x3a3b3e, roughness: 0.8 },
    wood: { color: 0x8a5a3a, roughness: 0.6 },
    glass: { color: 0x2c3c4c, roughness: 0.15, metalness: 0.2, emissive: 0xffb866, emissiveIntensity: 0 },
    water: { color: 0x2f7f96, roughness: 0.05, metalness: 0.2 },
    leaf: { color: 0x4d6a3f, roughness: 0.9, flatShading: true }
  };
  const parts = [];
  const edgeMat = new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.9, depthWrite: false });

  function part(w, h, d, x, y, z, kind, order, opts = {}) {
    const geo = opts.geo || new THREE.BoxGeometry(w, h, d);
    geo.translate(0, opts.geo ? 0 : h / 2, 0);
    const mat = new THREE.MeshStandardMaterial({ ...MAT[kind], transparent: true, opacity: 0 });
    const solid = new THREE.Mesh(geo, mat);
    solid.position.set(x, y, z);
    solid.castShadow = solid.receiveShadow = true;
    solid.scale.y = 0.001;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), edgeMat.clone());
    edges.position.set(x, y, z);
    edges.material.opacity = 0;
    world.add(solid, edges);
    const p = { solid, edges, kind, order, draw: 0, glass: kind === 'glass', lineFloor: opts.lineFloor ?? 0.16 };
    parts.push(p);
    return p;
  }

  // ---- the house (metres) ----
  part(22, 0.4, 13, 0.5, 0, 0.5, 'concrete', 0.00, { lineFloor: 0.1 });            // plinth
  part(5, 3.2, 8.4, -8.6, 0.4, -0.3, 'dark', 0.12);                                   // stair / service core
  [[-5.6, 3.6], [3.2, 3.6], [8.6, 3.6], [-5.6, -4.2], [8.6, -4.2]].forEach(([x, z], i) => part(0.4, 3.0, 0.4, x, 0.4, z, 'concrete', 0.2 + i * 0.02));
  part(13.4, 2.95, 7, -0.8, 0.42, -0.3, 'glass', 0.3, { lineFloor: 0.35 });          // ground floor glass box
  part(18.6, 0.32, 9.4, 1.6, 3.4, -0.3, 'concrete', 0.42);                            // first slab
  part(18, 3.0, 9, 1.6, 3.72, -0.3, 'white', 0.55);                                   // upper volume
  part(18.8, 0.36, 9.6, 1.6, 6.72, -0.3, 'dark', 0.68);                               // roof slab
  part(4.4, 2.1, 0.06, 8.2, 4.15, 4.2, 'glass', 0.74, { lineFloor: 0.35 });          // upper window
  for (let i = 0; i < 28; i++) part(0.12, 2.8, 0.14, -6.6 + i * 0.42, 3.82, 4.3, 'wood', 0.78 + i * 0.002, { lineFloor: 0.05 }); // timber screen
  part(9.6, 0.25, 3.8, 6.2, 0, 9.2, 'concrete', 0.84);                                // pool deck
  part(9, 0.06, 3.2, 6.2, 0.22, 9.2, 'water', 0.88, { lineFloor: 0.2 });             // water
  part(0.3, 1.2, 15, -12.2, 0.4, 0.5, 'dark', 0.9);                                   // boundary wall
  // trees (low poly)
  [[-14.5, 8], [13.5, -6], [15.5, 5.5]].forEach(([x, z], i) => {
    part(0.22, 2.2, 0.22, x, 0, z, 'wood', 0.92 + i * 0.01, { lineFloor: 0.04 });
    const geo = new THREE.IcosahedronGeometry(1.5, 0);
    geo.translate(0, 0, 0);
    const crown = part(0, 0, 0, x, 2.9, z, 'leaf', 0.94 + i * 0.01, { geo, lineFloor: 0.04 });
    crown.solid.position.y = 3.2;
    crown.edges.position.y = 3.2;
  });

  // dimension annotations (HTML labels pinned to 3D points)
  const annos = [
    { text: '22.00 m', pos: new THREE.Vector3(0.5, 0.4, 7.4) },
    { text: '+6.80 m · roof', pos: new THREE.Vector3(11.2, 7.1, 4.5) },
    { text: '3.00 m cantilever', pos: new THREE.Vector3(9.8, 3.4, 4.3) },
  ].map((a) => {
    const el = document.createElement('span');
    el.className = 'anno mono';
    el.textContent = a.text;
    host.appendChild(el);
    return { ...a, el };
  });

  // state
  let progress = 0;
  let intro = reduced ? 1 : 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let running = true;
  let w = 1, h = 1;

  function resize() {
    w = host.clientWidth; h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 50 : 34;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();
  if (!isMobile) window.addEventListener('pointermove', (e) => { mouse.tx = (e.clientX / innerWidth - 0.5); mouse.ty = (e.clientY / innerHeight - 0.5); });

  const camA = new THREE.Vector3(24, 17, 26), lookA = new THREE.Vector3(0, 2.4, 0);
  const camB = new THREE.Vector3(19, 9, 25), lookB = new THREE.Vector3(0, 3.2, 0);
  const camC = new THREE.Vector3(13, 2.6, 24), lookC = new THREE.Vector3(-0.5, 3.4, 0);
  const tmpCam = new THREE.Vector3(), tmpLook = new THREE.Vector3(), v = new THREE.Vector3();
  const clock = new THREE.Clock();

  function update() {
    const t = clock.getElapsedTime();
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const p = progress;
    const build = clamp((p - 0.12) / 0.5);    // structure rises
    const finish = clamp((p - 0.62) / 0.3);   // materials + light

    // camera path A -> B -> C
    if (p < 0.5) { const k = ease(clamp(p / 0.5)); tmpCam.lerpVectors(camA, camB, k); tmpLook.lerpVectors(lookA, lookB, k); }
    else { const k = ease(clamp((p - 0.5) / 0.5)); tmpCam.lerpVectors(camB, camC, k); tmpLook.lerpVectors(lookB, lookC, k); }
    if (w < 700) { tmpCam.multiplyScalar(1.25); }
    camera.position.copy(tmpCam);
    camera.position.x += mouse.x * 2.2;
    camera.position.y += -mouse.y * 1.2;
    camera.lookAt(tmpLook);
    const offX = w >= 860 ? -w * 0.15 : 0;
    const offY = w < 860 ? h * 0.2 : 0;
    camera.setViewOffset(w, h, offX, offY, w, h);
    world.rotation.y = Math.sin(t * 0.12) * 0.06 * (1 - finish) + (1 - intro) * -0.5;

    // parts
    for (const pt of parts) {
      const draw = clamp(intro * 1.6 - pt.order * 0.6);
      const local = ease(clamp((build - pt.order * 0.82) / 0.18));
      pt.solid.scale.y = Math.max(0.001, local);
      pt.edges.scale.y = Math.max(0.001, draw);
      let solidOpacity = local;
      if (pt.glass) solidOpacity = local * (0.55 + finish * 0.45);
      pt.solid.material.opacity = solidOpacity;
      pt.solid.material.transparent = solidOpacity < 0.999;
      pt.solid.visible = local > 0.002;
      pt.edges.material.opacity = draw * (0.85 - local * (0.85 - pt.lineFloor) * (0.4 + finish * 0.6));
      if (pt.glass) pt.solid.material.emissiveIntensity = finish * 0.75;
    }
    grid.material.opacity = 0.14 * (1 - finish * 0.6) * intro;
    ground.material.opacity = build * 0.9;
    hemi.intensity = 0.25 + build * 0.7;
    sun.intensity = build * 1.6 + finish * 0.6;
    inside.intensity = finish * 60;
    inside2.intensity = finish * 30;
    scene.background.copy(NIGHT).lerp(DUSK, finish);
    scene.fog.color.copy(scene.background);

    // annotations
    const annoAlpha = clamp(1 - p / 0.22) * clamp(intro * 2 - 1);
    for (const a of annos) {
      v.copy(a.pos).applyMatrix4(world.matrixWorld).project(camera);
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
      a.el.style.transform = `translate(${x}px, ${y}px)`;
      a.el.style.opacity = (v.z < 1 && x > 0 && x < w - 40) ? annoAlpha : 0;
    }
  }

  function loop() {
    if (running) { update(); renderer.render(scene, camera); }
    requestAnimationFrame(loop);
  }
  loop();

  // pause when the stage has scrolled away
  const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; }, { rootMargin: '100px' });
  io.observe($('.stage'));

  return {
    ok: true,
    setProgress(v) { progress = v; },
    intro() {
      if (reduced || !hasGSAP) { intro = 1; return; }
      const o = { v: 0 };
      gsap.to(o, { v: 1, duration: 2.6, ease: 'power2.inOut', onUpdate: () => { intro = o.v; } });
    }
  };
})();

/* story progress + rail */
if (hasGSAP) {
  ScrollTrigger.create({
    trigger: '#build', start: 'top bottom', end: 'bottom bottom',
    onUpdate: (self) => Stage.setProgress(self.progress)
  });
  const railItems = $$('.story__rail li');
  ScrollTrigger.create({ trigger: '#build', start: 'top 60%', end: 'bottom 40%', toggleClass: { targets: '#build', className: 'is-in' } });
  $$('.step').forEach((step, i) => {
    ScrollTrigger.create({
      trigger: step, start: 'top 55%', end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) railItems.forEach((li, j) => li.classList.toggle('is-active', i === j)); }
    });
    if (!reduced) {
      gsap.from($('.step__card', step), { y: 60, opacity: 0.15, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: step, start: 'top 75%' } });
    }
  });
} else {
  Stage.setProgress(0);
}

/* ============ 6. Loader + intro ============ */
function runIntro() {
  const loader = $('#loader');
  if (reduced || !hasGSAP) { loader && loader.remove(); Stage.intro(); return; }
  const count = $('#loaderCount'), bar = $('#loaderBar');
  const o = { v: 0 };
  const tl = gsap.timeline();
  tl.to(o, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { count.textContent = String(Math.round(o.v)).padStart(3, '0'); bar.style.transform = `scaleX(${o.v / 100})`; } })
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power4.inOut' }, '+=0.1')
    .add(() => Stage.intro(), '-=0.6')
    .from('.hero h1 .line > span', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.1 }, '-=0.5')
    .from('.hero__meta, .hero__row, .hero__foot', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, '-=0.8')
    .add(() => loader.remove());
  // never let the loader block the page
  setTimeout(() => { if (document.body.contains(loader)) { tl.progress(1); } }, 6000);
}
runIntro();

/* ============ 7. Reveals & section motion ============ */
if (hasGSAP && !reduced) {
  $$('.rv').forEach((el) => {
    gsap.from(el, { y: 40, opacity: 0.2, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // marquee driven by scroll velocity
  const track = $('#marquee');
  track.innerHTML += track.innerHTML;
  let x = 0, dir = -1;
  const half = () => track.scrollWidth / 2;
  gsap.ticker.add(() => {
    const vel = lenis ? Math.abs(lenis.velocity) : 0;
    x += dir * (0.6 + Math.min(vel, 40) * 0.25);
    if (x <= -half()) x += half();
    if (x > 0) x -= half();
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
  if (lenis) lenis.on('scroll', (e) => { if (e.direction) dir = e.direction > 0 ? -1 : 1; });
  // process line fills as you scroll
  const prog = $('#steps .progress');
  const vertical = matchMedia('(max-width: 1080px)').matches;
  gsap.to(prog, { [vertical ? 'scaleY' : 'scaleX']: 1, ease: 'none', scrollTrigger: { trigger: '#steps', start: 'top 75%', end: 'bottom 55%', scrub: true } });
  $$('#steps li').forEach((li) => ScrollTrigger.create({ trigger: li, start: vertical ? 'top 65%' : 'top 75%', onEnter: () => li.classList.add('is-on'), onLeaveBack: () => li.classList.remove('is-on') }));
  // service card spotlight
  $$('.svc').forEach((c) => c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }));
  // footer word drifts in
  gsap.from('.footer__big', { xPercent: 12, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
} else {
  $$('#steps li').forEach((li) => li.classList.add('is-on'));
  const prog = $('#steps .progress'); if (prog) prog.style.transform = 'none';
}

/* ============ 8. Portfolio (data/projects.json) ============ */
let PROJECTS = [];
const CAT = { residential: 'Residential', commercial: 'Commercial', interiors: 'Interiors' };
async function loadProjects() {
  if (window.PRIME_PROJECTS) return window.PRIME_PROJECTS.projects;
  try {
    const r = await fetch('data/projects.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).projects;
  } catch (e) { console.warn('Projects could not load', e); return []; }
}
function renderProjects() {
  const grid = $('#workGrid');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  grid.innerHTML = PROJECTS.map((p, i) => `
    <button class="card" data-cat="${esc(p.category)}" data-i="${i}" aria-label="Open project: ${esc(p.title)}">
      <div class="card__media">
        ${p.placeholder ? '<span class="badge">Concept render</span>' : ''}
        <img src="${esc(p.thumb || p.cover)}" srcset="${esc(p.thumb || p.cover)} 640w, ${esc(p.cover)} 1280w" sizes="(max-width: 860px) 100vw, 50vw" alt="${esc(p.title)}, ${esc(CAT[p.category] || '')} project in ${esc(p.location)}" loading="lazy" decoding="async" width="1280" height="800">
        <span class="card__open" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M6 14 14 6M7 6h7v7" stroke="currentColor" stroke-width="1.8"/></svg></span>
      </div>
      <div class="card__info">
        <div><h3>${esc(p.title)}</h3><p>${esc(p.location)} · ${esc(CAT[p.category] || p.category)}</p></div>
        <span class="mono">${Number(p.area_sqft || 0).toLocaleString('en-IN')} sq.ft</span>
      </div>
    </button>`).join('');
  $('#workNote').hidden = !PROJECTS.some((p) => p.placeholder);
  // counts on filters
  $$('#filters .filter').forEach((b) => {
    const f = b.dataset.filter;
    const n = f === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.category === f).length;
    b.innerHTML = `${b.textContent.replace(/\d+$/, '').trim()}<sup>${n}</sup>`;
  });
  if (hasGSAP && !reduced) {
    $$('.card', grid).forEach((c, i) => gsap.from(c, { y: 50, opacity: 0.2, duration: 1, ease: 'power3.out', delay: (i % 2) * 0.08, scrollTrigger: { trigger: c, start: 'top 92%' } }));
    $$('.card__media img', grid).forEach((img) => gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } }));
  }
}
$('#filters').addEventListener('click', (e) => {
  const b = e.target.closest('.filter');
  if (!b) return;
  const f = b.dataset.filter;
  $$('#filters .filter').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const cards = $$('#workGrid .card');
  const apply = () => { cards.forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f)); hasGSAP && ScrollTrigger.refresh(); };
  if (hasGSAP && !reduced) {
    gsap.to(cards, { opacity: 0, y: 16, duration: 0.25, stagger: 0.02, onComplete: () => { apply(); gsap.fromTo(cards.filter((c) => !c.classList.contains('is-hidden')), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' }); } });
  } else apply();
  track('filter_projects', { category: f });
});

/* project modal with a shared-image transition */
const modal = $('#modal');
let lastCard = null;
function openModal(i, card) {
  const p = PROJECTS[i];
  lastCard = card;
  $('#mImg').src = p.cover; $('#mImg').alt = p.title;
  $('#mBadge').hidden = !p.placeholder;
  $('#mCat').textContent = `${CAT[p.category] || p.category} · ${p.location} · ${p.year}`;
  $('#mTitle').textContent = p.title;
  $('#mSummary').textContent = p.summary;
  const specs = [['Built-up area', `${Number(p.area_sqft).toLocaleString('en-IN')} sq.ft`], ['Type', p.floors], ['Timeline', p.duration], ['Year', p.year]];
  $('#mSpecs').innerHTML = specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v ?? '—'}</dd></div>`).join('');
  $('#mTags').innerHTML = (p.scope || []).map((s) => `<li>${s}</li>`).join('');
  modal.hidden = false;
  lenis && lenis.stop();
  document.documentElement.style.overflow = 'hidden';
  track('view_project', { project: p.id });
  if (hasGSAP && !reduced && card) {
    const from = $('.card__media', card).getBoundingClientRect();
    const media = $('.modal__media', modal);
    const to = media.getBoundingClientRect();
    gsap.fromTo('.modal__scrim', { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo('#modalPanel', { clipPath: `inset(${from.top - to.top}px ${to.right - from.right}px ${to.bottom - from.bottom}px ${from.left - to.left}px round 14px)` },
      { clipPath: 'inset(0px 0px 0px 0px round 18px)', duration: 0.8, ease: 'power4.inOut', clearProps: 'clipPath' });
    gsap.from('.modal__body > *', { y: 20, opacity: 0, duration: 0.6, stagger: 0.05, delay: 0.35, ease: 'power3.out' });
  }
  $('.modal__close', modal).focus({ preventScroll: true });
}
function closeModal() {
  if (modal.hidden) return;
  const done = () => { modal.hidden = true; lenis && lenis.start(); document.documentElement.style.overflow = ''; lastCard && lastCard.focus({ preventScroll: true }); };
  if (hasGSAP && !reduced) gsap.to(modal, { opacity: 0, duration: 0.3, onComplete: () => { gsap.set(modal, { opacity: 1 }); done(); } });
  else done();
}
$('#workGrid').addEventListener('click', (e) => { const c = e.target.closest('.card'); if (c) openModal(+c.dataset.i, c); });
modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) { if (!e.target.closest('a')) e.preventDefault(); closeModal(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeMenu(); } });

loadProjects().then((list) => { PROJECTS = list || []; renderProjects(); hasGSAP && ScrollTrigger.refresh(); });

/* ============ 9. Budget estimator ============ */
const EST = CFG.estimator || { rates: {}, split: {}, spread: 0.12 };
const area = $('#eArea');
let lastEstimate = '';
function lakh(n) { return n / 100000; }
function fmtLakh(n) { const l = lakh(n); return l >= 100 ? `${(l / 100).toFixed(2)} Cr` : `${Math.round(l)}`; }
function calcEstimate() {
  const type = $('input[name="etype"]:checked').value;
  const fin = $('input[name="efin"]:checked').value;
  const a = +area.value;
  const rate = (EST.rates[type] || {})[fin] || 0;
  const mid = a * rate;
  const lo = mid * (1 - EST.spread), hi = mid * (1 + EST.spread);
  $('#eAreaOut').textContent = `${a.toLocaleString('en-IN')} sq.ft`;
  area.style.setProperty('--fill', `${((a - area.min) / (area.max - area.min)) * 100}%`);
  const unit = lakh(hi) >= 100 ? '' : 'lakh';
  const loTxt = lakh(hi) >= 100 ? `${(lakh(lo) / 100).toFixed(2)}` : fmtLakh(lo);
  const hiTxt = lakh(hi) >= 100 ? `${(lakh(hi) / 100).toFixed(2)}` : fmtLakh(hi);
  $('#estTotal').innerHTML = `₹${loTxt} – ${hiTxt}<small>${unit || 'crore'}</small>`;
  const split = EST.split[type] || [];
  $('#estBreak').innerHTML = split.map(([k, f]) => `<li><span>${k}</span><b>₹${(lakh(mid * f)).toFixed(1)} L</b><span class="bar"><i style="width:${f * 100 / split[0][1]}%"></i></span></li>`).join('');
  const typeLabel = { construction: 'New construction', interiors: 'Interiors', renovation: 'Renovation' }[type];
  lastEstimate = `${typeLabel}, ${a.toLocaleString('en-IN')} sq.ft, ${fin} finish. Planner estimate: ₹${loTxt} – ${hiTxt} ${unit || 'crore'}.`;
}
$('#estForm').addEventListener('input', calcEstimate);
calcEstimate();
let estTracked = false;
$('#estForm').addEventListener('change', () => { if (!estTracked) { track('estimate_used'); estTracked = true; } });
$('#estSend').addEventListener('click', () => {
  const type = $('input[name="etype"]:checked').value;
  const map = { construction: 'New home construction', interiors: 'Full home interiors', renovation: 'Renovation / extension' };
  $('#f-type').value = map[type];
  const msg = $('#f-msg');
  if (!msg.value.includes('Planner estimate')) msg.value = (lastEstimate + (msg.value ? `\n${msg.value}` : '')).trim();
  track('estimate_sent_to_form');
});

/* ============ 10. Lead form ============ */
const form = $('#leadForm');
function setErr(input, msg) { const f = input.closest('.fld'); f.classList.toggle('has-error', !!msg); $('.err', f).textContent = msg || ''; }
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  if (fd.get('company')) return; // bot trap
  const name = String(fd.get('name') || '').trim();
  const phone = String(fd.get('phone') || '').replace(/[^\d+]/g, '');
  let ok = true;
  if (name.length < 2) { setErr($('#f-name'), 'Please enter your name.'); ok = false; } else setErr($('#f-name'));
  const digits = phone.replace(/^\+?91/, '');
  if (!/^[6-9]\d{9}$/.test(digits)) { setErr($('#f-phone'), 'Enter a 10-digit Indian mobile number.'); ok = false; } else setErr($('#f-phone'));
  if (!ok) { (form.querySelector('.has-error input') || form).focus(); return; }

  const payload = {
    name, phone: `+91${digits}`,
    project_type: fd.get('project_type'), location: fd.get('location'), budget: fd.get('budget'),
    timeline: fd.get('timeline'), message: fd.get('message'),
    page: location.href, referrer: store.get('prime_ref') || document.referrer || '',
    attribution: store.get('prime_attr') || {}, submitted_at: new Date().toISOString()
  };
  const btn = $('#f-submit');
  btn.disabled = true; btn.style.opacity = 0.7;
  let sent = false;
  if (CFG.forms && CFG.forms.endpoint) {
    try {
      await fetch(CFG.forms.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
      sent = true;
    } catch (err) { console.warn('Lead endpoint failed', err); }
  }
  track('generate_lead', { project_type: payload.project_type, budget: payload.budget, lead_source: payload.attribution.utm_source || 'direct' });

  const waText = `Hi Prime Construction, I'm ${name}. I'm looking for: ${payload.project_type}${payload.location ? ` at ${payload.location}` : ''}${payload.budget ? `, budget ${payload.budget}` : ''}. ${payload.message || ''}`.trim();
  $('#doneWa').href = `https://wa.me/${BIZ.whatsapp}?text=${encodeURIComponent(waText)}`;
  $('#doneTitle').textContent = `Thank you, ${name.split(' ')[0]}.`;
  $('#doneText').textContent = `We'll call you on +91 ${digits.replace(/(\d{5})(\d{5})/, '$1 $2')} within one working day. For a faster reply, continue on WhatsApp.`;
  $('#donePreview').hidden = sent || !!(CFG.forms && CFG.forms.endpoint);
  const done = $('#formDone');
  done.hidden = false;
  if (hasGSAP && !reduced) gsap.from(done, { clipPath: 'inset(100% 0 0 0 round 18px)', duration: 0.8, ease: 'power4.inOut' });
  btn.disabled = false; btn.style.opacity = '';
});

/* keep ScrollTrigger in sync once fonts land */
if (document.fonts && hasGSAP) document.fonts.ready.then(() => ScrollTrigger.refresh());
