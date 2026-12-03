/* LowAI parallax + phrase reveal.
 * Adds [data-phrase] to headings, paragraphs, cards and list rows, then
 * animates them in as they enter the viewport. Cards also move at slightly
 * different speeds while scrolling.
 */
(function () {
  'use strict';

  if (window.__lowaiParallax) return;
  window.__lowaiParallax = true;

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) {}
  if (reduceMotion) return;

  var phraseSelector = [
    '.slogan', '.why-tagline', '.why-close', '.eyebrow', '.h2', '.desc',
    '.hero-title', '.hero-sub', '.hero h1', '.hero p',
    '.announce-kicker', '.engine-announce h3', '.announce-sub',
    '.engine-title', '.engine-lead', '.engine-sub', '.engine-tag',
    '.cms-legend', '.cms-item', '.ccard', '.back-top-wrap',
    '.wa-answer', '.stats-note', '.engine-quote', '.engine-cta h2', '.engine-cta p',
    '.quick-note', '.pipeline-step', '.stat-card', '.engine-stat',
    '.stats-total', '.bar-row', '.row'
  ].join(',');

  var groupSelector = [
    '.wa-top', '.wa-lead', '.flags', '.cmp-set', '.stat-cards', '.sliders',
    '.atenia-intro', '.slides-grid', '.grid', '.engine-announce-body',
    '.engine-hero-stats', '.engine-tags', '.engine-actions', '.quick-notes',
    '.pipeline', '.data-table tbody', '.feed', '.stats', '.entrance-actions',
    '.support-action-wrap'
  ].join(',');

  var phraseEls = new Set();
  var parallaxEls = [];
  var observer = null;
  var scheduled = false;
  var phraseCounter = 0;

  function mark(el, delay) {
    if (!el || el.nodeType !== 1) return;
    phraseEls.add(el);
    if (delay !== undefined) el.style.setProperty('--delay', Math.min(delay, 420) + 'ms');
    // Give each phrase a tiny, alternating parallax drift. Cards have their
    // own stronger movement and are handled separately.
    if (!el.classList.contains('card') &&
        !(el.closest && el.closest('.card')) &&
        !el.hasAttribute('data-parallax')) {
      var speed = (phraseCounter % 2 ? -0.012 : 0.012) + (phraseCounter % 3) * 0.0015;
      el.setAttribute('data-parallax', speed.toFixed(3));
      phraseCounter += 1;
    }
  }

  function tagPhrases(root) {
    var scope = root || document;
    scope.querySelectorAll(phraseSelector).forEach(function (el) {
      mark(el);
    });
    scope.querySelectorAll(groupSelector).forEach(function (group) {
      var children = Array.prototype.slice.call(group.children);
      children.forEach(function (child, index) {
        mark(child, index * 70);
      });
    });
    scope.querySelectorAll('.card').forEach(function (card, index) {
      mark(card, (index % 5) * 55);
      card.setAttribute('data-parallax', '');
      if (!card.style.getPropertyValue('--parallax-speed')) {
        card.style.setProperty('--parallax-speed', (index % 2 ? -0.032 : 0.032).toFixed(3));
      }
    });
    phraseEls.forEach(function (el) {
      el.setAttribute('data-phrase', '');
    });
  }

  function observePhrases() {
    if (!('IntersectionObserver' in window)) {
      phraseEls.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    }
    phraseEls.forEach(function (el) {
      if (!el.classList.contains('is-in')) observer.observe(el);
    });
  }

  function collectParallax() {
    parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
    parallaxEls.forEach(function (el) {
      if (!el.style.getPropertyValue('--parallax-speed')) {
        var speed = parseFloat(el.getAttribute('data-parallax'));
        if (isNaN(speed)) speed = 0.055;
        el.style.setProperty('--parallax-speed', speed.toFixed(3));
      }
    });
  }

  function resetTransforms() {
    parallaxEls.forEach(function (el) {
      if (el.hasAttribute('data-phrase')) {
        el.style.setProperty('--py', '0px');
      } else {
        el.style.transform = '';
      }
    });
  }

  function measure() {
    resetTransforms();
    var scrollY = window.scrollY || window.pageYOffset || 0;
    parallaxEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      el.__baseTop = rect.top + scrollY;
      el.__height = rect.height || 1;
    });
    update();
  }

  function update() {
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var scrollY = window.scrollY || window.pageYOffset || 0;
    parallaxEls.forEach(function (el) {
      var speed = parseFloat(el.style.getPropertyValue('--parallax-speed')) || 0.05;
      var baseTop = (el.__baseTop || 0) - scrollY;
      var height = el.__height || 1;
      if (baseTop + height < -vh || baseTop > vh * 2) return;
      var center = baseTop + height / 2;
      var offset = (center - vh / 2) * speed;
      offset = Math.max(-110, Math.min(110, offset));
      if (el.hasAttribute('data-phrase')) {
        el.style.setProperty('--py', offset.toFixed(1) + 'px');
      } else {
        el.style.transform = 'translate3d(0, ' + offset.toFixed(1) + 'px, 0)';
      }
    });
  }

  function onScroll() {
    if (scheduled) return;
    scheduled = true;
    var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
    raf(function () {
      scheduled = false;
      update();
    });
  }

  function refresh() {
    tagPhrases();
    collectParallax();
    observePhrases();
    measure();
  }

  refresh();
  document.documentElement.classList.add('parallax-ready');

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);

  var mutationTimer = null;
  var mutations = new MutationObserver(function () {
    if (mutationTimer) return;
    mutationTimer = setTimeout(function () {
      mutationTimer = null;
      refresh();
    }, 120);
  });
  mutations.observe(document.body, { childList: true, subtree: true });

  window.LowAIParallax = { refresh: refresh, update: update };
})();
