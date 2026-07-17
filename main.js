import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { fetchWorks, insertWork, updateWork, deleteWork, fetchSettings, saveSettings } from './supabase.js';
gsap.registerPlugin(ScrollTrigger);

window.W = [];
window.vIdx = 0;
window.vBusy = false;
let W = window.W, vIdx = window.vIdx, vBusy = window.vBusy;

async function loadWorks() {
  try {
    const data = await fetchWorks();
    window.W = data;
    W = window.W;
    renderAll();
    renderAW();
  } catch (err) {
    console.error("Failed to load works:", err);
  }
}

async function loadSettings() {
  try {
    const s = await fetchSettings();
    if (s) {
      document.getElementById('sN').value = s.artistName || '';
      document.getElementById('sS').value = s.subtitle || '';
      document.getElementById('sAH').value = s.aboutHeading || '';
      document.getElementById('sAT').value = s.aboutText || '';
      document.getElementById('sI').value = s.instagramUrl || '';
      if (s.colors) {
        ['B', 'F', 'A', 'O'].forEach(k => {
          const map = { B: 'bg', F: 'fg', A: 'accent', O: 'orb' };
          const val = s.colors[map[k]];
          if (val) {
            const p = document.getElementById('c' + k);
            const t = document.getElementById('c' + k + 't');
            if (p) p.value = val;
            if (t) t.value = val;
          }
        });
      }
      if (s.noise !== undefined) {
        document.getElementById('cN').value = s.noise;
        document.getElementById('cNt').textContent = s.noise;
      }
      // Apply loaded settings to the visible page (mirrors save handler)
      applySettings(s);
    }
  } catch (err) {
    console.error('Failed to load settings:', err);
  }
}

function applySettings(s) {
  if (s.artistName) {
    document.getElementById('hT').textContent = s.artistName;
    document.getElementById('nLogo').textContent = s.artistName;
    document.getElementById('ftC').textContent = `\u00A9 ${s.artistName} ${new Date().getFullYear()}`;
  }
  if (s.subtitle) document.getElementById('hS').innerHTML = s.subtitle.replace(/·/g, '&middot;');
  if (s.aboutHeading) document.getElementById('aH').innerHTML = s.aboutHeading.replace(/\n/g, '<br>');
  if (s.aboutText) document.getElementById('aT').textContent = s.aboutText;
  if (s.instagramUrl) document.getElementById('cL').href = s.instagramUrl;
  if (s.colors) {
    const { bg, fg, accent, orb } = s.colors;
    if (bg) { document.documentElement.style.setProperty('--bg', bg); document.body.style.background = bg; }
    if (fg) document.documentElement.style.setProperty('--fg', fg);
    if (accent) document.documentElement.style.setProperty('--accent', accent);
    const applyShader = () => {
      if (!window.shaderMat) return false;
      if (s.noise !== undefined) window.shaderMat.uniforms.uNoiseVal.value = s.noise;
      if (bg) window.shaderMat.uniforms.uBgColor.value.set(bg);
      if (orb) window.shaderMat.uniforms.uLightColor.value.set(orb);
      return true;
    };
    if (!applyShader()) setTimeout(applyShader, 500);
  }
}

loadWorks();
loadSettings();



/* ═══ LOADER ═══ */
addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader').classList.add('out'), 400);

  // Delay hero stagger animations to let the loader fade out first
  setTimeout(() => {
    document.body.classList.add('loaded');
  }, 700);
});
// fallback if load event takes too long
setTimeout(() => {
  document.getElementById('loader').classList.add('out');
  document.body.classList.add('loaded');
}, 4000);

/* ═══ CURSOR ═══ */
const cd = document.getElementById('cd'), cr_ = document.getElementById('cr');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  cd.style.left = mx - 2.5 + 'px'; cd.style.top = my - 2.5 + 'px'
});
!function a() {
  rx += (mx - rx) * .1; ry += (my - ry) * .1;
  cr_.style.left = rx - 20 + 'px'; cr_.style.top = ry - 20 + 'px'; requestAnimationFrame(a)
}();
function bindC() {
  document.querySelectorAll('.h-card-inner,.v-item,a,button').forEach(el => {
    el.addEventListener('mouseenter', () => cr_.classList.add('big'));
    el.addEventListener('mouseleave', () => cr_.classList.remove('big'))
  })
}

