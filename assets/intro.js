// Launch animation (home page): eight drops circle in and form the logo on a black screen,
// then the spinning logo flies to its place in the menu bar and the page appears.
// Plays when the site is opened or refreshed, not when moving between pages.
// If this file fails to load, the page simply opens without it.
(function () {
  var root = document.documentElement, KEY = 'rr-intro';
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var seen = false;
  try { seen = !!sessionStorage.getItem(KEY); sessionStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ }

  if (!Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (nav.type !== 'reload' && (seen || location.hash)) return;

  var FORM = 850, STEP = 75, HOLD = 1900, TURN = 2400, FLY = 1000;
  var DROP = '<svg viewBox="4 4 112 112"><path d="M60 55C58.16 40.96 48.5 28.08 48.5 16A11.5 11.5 0 0 1 71.5 16C71.5 28.08 61.84 40.96 60 55Z"/></svg>';

  var box = document.createElement('div');
  box.className = 'intro';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div class="intro-bg"></div><div class="intro-x"><div class="intro-y"><div class="intro-spin">' + new Array(9).join(DROP) + '</div></div></div>';
  document.body.appendChild(box);
  root.classList.add('intro-on');

  var part = function (c) { return box.querySelector('.intro-' + c); };
  var bg = part('bg'), flyX = part('x'), flyY = part('y'), spinEl = part('spin');
  var show, spin, drops = [], leaving = false, wanted = false, ready = false, timers = [];

  // portfolio.js holds the page's own entrance until this resolves
  window.rrIntro = new Promise(function (ok) { show = ok; });

  function end() {
    timers.forEach(clearTimeout);
    show();
    root.classList.remove('intro-on', 'intro-leave');
    box.remove();
    ['pointerdown', 'wheel', 'keydown', 'touchmove'].forEach(function (n) { removeEventListener(n, skip); });
  }

  function leave() {
    if (leaving || !wanted || !ready) return;
    leaving = true;
    var mark = document.querySelector('.brand-mark');
    if (!mark) return end();

    var to = mark.getBoundingClientRect(), from = flyX.getBoundingClientRect();
    var dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
    var hold = { duration: FLY, fill: 'forwards' };

    // Keep the present turning speed, then slow down and stop where the drops match the menu logo
    var angle = ((spin.currentTime || 0) % TURN) / TURN * 360, pace = 360 / TURN * FLY;
    var stop = Math.ceil((angle + pace * 1.5) / 45) * 45, slope = pace / (stop - angle);
    spin.cancel();
    spinEl.animate([{ transform: 'rotate(' + angle + 'deg)' }, { transform: 'rotate(' + stop + 'deg)' }],
      Object.assign({ easing: 'cubic-bezier(.35,' + (0.35 * slope).toFixed(3) + ',.3,1)' }, hold));

    // Left and up at slightly different speeds, so it travels in a soft curve
    flyX.animate([{ transform: 'none' }, { transform: 'translateX(' + dx + 'px)' }], Object.assign({ easing: 'cubic-bezier(.7,0,.2,1)' }, hold));
    flyY.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(' + dy + 'px) scale(' + to.width / from.width + ')' }],
      Object.assign({ easing: 'cubic-bezier(.55,0,.15,1)' }, hold)).onfinish = end;
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FLY * 0.6, delay: FLY * 0.25, easing: 'ease-in-out', fill: 'both' });
    // The name slides out from behind the logo once it has landed
    var name = document.querySelector('.brand-name');
    if (name) name.animate([{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'none' }],
      { duration: 600, delay: FLY * 0.8, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    root.classList.add('intro-leave');
    timers.push(setTimeout(show, FLY * 0.35), setTimeout(end, FLY + 600));
  }

  // A click, key or scroll goes straight to the page
  function skip() {
    drops.forEach(function (d) { d.playbackRate = 5; });
    timers.push(setTimeout(function () { wanted = true; leave(); }, 160));
  }

  function start() {
    spin = spinEl.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: TURN, iterations: Infinity });
    [].forEach.call(spinEl.children, function (el, i) {
      var a = i * 45, o = { duration: FORM, delay: 120 + i * STEP, fill: 'both' };
      drops.push(
        el.animate([{ transform: 'rotate(' + (a - 170) + 'deg) translateY(-85%) scale(.35)' }, { transform: 'rotate(' + a + 'deg) translateY(0%) scale(1)' }],
          Object.assign({ easing: 'cubic-bezier(.22,.8,.24,1)' }, o)),
        el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], o));
    });
    ['pointerdown', 'wheel', 'keydown', 'touchmove'].forEach(function (n) { addEventListener(n, skip, { passive: true, once: true }); });
    timers.push(setTimeout(function () { wanted = true; leave(); }, HOLD));
    // Never keep anyone waiting on a slow connection: open the page after 3.5 seconds at most
    timers.push(setTimeout(function () { wanted = ready = true; leave(); }, 3500));
  }

  // The page's own scripts have to be in place before it is shown; until then the logo keeps spinning
  var set = function () { setTimeout(function () { ready = true; leave(); }, 60); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', set); else set();

  // Opened in a background tab: wait until it is looked at
  if (!document.hidden) start();
  else document.addEventListener('visibilitychange', function go() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', go);
    start();
  });
})();
