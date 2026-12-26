// Launch animation (home page), drawn with WebGL2 on one canvas over the page:
//   1. rain rises on a black screen and eight liquid drops swirl up out of it,
//   2. they lock together into the logo,
//   3. the logo flies to its place in the menu bar,
//   4. its landing opens the page like a ripple.
// Plays when the site is opened or refreshed, not when moving between pages; a click, key or scroll speeds it up.
// If anything is missing (this file, WebGL2, a slow connection) the page simply opens.
(function () {
  var KEY = 'rr-intro', nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}, seen = false;
  try { seen = !!sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (nav.type !== 'reload' && (seen || location.hash)) return;

  var VERT = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes;        // canvas size in canvas pixels
uniform float uPx;        // canvas pixels per screen pixel
uniform int uMode;        // 0 liquid drops, 1 flat logo in flight
uniform vec3 uH[8], uT[8]; // head and tail of each drop
uniform float uR1[8];
uniform float uBlend, uFill, uUnit, uTilt, uGlow, uRain, uRainA, uWave, uWaveA;
uniform vec4 uFly[10];    // flight: x, y, half size, angle at ten moments of one exposure
uniform vec3 uOpen;       // ripple that opens the page: x, y, radius
const vec3 INK = vec3(.945, .937, .914), BG = vec3(.0471, .0471, .0431);

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }

// Rain that rises: three depths of thin streaks, bright at the top
float rain(vec2 q, float far) {
  float a = 0.;
  for (int l = 0; l < 3; l++) {
    float f = float(l), w = mix(26., 74., f / 2.), x = q.x / w + f * 7.3, id = floor(x), r = h1(id + f * 91.);
    if (r > .62) continue;
    float len = mix(300., 900., h1(id * 1.7 + f)), v = mix(.55, 1.5, f / 2.) * mix(.8, 1.25, h1(id * 3.1 + f)),
      y = fract((q.y - uRain * v) / (len * 2.1) + h1(id * 5.3 + f * 3.)),
      head = smoothstep(1., .985, y), tail = pow(max(0., y), 7.), cx = (fract(x) - .5 - (h1(id * 9.1) - .5) * .6) * w,
      wd = mix(.55, 1.25, f / 2.);
    a += head * tail * exp(-cx * cx / (wd * wd)) * mix(.16, .5, f / 2.);
  }
  return a;
}

float drop(vec3 p, vec3 a, vec3 b, float r1, float r2) { // round cone from head to tail
  vec3 ba = b - a; float l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1. / l2;
  vec3 pa = p - a; float y = dot(pa, ba), z = y - l2; vec3 xx = pa * l2 - ba * y;
  float x2 = dot(xx, xx), y2 = y * y * l2, z2 = z * z * l2, k = sign(rr) * rr * rr * x2;
  if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
  if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
  return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

int act[8]; int nAct;
float map(vec3 p) {
  float d = 1e3;
  for (int j = 0; j < nAct; j++) {
    int i = act[j]; float e = drop(p, uH[i], uT[i], uR1[i], .012);
    if (uBlend > .001) { float h = max(uBlend - abs(d - e), 0.) / uBlend; d = min(d, e) - h * h * uBlend * .25; } else d = min(d, e);
  }
  return d;
}

// The room the liquid reflects: a black studio with soft white lights
vec3 room(vec3 d) {
  float c = 0.;
  if (d.y > .02) { vec2 u = d.xz / d.y; c += 2.6 * smoothstep(1.5, .9, abs(u.x + .2)) * smoothstep(.95, .45, abs(u.y - .55)); }
  if (d.x < -.02) { vec2 u = d.yz / -d.x; c += 1.9 * smoothstep(1.6, 1.1, abs(u.x)) * smoothstep(.34, .16, abs(u.y - .35)); }
  if (d.x > .02) { vec2 u = d.yz / d.x; c += .75 * smoothstep(1.3, .5, abs(u.x + .3)) * smoothstep(.6, .2, abs(u.y + .25)); }
  c += .5 * pow(max(0., -d.y), 3.) + .045;
  return vec3(c) * vec3(1., .985, .96);
}

float petal(vec2 p, float half_, float ang) { // flat logo, one petal repeated eight times
  float c = cos(ang), s = sin(ang); p = mat2(c, s, -s, c) * p / half_;
  float a = atan(p.x, p.y); a = mod(a + .3926991, .7853982) - .3926991; p = length(p) * vec2(sin(a), cos(a)); p.x = abs(p.x);
  const float h = .6964, r1 = .001, r2 = .2054; p.y -= .0893; // tip to head
  float b = (r1 - r2) / h, k0 = sqrt(1. - b * b), k = dot(p, vec2(-b, k0));
  float d = k < 0. ? length(p) - r1 : k > k0 * h ? length(p - vec2(0., h)) - r2 : dot(p, vec2(k0, b)) - r1;
  return d * half_;
}

void main() {
  vec2 f = gl_FragCoord.xy / uPx, res = uRes / uPx; // screen pixels, y up
  vec2 q = f - res * .5; float vig = 1.;
  vec3 col = BG; float alpha = 1.;

  float dO = 1e5;
  if (uOpen.z > 0.) dO = length(f - uOpen.xy) - uOpen.z;
  if (dO > -260.) {
    float w = 0.;
    if (uWaveA > .001) { float e = length(vec2(q.x, q.y / max(.25, cos(uTilt)))) - uWave; w = uWaveA * (1.5 * exp(-e * e / 7.) + .4 * exp(-e * e / 260.) + .45 * exp(-(e + 38.) * (e + 38.) / 14.) + .16 * exp(e / 120.) * step(e, 0.)); }
    if (uRainA > .001) col += INK * rain(q, 0.) * (uRainA + w * 1.4);
    col += INK * w * .3;
    if (uGlow > .001) col += INK * uGlow * exp(-length(q) / (uUnit * .9)) * .32;

    if (uMode == 0) {
      const float D = 6.; vec3 ro = vec3(0., 0., D), rd = normalize(vec3(q / uUnit, -D));
      nAct = 0; float t0 = 1e3, t1 = 0., px = 1.3 / (uUnit * uPx);
      for (int i = 0; i < 8; i++) { if (uR1[i] < .004) continue;
        vec3 c = (uH[i] + uT[i]) * .5; float r = length(uH[i] - uT[i]) * .5 + uR1[i] + uBlend * .5 + .02, tc = dot(c - ro, rd), dd = dot(c - ro, c - ro) - tc * tc;
        if (dd < r * r && tc > 0.) { act[nAct++] = i; float h = sqrt(r * r - dd); t0 = min(t0, tc - h); t1 = max(t1, tc + h); } }
      if (nAct > 0) {
        float t = max(t0, .3), best = 1e3, tb = t; bool hit = false;
        for (int i = 0; i < 56; i++) { float d = map(ro + rd * t), e = d / t; if (e < best) { best = e; tb = t; } if (d < .0006 * t) { hit = true; break; } t += d * .96; if (t > t1) break; }
        float cov = hit ? 1. : smoothstep(px / D, 0., best); if (!hit) t = tb;
        if (cov > .004) {
          vec3 p = ro + rd * t; vec2 e = vec2(.0025, -.0025);
          vec3 n = normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
          float nv = clamp(-dot(n, rd), 0., 1.), F = .05 + .95 * pow(1. - nv, 4.);
          vec3 refl = room(reflect(rd, n)), inner = room(normalize(refract(rd, n, .72) * vec3(-1., -1., 1.) + vec3(0., 0., .0)));
          vec3 liq = refl * (.5 + F * .8) + inner * .32 * nv + INK * .5 * pow(1. - nv, 3.);
          liq = liq / (1. + liq * .55) * 1.25;
          float ink = smoothstep(uFill, uFill - .45, length(p.xy));
          vec3 lit = INK * mix(.86 + .2 * clamp(dot(n, normalize(vec3(-.4, .8, .5))), 0., 1.), 1., clamp(uFill - 1.2, 0., 1.));
          liq = mix(liq, min(lit, INK), ink) + INK * .55 * exp(-pow((length(p.xy) - uFill + .2) * 7., 2.)) * step(.01, uFill);
          col = mix(col, liq, cov * smoothstep(9., 5.4, t));
        }
      }
    } else {
      float c = 0.;
      for (int i = 0; i < 10; i++) c += clamp(.5 - petal(f - uFly[i].xy, uFly[i].z, uFly[i].w) * uPx, 0., 1.);
      col = mix(col, INK, c * .1);
    }
    col += (h1(dot(f, vec2(.129, 1.37)) + uRain) - .5) / 255.;
  }

  // The opening ripple: inside it the page shows, on its edge a line of light
  if (uOpen.z > 0.) {
    alpha = clamp(dO * uPx + .5, 0., 1.);
    float fade = smoothstep(1., .25, uOpen.z / length(res)), edge = exp(-abs(dO) / 1.4) * .9 + exp(-max(dO, 0.) / 34.) * .3 * step(0., dO) + exp(-max(-dO, 0.) / 60.) * .12 * step(dO, 0.);
    float e2 = dO + 70. + uOpen.z * .12; edge += exp(-e2 * e2 / 30.) * .22;
    col = col * alpha + INK * edge * fade;
  }
  o = vec4(min(col, vec3(1.)), alpha);
}`;

  // ---------- canvas ----------
  var cv = document.createElement('canvas'), gl = null;
  cv.className = 'intro'; cv.setAttribute('aria-hidden', 'true');
  try { gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { /* not available */ }
  if (!gl) return;
  var prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (s) { var x = gl.createShader(s[0]); gl.shaderSource(x, s[1]); gl.compileShader(x); gl.attachShader(prog, x); });
  gl.bindAttribLocation(prog, 0, 'p'); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['uRes', 'uPx', 'uMode', 'uH', 'uT', 'uR1', 'uBlend', 'uFill', 'uUnit', 'uTilt', 'uGlow', 'uRain', 'uRainA', 'uWave', 'uWaveA', 'uFly', 'uOpen'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  document.body.appendChild(cv);
  window.rrIntroOn = true; // the page's own 3D rests meanwhile
  var show; window.rrIntro = new Promise(function (ok) { show = ok; }); // portfolio.js holds the page's entrance until this resolves

  // ---------- timing (seconds) ----------
  var LOCK = 1.42, GO = LOCK + .4, LAND = GO + .68, OPEN = .9, END = LAND - .08 + OPEN;
  var PI = Math.PI, TURN = PI * 1.25, POW = 2.4, W0 = TURN * POW / (LAND - LOCK); // the spin before the lock runs into the slowing spin after it
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, mix = function (a, b, k) { return a + (b - a) * k; }, sm = function (a, b, x) { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  var io = function (x, p) { x = cl(x); return x < .5 ? Math.pow(2 * x, p) / 2 : 1 - Math.pow(2 - 2 * x, p) / 2; };
  var spin = function (t) { return t < LOCK ? W0 * (t - LOCK) : TURN * (1 - Math.pow(1 - cl((t - LOCK) / (LAND - LOCK)), POW)); };
  var tilt = function (t) { return 1.22 * (1 - io((t - .55) / (LOCK + .22 - .55), 2.6)) - .1 * Math.sin(cl((t - LOCK - .1) / .4) * PI); };

  var W, H, unit, scale = 1, cap = 2.2e6, mark = null;
  function size(full) {
    W = innerWidth; H = innerHeight; var dpr = Math.min(devicePixelRatio || 1, 2);
    scale = full ? dpr : Math.min(dpr, Math.sqrt(cap / (W * H)));
    var w = Math.round(W * scale), h = Math.round(H * scale);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    unit = Math.min(172, Math.max(88, Math.min(W, H) * .19));
  }
  size();

  var heads = new Float32Array(24), tails = new Float32Array(24), rad = new Float32Array(8), fly = new Float32Array(40);
  function place(i, t) { // head of drop i in the logo's own plane; the third value is the height below it
    var st = .06 + i * .075, s = cl((t - st) / (LOCK - st)), low = (H / 2 / unit + 1.4) / .9;
    var a = i * PI / 4 + spin(t) - 1.5 * Math.pow(1 - s, 2), late = t - LOCK;
    var r = .7857 + 1.15 * Math.sin(PI * Math.pow(s, .8)) * (1 - .25 * s) - .45 * Math.pow(1 - s, 3);
    if (late > 0) r -= .075 * Math.exp(-8 * late) * Math.sin(19 * late);
    return { s: s, a: a, x: r * Math.sin(a), y: r * Math.cos(a), z: -low * Math.pow(1 - s, 2.1), r: r };
  }

  function draw(t) {
    var i, k, f = tilt(t), c = Math.cos(f), s = Math.sin(f), flying = t >= GO;
    if (flying && scale !== Math.min(devicePixelRatio || 1, 2)) size(true);
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uPx, scale); gl.uniform1f(U.uUnit, unit); gl.uniform1i(U.uMode, flying ? 1 : 0);

    if (!flying) for (i = 0; i < 8; i++) {
      var p = place(i, t), b = place(i, t - .016), lock = sm(.62, 1, p.s);
      var vx = p.x - b.x, vy = p.y - b.y, vz = p.z - b.z, v = Math.hypot(vx, vy, vz) || 1, len = Math.min(1.25, .42 + v * 5.5);
      var tr = Math.max(.01, .0893 + (p.r - .7857)), tx = mix(p.x - vx / v * len, tr * Math.sin(p.a), lock), ty = mix(p.y - vy / v * len, tr * Math.cos(p.a), lock), tz = mix(p.z - vz / v * len, 0, lock);
      heads.set([p.x, p.y * c - p.z * -s, -p.y * s + p.z * c], i * 3); tails.set([tx, ty * c - tz * -s, -ty * s + tz * c], i * 3);
      rad[i] = p.s <= 0 ? 0 : mix(.15, .2054, lock);
    } else {
      if (!mark) { var m = document.querySelector('.brand-mark'), q = m && m.getBoundingClientRect(); mark = q && q.width ? { x: q.left + q.width / 2, y: H - q.top - q.height / 2, h: q.width / 2 } : { x: W / 2, y: H + unit * 2, h: 16 }; }
      for (k = 0; k < 10; k++) {
        var u = Math.min(t, LAND) - k * .0009, x = (u - GO) / (LAND - GO), e = io(x, 3.4), g = io(x + .045 * Math.sin(cl(x) * PI), 3), lift = 1 + .07 * Math.sin(cl(x / .42) * PI);
        fly.set([mix(W / 2, mark.x, e), mix(H / 2, mark.y, g), Math.exp(mix(Math.log(unit), Math.log(mark.h), io(x, 2.6))) * lift, spin(u)], k * 4);
      }
      gl.uniform4fv(U.uFly, fly);
    }
    gl.uniform3fv(U.uH, heads); gl.uniform3fv(U.uT, tails); gl.uniform1fv(U.uR1, rad);

    var late = t - LOCK;
    gl.uniform1f(U.uTilt, f);
    gl.uniform1f(U.uBlend, .16 * sm(.5, 1.1, t) * (1 - sm(LOCK - .22, LOCK, t)));
    gl.uniform1f(U.uFill, late < -.04 ? 0 : 2.4 * Math.pow(cl((late + .04) / .46), 1.25));
    gl.uniform1f(U.uGlow, late < 0 ? .25 * sm(.7, LOCK, t) : Math.max(.25 * (1 - cl(late / .7)), Math.exp(-late * 5)));
    gl.uniform1f(U.uRain, 620 * t + 260 * t * t); gl.uniform1f(U.uRainA, sm(0, .45, t) * (1 - sm(LOCK - .1, GO + .15, t)));
    gl.uniform1f(U.uWave, late < 0 ? 0 : unit * (1.05 + 7.5 * (1 - Math.pow(1 - cl(late / .95), 2.2)))); gl.uniform1f(U.uWaveA, late < 0 ? 0 : Math.pow(1 - cl(late / .95), 1.6));
    var op = t - LAND + .08, far = Math.hypot(W, H) + 90;
    gl.uniform3f(U.uOpen, mark ? mark.x : 0, mark ? mark.y : 0, op <= 0 ? 0 : far * (.35 * cl(op / OPEN) + .65 * io(op / OPEN, 2.2)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // ---------- run ----------
  var t = 0, last = 0, rate = 1, slow = 0, open = false, done = false, EV = ['pointerdown', 'wheel', 'keydown', 'touchmove'];
  function skip() { rate = 3; }
  function reveal() {
    if (open) return; open = true; window.rrIntroOn = false; cv.style.pointerEvents = 'none'; show();
    var m = document.querySelector('.brand-mark');
    if (m && m.animate) m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)', offset: .3 }, { transform: 'scale(.95)', offset: .65 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' });
  }
  function end() {
    if (done) return; done = true; reveal(); cv.remove();
    EV.forEach(function (n) { removeEventListener(n, skip); }); removeEventListener('resize', fit);
    var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
  }
  function fit() { mark = null; size(t >= GO); }
  function step(now) {
    if (done) return;
    var dt = last ? (now - last) / 1000 : 0; last = now;
    // a slow graphics chip gets fewer pixels while the drops are drawn
    if (t > .1 && t < GO && dt > .026) { if (++slow === 5 && cap > 5e5) { cap *= .5; slow = 0; size(); } }
    t += Math.min(dt, .034) * rate; // a busy moment pauses the film instead of jumping ahead
    if (t >= LAND - .08) reveal(); else if (t >= LAND - .3) show(); // the entrance starts just before the page opens
    if (t >= END) return end();
    try { draw(t); } catch (e) { return end(); }
    requestAnimationFrame(step);
  }

  var begun = false;
  function begin() {
    if (begun) return; begun = true;
    requestAnimationFrame(step);
  }
  EV.forEach(function (n) { addEventListener(n, skip, { passive: true }); }); addEventListener('resize', fit);
  try { draw(0); } catch (e) { return end(); }
  // Begin when the page's own scripts are ready, so nothing disturbs the film; wait 1.2 seconds at most
  var soon = function () { requestAnimationFrame(function () { setTimeout(begin, 30); }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon); else soon();
  setTimeout(begin, 1200);
  // Whatever happens, never keep the page closed
  (function guard(n) { setTimeout(function () { if (document.hidden) return guard(n); if (n) guard(n - 1); else end(); }, 1000); })(8);
})();