/* ═══ SERIES FILTER ═══ */
let activeSeries = 'all';
document.getElementById('seriesBar').addEventListener('click', e => {
  const btn = e.target.closest('.sb-btn');
  if (!btn) return;
  activeSeries = btn.dataset.series;
  document.querySelectorAll('.sb-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderAll();
});

/* ═══ GALLERY RENDER ═══ */
const cardSizes = [
  { w: 'clamp(280px,28vw,420px)', h: 'clamp(350px,38vw,520px)' },
  { w: 'clamp(220px,22vw,320px)', h: 'clamp(280px,28vw,400px)' },
  { w: 'clamp(300px,30vw,450px)', h: 'clamp(240px,24vw,350px)' },
  { w: 'clamp(250px,25vw,380px)', h: 'clamp(340px,34vw,480px)' },
  { w: 'clamp(200px,20vw,300px)', h: 'clamp(300px,30vw,440px)' },
];

function renderAll() {
  const vis = W.filter(w => w.visible && (activeSeries === 'all' || w.series === activeSeries));
  const hTrack = document.getElementById('hTrack'); hTrack.innerHTML = '';
  const hCount = Math.min(vis.length, 5);
  for (let i = 0; i < hCount; i++) {
    const w = vis[i], sz = cardSizes[i % cardSizes.length];
    const card = document.createElement('div'); card.className = 'h-card';
    card.dataset.side = (i % 2 === 0 ? 'left' : 'right');
    card.style.width = sz.w; card.style.height = sz.h; card.style.transitionDelay = `${i * 90}ms`;
    card.innerHTML = `<div class="h-card-inner" data-wid="${w.id}">
      <img src="${w.src}" alt="${w.title}">
      <div class="h-title-wrapper">
        <span class="h-title-main">${w.title}</span>
        <span class="h-title-sub">${w.idx}</span>
      </div>
    </div>`;
    card.querySelector('.h-card-inner').addEventListener('click', () => openV(w.id));
    const inner = card.querySelector('.h-card-inner');
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      inner.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => { inner.style.transform = '' });
    hTrack.appendChild(card);
  }
  const vGrid = document.getElementById('vGrid'); vGrid.innerHTML = '';
  for (let i = hCount; i < vis.length; i++) {
    const w = vis[i]; const item = document.createElement('div'); item.className = 'v-item rv'; item.dataset.side = ((i - hCount) % 2 === 0 ? 'left' : 'right');
    item.innerHTML = `<img src="${w.src}" alt="${w.title}">
      <div class="v-label"><span>${w.title}</span><small>${w.idx}</small></div><div class="v-line"></div>`;
    item.addEventListener('click', () => openV(w.id)); vGrid.appendChild(item);
  }
  observeRv();
  bindC();
  initDiagonalScroll();
}
// DO NOT call renderAll() synchronously — it's called by loadWorks() after API data arrives.

