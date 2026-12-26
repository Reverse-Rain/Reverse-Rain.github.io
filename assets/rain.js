// Box rain: a "digital rain" made of small squares instead of characters, flowing UP (reverse rain).
// Draws into <canvas class="box-rain">. Theme-aware, pauses off-screen, still frame for reduced motion.
(function () {
  var cv = document.querySelector('canvas.box-rain');
  if (!cv || !cv.getContext) return;
  var g = cv.getContext('2d');
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CELL = innerWidth < 760 ? 12 : 14, BOX = CELL - 4;
  var W = 0, H = 0, cols = 0, rows = 0, dpr = 1, drops = [], grid = null, flick = [];
  var ink = [241, 239, 233], accent = [255, 75, 54], light = false;

  function readTheme() {
    light = document.documentElement.getAttribute('data-theme') === 'light';
    var cs = getComputedStyle(document.documentElement);
    var parse = function (v, d) { var m = /#([0-9a-f]{6})/i.exec(v || ''); if (!m) return d; var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    ink = parse(cs.getPropertyValue('--text'), light ? [20, 20, 19] : [241, 239, 233]);
    accent = parse(cs.getPropertyValue('--accent'), [255, 75, 54]);
    grid = null;
  }

  function newDrop(c, anywhere) {
    return {
      c: c,
      y: anywhere ? Math.random() * (rows + 20) : rows + Math.random() * rows * .6, // start below the bottom, rise up
      v: 4 + Math.random() * 10,            // cells per second
      len: 6 + Math.floor(Math.random() * 18),
      red: Math.random() < .22,
      on: Math.random() < .7                // some columns are quiet
    };
  }

  function resize() {
    var r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
    drops = []; for (var c = 0; c < cols; c++) drops.push(newDrop(c, true));
    grid = null;
  }

  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; }

  function drawGrid() {
    // A faint static grid of dim boxes, cached
    grid = document.createElement('canvas'); grid.width = W * dpr; grid.height = H * dpr;
    var gg = grid.getContext('2d'); gg.setTransform(dpr, 0, 0, dpr, 0, 0);
    gg.fillStyle = rgba(ink, light ? .045 : .035);
    for (var x = 0; x < cols; x++) for (var y = 0; y < rows; y++) gg.fillRect(x * CELL + 2, y * CELL + 2, BOX, BOX);
  }

  function frame(dt) {
    if (!grid) drawGrid();
    g.clearRect(0, 0, W, H);
    g.drawImage(grid, 0, 0, W, H);
    var trailA = light ? .32 : .28;
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      d.y -= d.v * dt;
      if (d.y + d.len < 0) { drops[i] = newDrop(d.c, false); continue; }
      if (!d.on) continue;
      var head = Math.floor(d.y), x = d.c * CELL + 2;
      for (var k = 0; k < d.len; k++) {
        var row = head + k; if (row < 0 || row >= rows) continue;
        var f = 1 - k / d.len, a;
        if (k === 0) { g.fillStyle = d.red ? rgba(accent, .95) : rgba(ink, light ? .7 : .8); }
        else { a = trailA * f * f; g.fillStyle = d.red && k < 3 ? rgba(accent, a * 1.6) : rgba(ink, a); }
        g.fillRect(x, row * CELL + 2, BOX, BOX);
      }
    }
    // Occasional glitch: a random box flashes
    if (Math.random() < .5) flick.push({ x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows), t: .35, red: Math.random() < .3 });
    for (var j = flick.length - 1; j >= 0; j--) {
      var q = flick[j]; q.t -= dt; if (q.t <= 0) { flick.splice(j, 1); continue; }
      g.fillStyle = q.red ? rgba(accent, q.t * 1.6) : rgba(ink, q.t * (light ? .9 : 1.1));
      g.fillRect(q.x * CELL + 2, q.y * CELL + 2, BOX, BOX);
    }
  }

  readTheme(); resize();
  new MutationObserver(readTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(cv); else addEventListener('resize', resize);

  if (REDUCE) { for (var s = 0; s < 40; s++) frame(.1); new MutationObserver(function () { frame(0); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); return; }

  var visible = true, last = performance.now(), acc = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
  (function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min((now - last) / 1000, .1); last = now;
    if (!visible || document.hidden || window.rrIntroOn) return;
    acc += dt; if (acc < 1 / 30) return; // ~30 fps is plenty
    frame(acc); acc = 0;
    if (!cv.classList.contains('on')) cv.classList.add('on');
  })(last);
})();
