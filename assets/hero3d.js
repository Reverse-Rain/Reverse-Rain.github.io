// Hero 3D: the red brand mark from the portrait, extruded in glossy 3D, with code / app windows
// orbiting it like a carousel. Transparent background so the page theme shows through.
// Usage: <canvas class="hero3d" data-set="home|apps|ai|os|games"></canvas>
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.querySelector('canvas.hero3d');
const SET = canvas?.dataset.set || 'home';
const MOBILE = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MONO = '"Geist Mono", ui-monospace, Menlo, Consolas, monospace';
const SANS = 'Geist, -apple-system, "Segoe UI", Roboto, sans-serif';
const ACCENT = '#ff4b36';

// ---------- panel drawing (portfolio palette) ----------
const C = { kw: '#ff6a55', fn: '#f1efe9', str: '#d9b88a', num: '#e8956b', com: '#5d5b56', typ: '#efe3c8', tag: '#ff8a78', txt: '#a8a69f', ok: '#3ccf74', prompt: ACCENT };
const KW = new Set(['from', 'import', 'as', 'def', 'async', 'await', 'return', 'for', 'in', 'try', 'except', 'raise', 'class', 'self', 'if', 'else', 'export', 'function', 'const', 'let', 'new', 'None', 'True', 'False']);
function tokenize(line) {
  const out = [], re = /(#.*$|\/\/.*$)|("[^"]*"|'[^']*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|(@\w+)|(<\/?[A-Z][\w.]*|\/?>)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(\s+)|(.)/g;
  let m;
  while ((m = re.exec(line))) {
    if (m[1]) out.push([m[1], C.com]); else if (m[2]) out.push([m[2], C.str]); else if (m[3]) out.push([m[3], C.num]);
    else if (m[4]) out.push([m[4], C.typ]); else if (m[5]) out.push([m[5], C.tag]);
    else if (m[6]) out.push([m[6], KW.has(m[6]) ? C.kw : C.fn]);
    else if (m[7]) out.push([m[7], KW.has(m[7]) ? C.kw : (/^[A-Z]/.test(m[7]) ? C.typ : C.txt)]);
    else out.push([m[0], C.txt]);
  }
  return out;
}
const SNIP = {
  py: { title: 'assistant/fallback.py', code: `from fastapi import FastAPI
from .llm import anthropic, groq, cerebras, openrouter, ollama

PROVIDERS = [anthropic, groq, cerebras, openrouter, ollama]

async def complete(prompt: str) -> str:
    for provider in PROVIDERS:
        try:
            return await provider.chat(prompt, timeout=20)
        except ProviderError:
            log.warning("fallback", provider=provider.name)
    raise AllProvidersDown()` },
  tsx: { title: 'web/src/CaseList.tsx', code: `export function CaseList() {
  const { data } = useQuery({ queryKey: ['cases'], queryFn: api.cases.list });
  return (
    <Table>
      {data?.map((c) => (
        <Row key={c.id} status={c.status}>
          <Cell>{c.title}</Cell>
          <Badge tone={tone(c.status)}>{c.status}</Badge>
        </Row>
      ))}
    </Table>
  );
}` },
  lib: { title: 'latteone/linear.py', code: `import numpy as np

class LinearRegression:
    def fit(self, X, y):
        X = np.c_[np.ones(len(X)), X]
        self.w = np.linalg.pinv(X) @ y
        return self

    def predict(self, X):
        return np.c_[np.ones(len(X)), X] @ self.w` },
  json: { title: 'mobile/app.json', code: `{
  "name": "family-network",
  "platforms": ["ios", "android"],
  "updates": { "enabled": true },
  "features": ["tree", "notices", "map"]
}` },
  term: { title: 'zsh', term: true, code: `$ pip install latteOne
Successfully installed latteOne
$ pytest -q
.................................... [100%]
$ npx eas build --platform android
✔ Build finished
$ git push origin main
✔ Deployed` },
};
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function chrome(g, W, H, title) {
  g.clearRect(0, 0, W, H);
  rr(g, 2, 2, W - 4, H - 4, 22); g.fillStyle = '#141413'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.12)'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(2, 54, W - 4, 1.5);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.beginPath(); g.arc(32 + i * 24, 28, 7.5, 0, 7); g.fillStyle = c; g.fill(); });
  g.font = `500 21px ${MONO}`; g.fillStyle = '#706e68'; g.textAlign = 'center'; g.fillText(title, W / 2, 35); g.textAlign = 'left';
}