function initDiagonalScroll() {
  ScrollTrigger.getAll().forEach(st => st.kill());

  // Asymmetric diagonal scroll — staggered parallax with varying depth per card
  document.querySelectorAll('.h-card').forEach((card, i) => {
    const side = card.dataset.side === 'left' ? -1 : 1;
    const depth = 0.8 + (i % 3) * 0.3; // vary intensity per card
    gsap.set(card, { opacity: 0, x: side * 220 * depth, y: 120 * depth, rotation: side * (4 + i % 3 * 2), scale: 0.85 });
    gsap.to(card, {
      opacity: 1, x: 0, y: 0, rotation: 0, scale: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 98%',
        end: 'top 30%',
        scrub: 0.8 + (i % 3) * 0.5
      }
    });
    // Subtle continuous parallax drift while in view
    gsap.to(card, {
      y: side * -30 * depth,
      ease: 'none',
      scrollTrigger: {
        trigger: card,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  // Vertical grid — asymmetric entry with stagger
  document.querySelectorAll('.v-item').forEach((item, i) => {
    const side = item.dataset.side === 'left' ? -1 : 1;
    const depth = 0.7 + (i % 4) * 0.2;
    gsap.set(item, { opacity: 0, x: side * 160 * depth, y: 80 * depth, rotation: side * (2 + i % 2 * 2) });
    gsap.to(item, {
      opacity: 1, x: 0, y: 0, rotation: 0,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 96%',
        end: 'top 35%',
        scrub: 0.6 + (i % 3) * 0.4
      }
    });
  });
}

function observeRv() {
  const obs = new IntersectionObserver(en => {
    en.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vis'); obs.unobserve(e.target) }
    })
  }, { threshold: .1 });
  document.querySelectorAll('.rv:not(.vis)').forEach(el => obs.observe(el));
}
observeRv();

/* ═══ VIEWER — WebGL displacement transitions ═══ */
const viewer = document.getElementById('viewer'), vS = document.getElementById('vS');
function getV() { return W.filter(w => w.visible && (activeSeries === 'all' || w.series === activeSeries)) }

/* displacement shader — wave crossfade between two textures */
const DISP_V = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const DISP_F = [
  'uniform sampler2D uTex1,uTex2;uniform float uProgress,uDir;varying vec2 vUv;',
  'void main(){',
  '  float w=sin(vUv.y*3.14159+uProgress*3.14159)*0.12;',
  '  vec2 u1=vUv+vec2(w*uProgress*uDir,0.);',
  '  vec2 u2=vUv-vec2(w*(1.0-uProgress)*uDir,0.);',
  '  gl_FragColor=mix(texture2D(uTex1,u1),texture2D(uTex2,u2),uProgress);',
  '}'
].join('\n');

let glScene, glCam, glRenderer, glMat, glRaf;

function initViewerGL() {
  if (glScene) return;
  glScene = new THREE.Scene();
  glCam = new THREE.OrthographicCamera(-.5, .5, .5, -.5, .1, 10);
  glCam.position.z = 1;
  glRenderer = new THREE.WebGLRenderer({ alpha: true });
  glRenderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  glRenderer.domElement.className = 'v-canvas';
  glMat = new THREE.ShaderMaterial({
    uniforms: { uTex1: { value: null }, uTex2: { value: null }, uProgress: { value: 0 }, uDir: { value: 1 } },
    vertexShader: DISP_V, fragmentShader: DISP_F, transparent: true
  });
  glScene.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glMat));
}

const texLoad = new THREE.TextureLoader();
function loadTex(src) { return new Promise(ok => texLoad.load(src, t => { t.minFilter = t.magFilter = THREE.LinearFilter; ok(t) })) }

function clearStage() { while (vS.firstChild) vS.removeChild(vS.firstChild) }
function sizeGL() { if (glRenderer) glRenderer.setSize(vS.clientWidth, vS.clientHeight) }
function renderLoop() { glRenderer.render(glScene, glCam); glRaf = requestAnimationFrame(renderLoop) }

function openV(wid) {
  const vis = getV(); vIdx = vis.findIndex(w => w.id === wid); if (vIdx < 0) return;
  initViewerGL(); clearStage();
  vS.appendChild(glRenderer.domElement);
  sizeGL();
  glMat.uniforms.uProgress.value = 0;
  viewer.classList.remove('closing'); viewer.classList.add('open');
  document.body.style.overflow = 'hidden';
  loadTex(vis[vIdx].src).then(tex => {
    glMat.uniforms.uTex1.value = tex;
    glMat.uniforms.uTex2.value = tex;
    renderLoop();
  });
  updVI();
}
function updVI() {
  const vis = getV(), w = vis[vIdx];
  document.getElementById('vT').textContent = w.title;
  document.getElementById('vC').textContent = String(vIdx + 1).padStart(2, '0') + ' / ' + String(vis.length).padStart(2, '0');
}
function navV(d) {
  if (vBusy) return; vBusy = true;
  const vis = getV();
  vIdx = (vIdx + d + vis.length) % vis.length;
  glMat.uniforms.uDir.value = d;
  glMat.uniforms.uProgress.value = 0;
  loadTex(vis[vIdx].src).then(tex => {
    glMat.uniforms.uTex2.value = tex;
    gsap.to(glMat.uniforms.uProgress, {
      value: 1, duration: .9, ease: 'power2.inOut',
      onComplete() { glMat.uniforms.uTex1.value = tex; glMat.uniforms.uProgress.value = 0; vBusy = false }
    });
  });
  updVI();
}
function closeV() {
  if (glRaf) cancelAnimationFrame(glRaf);
  if (!glRenderer) return;
  gsap.to(glRenderer.domElement, { opacity: 0, duration: .5, onComplete() {
    viewer.classList.add('closing'); viewer.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { clearStage(); if (glRenderer) glRenderer.domElement.style.opacity = '' }, 700);
  }});
}
window.addEventListener('resize', () => { if (viewer.classList.contains('open')) sizeGL() });

