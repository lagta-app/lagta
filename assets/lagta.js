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

  // close the language menu when clicking elsewhere
  document.addEventListener('click', function (e) {
    document.querySelectorAll('details.lang[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });
})();