function makePanel(kind, opt = {}) {
  const W = kind === 'phone' ? 480 : (kind === 'tile' ? 512 : 1024);
  const aspect = kind === 'phone' ? 2.05 : (kind === 'tile' ? 1 : .64);
  const H = Math.round(W * aspect);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const w = kind === 'phone' ? 1.15 : (kind === 'tile' ? 1.5 : 2.5), h = w * aspect;
  const grp = new THREE.Group();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w * .985, h * .985), new THREE.MeshStandardMaterial({ color: '#121211', roughness: .95, metalness: 0 }));
  back.rotation.y = Math.PI; back.position.z = -.005;
  grp.add(front, back);
  const snip = SNIP[opt.snip];
  const lines = snip ? snip.code.split('\n').map(tokenize) : [];
  const total = lines.reduce((n, l) => n + l.reduce((k, t) => k + t[0].length, 0) + 1, 0);
  const speed = opt.speed || 34, phase = (total / speed) * (.5 + Math.random() * .45);
  let last = -1, lastT = -9;

  const draw = {
    code(t) {
      const cycle = total / speed + 4, tt = REDUCE ? cycle : (t + phase) % cycle, budget = Math.min(total, Math.floor(tt * speed));
      const key = budget + (Math.floor(t * 2) % 2 ? .5 : 0); if (key === last) return false; last = key;
      chrome(g, W, H, snip.title);
      const fs = 25, lh = 37, x0 = snip.term ? 32 : 74;
      g.font = `400 ${fs}px ${MONO}`;
      let left = budget, y = 98, cx = x0, cy = y;
      for (let i = 0; i < lines.length && y < H - 12; i++) {
        if (!snip.term) { g.fillStyle = '#3a3936'; g.textAlign = 'right'; g.fillText(String(i + 1), 50, y); g.textAlign = 'left'; }
        let x = x0;
        for (const [txt, col] of lines[i]) {
          if (left <= 0) break;
          const part = txt.slice(0, left); left -= part.length;
          let c = col;
          if (snip.term) c = txt.startsWith('$') ? C.prompt : (/^(✔|Successfully|\.)/.test(txt) ? C.ok : '#d8d5cd');
          g.fillStyle = c; g.fillText(part, x, y); x += g.measureText(part).width;
        }
        cx = x; cy = y; if (left <= 0) break; left -= 1; y += lh;
      }
      if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = ACCENT; g.fillRect(cx + 3, cy - 21, 13, 27); }
      return true;
    },
    dash(t) {
      if (t - lastT < .2) return false; lastT = t;
      chrome(g, W, H, 'app / analytics');
      g.font = `600 30px ${SANS}`; g.fillStyle = '#f1efe9'; g.fillText('Overview', 34, 104);
      [['Open quotes', '128'], ['Proposals', '46'], ['Tasks today', '19']].forEach(([l, v], i) => {
        const x = 34 + i * 322, ww = 300; rr(g, x, 128, ww, 100, 14); g.fillStyle = 'rgba(255,255,255,.045)'; g.fill();
        g.font = `500 18px ${SANS}`; g.fillStyle = '#706e68'; g.fillText(l, x + 18, 162);
        g.font = `600 38px ${SANS}`; g.fillStyle = i === 0 ? ACCENT : '#f1efe9'; g.fillText(v, x + 18, 210);
      });
      const cx = 34, cy = 252, cw = W - 68, ch = H - cy - 30; rr(g, cx, cy, cw, ch, 14); g.fillStyle = 'rgba(255,255,255,.03)'; g.fill();
      for (let i = 0; i < 16; i++) {
        const v = .3 + .55 * (.5 + .5 * Math.sin(i * .9 + t * 1.1)) * (.6 + .4 * Math.sin(i * 2.3));
        const bw = cw / 16 * .5, bx = cx + 22 + i * (cw - 44) / 16, bh = (ch - 50) * v;
        rr(g, bx, cy + ch - 18 - bh, bw, bh, 5); g.fillStyle = i % 5 === 3 ? ACCENT : 'rgba(241,239,233,.28)'; g.fill();
      }
      return true;
    },
    phone(t) {
      if (t - lastT < .1) return false; lastT = t;
      g.clearRect(0, 0, W, H);
      rr(g, 3, 3, W - 6, H - 6, 56); g.fillStyle = '#0a0a09'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.18)'; g.stroke();
      rr(g, 16, 16, W - 32, H - 32, 44); g.save(); g.clip(); g.fillStyle = '#141413'; g.fillRect(0, 0, W, H);
      rr(g, W / 2 - 50, 28, 100, 26, 13); g.fillStyle = '#000'; g.fill();
      g.font = `600 34px ${SANS}`; g.fillStyle = '#f1efe9'; g.fillText('Cases', 38, 124);
      g.font = `500 18px ${SANS}`; g.fillStyle = '#706e68'; g.fillText('Assigned to you', 38, 152);
      const items = ['Street light repair', 'Water supply request', 'Road damage report', 'Drainage complaint', 'School bus route', 'Park maintenance'];
      const st = [['Open', ACCENT], ['In progress', '#febc2e'], ['Done', '#3ccf74']], off = (t * 24) % (items.length * 100);
      for (let k = 0; k < items.length * 2; k++) {
        const y = 186 + k * 100 - off; if (y < 160 || y > H - 50) continue;
        rr(g, 26, y, W - 52, 84, 16); g.fillStyle = 'rgba(255,255,255,.05)'; g.fill();
        g.font = `500 21px ${SANS}`; g.fillStyle = '#e8e5dd'; g.fillText(items[k % items.length], 48, y + 36);
        const [l, c] = st[k % 3]; g.font = `600 16px ${SANS}`; g.fillStyle = c; g.fillText('● ' + l, 48, y + 64);
      }
      g.restore(); return true;
    },
    chat(t) {
      const tt = REDUCE ? 9 : (t + 5) % 9, step = Math.min(4, Math.floor(tt / 1.6)), key = step * 10 + (Math.floor(t * 3) % 3);
      if (key === last) return false; last = key;
      chrome(g, W, H, 'AI Assistant');
      const msgs = [['me', 'Draft a quote for 40 laptops with 3-year support'], ['ai', 'Done. Quote Q-1042 is ready with three options.'], ['me', 'Send it and remind me on Friday'], ['ai', 'Sent. Follow-up added for Friday, 10:00.']];
      let y = 84; g.font = `400 25px ${SANS}`;
      for (let i = 0; i < step; i++) {
        const [who, text] = msgs[i], me = who === 'me', rows = []; let row = '';
        for (const wd of text.split(' ')) { const tr = row ? row + ' ' + wd : wd; if (g.measureText(tr).width > W * .6) { rows.push(row); row = wd; } else row = tr; }
        rows.push(row);
        const bw = Math.max(...rows.map(r => g.measureText(r).width)) + 36, bh = rows.length * 34 + 22, bx = me ? W - bw - 30 : 30;
        rr(g, bx, y, bw, bh, 18); g.fillStyle = me ? ACCENT : 'rgba(255,255,255,.07)'; g.fill();
        g.fillStyle = me ? '#fff' : '#e8e5dd'; rows.forEach((r, k) => g.fillText(r, bx + 18, y + 37 + k * 34)); y += bh + 16;
      }
      if (step < 4 && step % 2 === 1) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(52 + k * 20, y + 22, 6, 0, 7); g.fillStyle = Math.floor(t * 3) % 3 === k ? '#e8e5dd' : '#4a4945'; g.fill(); }
      return true;
    },
    tile() {
      if (last === 1) return false;
      if (opt.label) {
        last = 1; g.clearRect(0, 0, W, H); rr(g, 6, 6, W - 12, H - 12, 110); g.fillStyle = '#1a1a19'; g.fill();
        g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.16)'; g.stroke();
        g.fillStyle = ACCENT; g.fillRect(70, 70, 64, 8);
        g.font = `italic 400 230px "Instrument Serif", Georgia, serif`; g.fillStyle = '#f1efe9'; g.textAlign = 'center'; g.fillText(opt.label, W / 2, 330);
        g.font = `500 30px ${MONO}`; g.fillStyle = '#706e68'; g.fillText(opt.name.toUpperCase(), W / 2, 430); g.textAlign = 'left';
        return true;
      }
      if (!opt.img || !opt.img.complete || !opt.img.naturalWidth) { g.clearRect(0, 0, W, H); rr(g, 6, 6, W - 12, H - 12, 110); g.fillStyle = '#1a1a19'; g.fill(); return true; }
      last = 1; g.clearRect(0, 0, W, H); g.save(); rr(g, 6, 6, W - 12, H - 12, 110); g.clip(); g.drawImage(opt.img, 6, 6, W - 12, H - 12); g.restore();
      rr(g, 6, 6, W - 12, H - 12, 110); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.18)'; g.stroke();
      return true;
    },
  }[kind];
  draw(0); tex.needsUpdate = true;
  return { grp, w, h, back, update(t) { if (draw(t)) tex.needsUpdate = true; } };
}