document.getElementById('vX').addEventListener('click', closeV);
viewer.addEventListener('click', e => { if (e.target === viewer || e.target === vS) closeV() });
document.getElementById('vP').addEventListener('click', e => { e.stopPropagation(); navV(-1) });
document.getElementById('vN').addEventListener('click', e => { e.stopPropagation(); navV(1) });
document.addEventListener('keydown', e => {
  if (!viewer.classList.contains('open')) return;
  if (e.key === 'Escape') closeV(); if (e.key === 'ArrowLeft') navV(-1); if (e.key === 'ArrowRight') navV(1)
});
let tx = 0;
viewer.addEventListener('touchstart', e => { tx = e.touches[0].clientX }, { passive: true });
viewer.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) navV(d > 0 ? -1 : 1) });

/* ═══ TOAST ═══ */
function toast(m) {
  const t = document.getElementById('toast'); t.textContent = m;
  t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200)
}

/* ═══════════════════════════════════════════════
   ADMIN — SECRET ENTRY
   
   How to enter admin panel:
   1) Add #secret-admin to URL → site.com/#secret-admin
   2) Triple-click the © copyright text in footer
   
   No visible buttons or links for visitors.
   ═══════════════════════════════════════════════ */
const adm = document.getElementById('adm');

// Entry method 1: hash in URL
function checkAdmHash() {
  if (location.hash === '#secret-admin') {
    adm.classList.add('open'); renderAW();
    history.replaceState(null, '', location.pathname);
  }
}
checkAdmHash();
addEventListener('hashchange', checkAdmHash);

// Entry method 2: triple-click on copyright
let ftClk = 0, ftTm = null;
document.getElementById('ftC').addEventListener('click', () => {
  ftClk++;
  if (ftClk >= 3) { ftClk = 0; clearTimeout(ftTm); adm.classList.add('open'); renderAW(); return }
  clearTimeout(ftTm); ftTm = setTimeout(() => { ftClk = 0 }, 700);
});

document.getElementById('admX').addEventListener('click', () => adm.classList.remove('open'));

function renderAW() {
  const g = document.getElementById('awG'); g.innerHTML = '';
  W.forEach(w => {
    const c = document.createElement('div'); c.className = 'awc' + (w.visible ? '' : ' hid');
    c.innerHTML = `<img src="${w.src}" alt="${w.title}"><div class="awc-b"><div class="awc-t">${w.title}</div><div class="awc-i">${w.idx}</div><div class="awc-btns">
      <button class="btn btn-g we" data-id="${w.id}">Edit</button>
      <button class="btn btn-g wt" data-id="${w.id}">${w.visible ? 'Hide' : 'Show'}</button>
      <button class="btn btn-d wd" data-id="${w.id}">Del</button></div></div>`;
    g.appendChild(c)
  });
  const a = document.createElement('div'); a.className = 'awa';
  a.innerHTML = '<span class="pl">+</span><span>Add Work</span>';
  a.addEventListener('click', addW); g.appendChild(a);
  g.querySelectorAll('.we').forEach(b => b.addEventListener('click', () => openE(b.dataset.id)));
  g.querySelectorAll('.wt').forEach(b => b.addEventListener('click', async () => {
    const w = W.find(x => x.id === b.dataset.id);
    if (w) {
      w.visible = !w.visible;
      renderAW(); renderAll(); toast(w.visible ? 'Shown' : 'Hidden');
    }
  }));
  g.querySelectorAll('.wd').forEach(b => b.addEventListener('click', async () => {
    if (confirm('Delete?')) {
      const wid = b.dataset.id;
      try { await deleteWork(wid); } catch (e) { console.error(e); }
      W = W.filter(x => x.id !== wid);
      window.W = W;
      renderAW(); renderAll(); toast('Deleted');
    }
  }));
}
let eId = null; const emB = document.getElementById('emB');
function openE(id) {
  eId = id; const w = W.find(x => x.id === id); if (!w) return;
  document.getElementById('eT').value = w.title; document.getElementById('eI').value = w.idx;
  document.getElementById('eSr').value = w.series || '';
  emB.classList.add('open')
}
document.getElementById('eC').addEventListener('click', () => emB.classList.remove('open'));
document.getElementById('eS').addEventListener('click', async () => {
  const w = W.find(x => x.id === eId);
  if (w) {
    w.title = document.getElementById('eT').value;
    w.idx = document.getElementById('eI').value;
    w.series = document.getElementById('eSr').value;
    await updateWork(eId, { title: w.title, idx: w.idx, series: w.series });
    renderAW(); renderAll(); toast('Updated');
  }
  emB.classList.remove('open');
});
function addW() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      const newWork = { src: r.result, title: 'Untitled', idx: String(W.length + 1).padStart(3, '0'), series: '' };
      const saved = await insertWork(newWork);
      W.push({ ...saved, visible: true });
      window.W = W;
      renderAW(); renderAll(); toast('Added');
    };
    r.readAsDataURL(f);
  });
  i.click();
}

