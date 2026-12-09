// Lagta landing pages: nav state, scroll reveal, step/screenshot switcher, sticky CTA.
(function () {
  var nav = document.querySelector('.nav');
  var sticky = document.querySelector('.sticky-cta');
  var hero = document.querySelector('.hero');

  function onScroll() {
    var y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 20);
    if (sticky && hero) sticky.classList.toggle('show', y > hero.offsetHeight * 0.8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // how-it-works: each step shows its screenshot; auto-advance until the user picks one
  var steps = Array.prototype.slice.call(document.querySelectorAll('.step[data-shot]'));
  var shots = document.querySelectorAll('.how .screen img');
  var current = 0, timer = null;
  function show(i) {
    current = i;
    steps.forEach(function (s, k) { s.classList.toggle('active', k === i); s.setAttribute('aria-pressed', k === i); });
    shots.forEach(function (img, k) { img.style.opacity = k === i ? 1 : 0; });
  }
  if (steps.length) {
    steps.forEach(function (s, i) {
      s.addEventListener('click', function () { clearInterval(timer); show(i); });
    });
    show(0);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setInterval(function () { show((current + 1) % steps.length); }, 3800);
    }
  }

  // speed race: bars fill at the true proportional pace (0.10 s vs 0.28 s, slowed 10x so eyes can follow),
  // timers count up to the measured values; replays while visible
  var race = document.querySelector('.race');
  if (race) {
    var lanes = Array.prototype.slice.call(race.querySelectorAll('.lane'));
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var visible = false, running = false;
    function fmt(lane, v) {
      var b = lane.querySelector('.timer'), f = b.getAttribute('data-final');
      b.textContent = f.replace(/\d+\.\d+/, v.toFixed(2));
    }
    function finalState() {
      lanes.forEach(function (l) {
        var bar = l.querySelector('.track i');
        bar.style.transition = 'none'; bar.style.width = bar.getAttribute('data-w') + '%';
        fmt(l, parseFloat(l.querySelector('.timer').getAttribute('data-final').match(/\d+\.\d+/)[0]));
        l.classList.add('finished');
      });
    }
    function run() {
      if (running) return; running = true;
      lanes.forEach(function (l) {
        var bar = l.querySelector('.track i');
        l.classList.remove('finished');
        bar.style.transition = 'none'; bar.style.width = '0%'; fmt(l, 0);
      });
      void race.offsetWidth;
      var start = performance.now();
      lanes.forEach(function (l) {
        var bar = l.querySelector('.track i'), t = parseFloat(bar.getAttribute('data-t'));
        bar.style.transition = 'width ' + t + 's linear'; bar.style.width = bar.getAttribute('data-w') + '%';
      });
      var maxT = Math.max.apply(null, lanes.map(function (l) { return parseFloat(l.querySelector('.track i').getAttribute('data-t')); }));
      (function tick(now) {
        var el = (now - start) / 1000;
        lanes.forEach(function (l) {
          var t = parseFloat(l.querySelector('.track i').getAttribute('data-t'));
          var final = parseFloat(l.querySelector('.timer').getAttribute('data-final').match(/\d+\.\d+/)[0]);
          fmt(l, Math.min(el / t, 1) * final);
          if (el >= t) l.classList.add('finished');
        });
        if (el < maxT) requestAnimationFrame(tick);
        else setTimeout(function () { running = false; if (visible) run(); }, 2600);
      })(start);
    }
    if (still || !('IntersectionObserver' in window)) finalState();
    else new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) run();
    }, { threshold: 0.4 }).observe(race);
  }

  // close the language menu when clicking elsewhere
  document.addEventListener('click', function (e) {
    document.querySelectorAll('details.lang[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });
})();