// ---------- the brand mark (red square with a comma tail) ----------
function brandMark() {
  const s = new THREE.Shape();
  s.moveTo(-1.2, .55); s.lineTo(1.0, .55); s.lineTo(1.0, -.75);
  s.quadraticCurveTo(1.0, -1.85, -.35, -2.15);
  s.lineTo(-.35, -1.62);
  s.quadraticCurveTo(.22, -1.45, .22, -.9);
  s.lineTo(.22, -.85); s.lineTo(-1.2, -.85); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 8, curveSegments: 48 });
  geo.center();
  const mat = new THREE.MeshPhysicalMaterial({ color: ACCENT, roughness: .26, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.1 });
  return new THREE.Mesh(geo, mat);
}

function start() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return; }
  const DPR = Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2);
  renderer.setPixelRatio(DPR); renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);

  scene.add(new THREE.AmbientLight(0xffffff, .25));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff4b36, 2.2); rim.position.set(-6, 2, -5); scene.add(rim);

  const rig = new THREE.Group(); scene.add(rig);
  const mark = brandMark(); mark.scale.setScalar(1.05); rig.add(mark);

  // Orbiting windows
  const kinds = {
    home: [['code', { snip: 'py' }], ['dash'], ['chat'], ['phone'], ['code', { snip: 'term', speed: 26 }], ['code', { snip: 'tsx' }]],
    apps: [['dash'], ['phone'], ['code', { snip: 'tsx' }], ['code', { snip: 'json' }]],
    ai: [['chat'], ['code', { snip: 'py' }], ['code', { snip: 'term', speed: 26 }], ['dash']],
    os: [['code', { snip: 'term', speed: 26 }], ['code', { snip: 'lib' }], ['code', { snip: 'json' }]],
    games: [...['demolition-crew/icon.png', 'green-crew/icon.png', 'sea-crew/icon.png'].map(src => { const img = new Image(); img.src = src; return ['tile', { img }]; }),
      ['tile', { label: 'SC', name: 'Snow Crew' }], ['tile', { label: 'SB', name: 'Scrapyard Boss' }]],
  }[SET] || [];
  const ring = new THREE.Group(); rig.add(ring);
  const R = SET === 'games' ? 3.1 : 3.5;
  const panels = kinds.map(([k, o], i) => {
    const p = makePanel(k, o || {}), a = i / kinds.length * Math.PI * 2;
    p.a = a; p.y = (i % 2 ? .75 : -.55) + (i % 3 - 1) * .25; p.ph = i * 1.3;
    p.grp.position.set(Math.sin(a) * R, p.y, Math.cos(a) * R);
    p.grp.rotation.y = a; // face outward
    ring.add(p.grp); return p;
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => panels.forEach(p => p.update(-1)));
  if (document.fonts && document.fonts.load) document.fonts.load('italic 40px "Instrument Serif"');

  // Rising particles (a small nod to the ReverseRain name)
  const N = MOBILE ? 140 : 260, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 14; pos[i * 3 + 1] = (Math.random() - .5) * 9; pos[i * 3 + 2] = (Math.random() - .5) * 8 - 1; spd[i] = .15 + Math.random() * .35; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pmat = new THREE.PointsMaterial({ size: .035, color: '#a8a69f', transparent: true, opacity: .55, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(pg, pmat); scene.add(pts);

  const themeColors = () => {
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    pmat.color.set(light ? '#57554f' : '#a8a69f'); pmat.opacity = light ? .4 : .55;
    rim.intensity = light ? 1.2 : 2.2;
    panels.forEach(p => p.back.material.color.set(light ? '#dcd8cf' : '#121211'));
  };
  themeColors();
  new MutationObserver(themeColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Size, visibility, input
  let w = 1, h = 1, visible = true;
  const resize = () => {
    const r = canvas.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < .9 ? 40 : 32; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  let mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  const clock = new THREE.Clock(); let t = 0, spin = 0;
  const loop = () => {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05);
    if (!visible) return;
    t += dt;
    const sc = Math.min(scrollY / Math.max(1, innerHeight), 1.5);
    smx += (mx - smx) * (1 - Math.exp(-dt * 3)); smy += (my - smy) * (1 - Math.exp(-dt * 3));
    spin += dt * (REDUCE ? .04 : .16);
    ring.rotation.y = spin + sc * 1.2;
    panels.forEach(p => { p.grp.position.y = p.y + Math.sin(t * .7 + p.ph) * .12; p.update(t); });
    mark.rotation.y = Math.sin(t * .35) * .5 + smx * .6 - .25;
    mark.rotation.x = Math.sin(t * .27) * .12 + smy * .3;
    mark.position.y = Math.sin(t * .6) * .1;
    rig.rotation.x = .12 + smy * .12; rig.rotation.z = -.04;
    camera.position.set(smx * .8, .9 - smy * .4 + sc * .6, 10.5 + sc * 2.5);
    camera.lookAt(0, -.1, 0);
    const pa = pg.attributes.position.array;
    for (let i = 0; i < N; i++) { pa[i * 3 + 1] += spd[i] * dt * (REDUCE ? .3 : 1); if (pa[i * 3 + 1] > 4.5) pa[i * 3 + 1] = -4.5; }
    pg.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
    if (!canvas.classList.contains('on')) canvas.classList.add('on');
  };
  loop();
}
if (canvas) start();