document.getElementById('sSv').addEventListener('click', async () => {
  const settings = {
    artistName: document.getElementById('sN').value,
    subtitle: document.getElementById('sS').value,
    aboutHeading: document.getElementById('sAH').value,
    aboutText: document.getElementById('sAT').value,
    instagramUrl: document.getElementById('sI').value,
    colors: {
      bg: document.getElementById('cBt').value,
      fg: document.getElementById('cFt').value,
      accent: document.getElementById('cAt').value,
      orb: document.getElementById('cOt').value
    },
    noise: parseFloat(document.getElementById('cN').value)
  };
  applySettings(settings);
  try {
    await saveSettings(settings);
    toast('Settings saved');
  } catch (err) {
    console.error('Failed to save settings:', err);
    toast('Save failed — check console');
  }
});
['B', 'F', 'A', 'O'].forEach(k => {
  const p = document.getElementById('c' + k), t = document.getElementById('c' + k + 't');
  p.addEventListener('input', () => { t.value = p.value });
  t.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(t.value)) p.value = t.value })
});
const cN = document.getElementById('cN'), cNt = document.getElementById('cNt');
cN.addEventListener('input', () => cNt.textContent = cN.value);

document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault(); const t = document.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth' })
  })
});

const navEl = document.querySelector('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 100) {
    navEl.classList.add('scrolled');
  } else {
    navEl.classList.remove('scrolled');
  }
}, { passive: true });



