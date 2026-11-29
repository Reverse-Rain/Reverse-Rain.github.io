// Hero 3D: the red brand mark from the portrait, extruded in glossy 3D, inside a set of thin chrome
// orbit rings with glowing beads running along them, and a few small floating objects.
// Transparent background so the page theme shows through.
// Usage: <canvas class="hero3d" data-set="home|apps|ai|os|games"></canvas>
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const canvas = document.querySelector('canvas.hero3d');
const SET = canvas?.dataset.set || 'home';
const MOBILE = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ACCENT = '#ff4b36';

// Each page gets its own arrangement of rings: [radius, tiltX, tiltZ, speed, beads]
const RINGS = {
  home: [[2.55, 1.2, .35, .22, 3], [3.15, 1.45, -.5, -.16, 2], [3.75, .95, .9, .12, 2]],
  apps: [[2.6, 1.35, -.25, .2, 2], [3.4, 1.1, .6, -.14, 3]],
  ai: [[2.5, 1.0, .5, .26, 3], [3.0, 1.5, -.7, -.2, 2], [3.5, 1.25, .15, .15, 2], [4.0, .9, -.35, -.1, 1]],
  os: [[2.7, 1.3, .45, .18, 2], [3.5, 1.0, -.55, -.12, 2]],
  games: [[2.6, 1.15, -.4, .22, 3], [3.3, 1.4, .55, -.15, 2], [3.9, 1.0, 0, .1, 2]],
}[SET] || [];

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

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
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

  // ---------- orbit rings with travelling beads ----------
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#d9d6cf', metalness: 1, roughness: .22, envMapIntensity: 1.2 });
  const glowTex = glowTexture(), halos = [];
  const rings = RINGS.map(([R, tx, tz, speed, nb], i) => {
    const grp = new THREE.Group(); grp.rotation.set(tx, 0, tz);
    const torus = new THREE.Mesh(new THREE.TorusGeometry(R, .014, 12, 220), chrome); grp.add(torus);
    const beads = [];
    for (let k = 0; k < nb; k++) {
      const red = (i + k) % 3 === 0;
      const b = new THREE.Mesh(new THREE.SphereGeometry(red ? .075 : .055, 24, 16),
        new THREE.MeshPhysicalMaterial({ color: red ? ACCENT : '#f1efe9', emissive: red ? ACCENT : '#ffffff', emissiveIntensity: red ? .9 : .35, roughness: .2, clearcoat: 1 }));
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: red ? ACCENT : '#ffffff', transparent: true, opacity: red ? .55 : .3, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.scale.setScalar(red ? .55 : .38); halo.userData.o = halo.material.opacity; b.add(halo); halos.push(halo);
      b.userData.a = k / nb * Math.PI * 2 + i; grp.add(b); beads.push(b);
    }
    rig.add(grp);
    return { grp, R, speed, beads, baseZ: tz };
  });

  // ---------- small floating objects ----------
  const glossDark = new THREE.MeshPhysicalMaterial({ color: '#1c1c1b', roughness: .18, metalness: .1, clearcoat: 1, clearcoatRoughness: .08 });
  const floaters = [
    [new THREE.SphereGeometry(.26, 48, 32), chrome, [-3.2, 1.6, .8]],
    [new RoundedBoxGeometry(.5, .5, .5, 6, .1), glossDark, [2.7, 2.0, -.6]],
    [new THREE.IcosahedronGeometry(.32, 0), new THREE.MeshPhysicalMaterial({ color: '#f1efe9', roughness: .3, metalness: 0, clearcoat: 1, flatShading: true }), [2.8, -1.8, .9]],
    [new THREE.TorusGeometry(.24, .08, 24, 64), glossDark, [-2.9, -1.9, -.4]],
    [new THREE.SphereGeometry(.14, 32, 24), new THREE.MeshPhysicalMaterial({ color: ACCENT, roughness: .25, clearcoat: 1 }), [-1.6, 2.6, -1.2]],
  ].map(([geo, mat, p], i) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(...p);
    m.userData = { base: new THREE.Vector3(...p), ph: i * 1.7, rs: (i % 2 ? 1 : -1) * (.3 + i * .08) };
    rig.add(m); return m;
  });

  // ---------- rising particles (a small nod to the ReverseRain name) ----------
  const N = MOBILE ? 140 : 260, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 14; pos[i * 3 + 1] = (Math.random() - .5) * 9; pos[i * 3 + 2] = (Math.random() - .5) * 8 - 1; spd[i] = .15 + Math.random() * .35; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pmat = new THREE.PointsMaterial({ size: .035, color: '#a8a69f', transparent: true, opacity: .55, depthWrite: false, sizeAttenuation: true });
  scene.add(new THREE.Points(pg, pmat));

  const themeColors = () => {
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    pmat.color.set(light ? '#57554f' : '#a8a69f'); pmat.opacity = light ? .4 : .55;
    rim.intensity = light ? 1.2 : 2.2;
    chrome.color.set(light ? '#8f8b82' : '#d9d6cf');
    glossDark.color.set(light ? '#2a2927' : '#1c1c1b');
    halos.forEach(h => { h.material.opacity = h.userData.o * (light ? .25 : 1); });
  };
  themeColors();
  new MutationObserver(themeColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- size, visibility, input ----------
  let visible = true;
  const resize = () => {
    const r = canvas.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < .9 ? 40 : 32; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
  let mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  const clock = new THREE.Clock(); let t = 0;
  const loop = () => {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05);
    if (!visible) return;
    t += dt;
    const k = REDUCE ? .25 : 1;
    const sc = Math.min(scrollY / Math.max(1, innerHeight), 1.5);
    smx += (mx - smx) * (1 - Math.exp(-dt * 3)); smy += (my - smy) * (1 - Math.exp(-dt * 3));

    rings.forEach((r, i) => {
      r.grp.rotation.y += dt * r.speed * k * .6;
      r.grp.rotation.z = r.baseZ + Math.sin(t * .2 + i) * .08 + sc * .3 * (i % 2 ? -1 : 1);
      r.beads.forEach((b, j) => {
        b.userData.a += dt * k * (.5 + .15 * j) * Math.sign(r.speed || 1);
        b.position.set(Math.cos(b.userData.a) * r.R, Math.sin(b.userData.a) * r.R, 0);
      });
    });
    floaters.forEach(m => {
      const u = m.userData;
      m.position.set(u.base.x + smx * .4, u.base.y + Math.sin(t * .7 + u.ph) * .16 - smy * .2, u.base.z);
      m.rotation.x += dt * u.rs * k; m.rotation.y += dt * u.rs * .7 * k;
    });
    mark.rotation.y = Math.sin(t * .35) * .5 + smx * .6 - .25;
    mark.rotation.x = Math.sin(t * .27) * .12 + smy * .3;
    mark.position.y = Math.sin(t * .6) * .1;
    rig.rotation.x = .1 + smy * .12; rig.rotation.y = sc * .5; rig.rotation.z = -.04;
    camera.position.set(smx * .8, .7 - smy * .4 + sc * .6, 11 + sc * 2.5);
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