(function () {
  /* ─── Renderer ─────────────────────────────────────────── */
  const container = document.getElementById('neon-bg');
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  container.appendChild(renderer.domElement);
  Object.assign(renderer.domElement.style, {
    position: 'absolute', inset: '0', width: '100%', height: '100%'
  });

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geo = new THREE.PlaneGeometry(2, 2);

  /* ─── GLSL Fragment Shader ──────────────────────────────── */
  const vert = `varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position,1.0);}`;

  const frag = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2  uRes;
  uniform vec2  uMouse;
  uniform float uNoiseVal;
  uniform vec3  uBgColor;
  uniform vec3  uLightColor;

  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
  vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
  vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.7928429140016-0.8537347209531*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;
    vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.xxx*2.;vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
    float n_=1./7.; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.;
    vec4 sh=-step(h,vec4(0.));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
    m=m*m; return 105.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  float fbm(vec3 p){
    return snoise(p)*.52 + snoise(p*2.03+vec3(3.1,0.4,1.7))*.26 + snoise(p*4.15-vec3(0.3,2.1,0.8))*.13 + snoise(p*8.2+vec3(1.4,3.2,0.5))*.06;
  }

  void main(){
    vec2 uv=vUv;
    vec2 p=uv*2.-1.;
    p.x*=uRes.x/uRes.y;

    vec2 m=uMouse*2.-1.;
    m.x*=uRes.x/uRes.y;
    float md=length(p-m);
    vec2 mdir=md>0.?normalize(p-m):vec2(0.);
    float pull=exp(-md*1.7)*0.30;
    p-=mdir*pull;

    float t=uTime*.10;
    vec2 q=p-vec2(0.02,0.02);
    float a=atan(q.y,q.x);
    float r=length(q);
    float n=fbm(vec3(q*1.15,t));

    float contour = 0.55
      + sin(a+0.55)*0.11
      + cos(a*2.25-0.8)*0.08
      + sin(a*4.8+t*0.35)*0.04
      + n*0.25;

    float mask = smoothstep(contour+0.22, contour-0.015, r);
    float halo = smoothstep(contour+0.52, contour+0.02, r) * 0.45;

    vec3 bg     = uBgColor;
    vec3 light  = uLightColor;
    vec3 silver = light * 1.2;
    vec3 dark   = mix(bg, light, 0.15);
    vec3 shadow = mix(bg, light, 0.1);

    float topGlow = smoothstep(0.72,-0.76,q.y + q.x*0.25 + n*0.35);
    float sideMix = smoothstep(-0.9,0.9,q.x + n*0.22);
    float lowShad = smoothstep(-0.15,1.05,-q.x*0.48 + q.y*0.82 + n*0.25);

    vec3 orb = mix(dark, silver, sideMix);
    orb = mix(orb, light, topGlow*.95);
    orb = mix(orb, shadow, lowShad*.48);
    
    // Add strong bright core
    float core = smoothstep(0.4, 0.0, r);
    orb += vec3(0.5) * core;

    // Add deep vortex at mouse
    float vortex = smoothstep(0.01, 0.25, md);
    orb = mix(vec3(0.0), orb, vortex * 0.9 + 0.1);

    vec3 final = mix(bg, orb, mask);
    final += vec3(0.22) * halo;

    float grain = fract(sin(dot(uv + fract(uTime*.55), vec2(127.1,311.7)))*43758.5453);
    final += (grain-.5)*uNoiseVal;

    gl_FragColor = vec4(clamp(final,0.,1.),1.0);
  }`;

  const mat = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag,
    uniforms: {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(innerWidth, innerHeight) },
      uMouse: { value: new THREE.Vector2(.5, .5) },
      uNoiseVal: { value: parseFloat(document.getElementById('cN') ? document.getElementById('cN').value : 0.18) },
      uBgColor: { value: new THREE.Color(document.getElementById('cBt') ? document.getElementById('cBt').value : 0x060606) },
      uLightColor: { value: new THREE.Color(document.getElementById('cOt') ? document.getElementById('cOt').value : 0xe8e4df) }
    }
  });
  window.shaderMat = mat;

  scene.add(new THREE.Mesh(geo, mat));

  window.addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight);
    mat.uniforms.uRes.value.set(innerWidth, innerHeight);
  });

  /* ─── Smooth mouse ──────────────────────────────────────── */
  const tMouse = new THREE.Vector2(.5, .5);
  window.addEventListener('mousemove', e => {
    tMouse.x = e.clientX / innerWidth;
    tMouse.y = 1 - (e.clientY / innerHeight);
  });
  window.addEventListener('touchmove', e => {
    if (e.touches[0]) {
      tMouse.x = e.touches[0].clientX / innerWidth;
      tMouse.y = 1 - (e.touches[0].clientY / innerHeight);
    }
  }, { passive: true });

  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    mat.uniforms.uTime.value = clock.getElapsedTime();
    mat.uniforms.uMouse.value.lerp(tMouse, .07);
    renderer.render(scene, camera);
  })();

  /* ─── Scroll darkening and Parallax ──────────────────────── */
  const darkEl = document.getElementById('gDark');
  let rafPending = false;
  function updateDark() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    darkEl.style.opacity = (Math.min(scrollY / max, 1) * 0.94).toFixed(3);

    // Parallax the background container
    container.style.transform = `translateY(${scrollY * -0.25}px)`;
    rafPending = false;
  }
  window.addEventListener('scroll', () => {
    if (!rafPending) { rafPending = true; requestAnimationFrame(updateDark); }
  }, { passive: true });
  updateDark();
})();