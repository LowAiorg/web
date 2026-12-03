(function () {
  if (!document.getElementById("why")) return;

    var body = document.body;

    // --- Audience switcher: Welcome (splash) · User (Atenia) · Developer (full site) ---
    var audBtns = document.querySelectorAll('.aud-btn');
    var article = document.getElementById('welcome-article');
    var support = document.getElementById('support');
    function setActive(view) {
      audBtns.forEach(function (b) { b.classList.toggle('is-active', b.dataset.view === view); });
    }
    function hideArticle() {
      article.classList.remove('open');
      setActive('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    audBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.view;
        if (v === 'readmore') {                         // Read more toggles the hidden article
          support.classList.remove('open');
          var open = article.classList.toggle('open');
          setActive(open ? 'readmore' : '');
          if (open) article.scrollIntoView({ behavior: 'smooth' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {                                         // Tools / Community just scroll to their section
          setActive(v);
          document.getElementById(v === 'community' ? 'community' : 'atenia').scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
    document.querySelectorAll('.wa-hide').forEach(function (btn) {
      btn.addEventListener('click', hideArticle);
    });
    var scrollNext = document.getElementById('scrollNext');
    if (scrollNext) scrollNext.addEventListener('click', function () {
      document.getElementById('atenia').scrollIntoView({ behavior: 'smooth' });
    });
    var openArticleBtn = document.querySelector('.open-article');
    if (openArticleBtn) openArticleBtn.addEventListener('click', function () {
      support.classList.remove('open');
      article.classList.add('open'); setActive('readmore');
      article.scrollIntoView({ behavior: 'smooth' });
    });

    // Any link pointing into gated content reveals the full site first.
    // in-page anchors scroll natively now that every section is always visible.

    // --- Expand x2: each button steps through 3 states (basic · +level2 · +level3) ---
    document.querySelectorAll('.expand-btn').forEach(function (btn) {
      var card = btn.closest('.card');
      var m1 = card.querySelector('.more-1');
      var m2 = card.querySelector('.more-2');
      btn.addEventListener('click', function () {
        var level = (parseInt(btn.dataset.level, 10) + 1) % 3;
        btn.dataset.level = level;
        m1.classList.toggle('open', level >= 1);
        m2.classList.toggle('open', level >= 2);
        btn.textContent = level === 0 ? 'Show more ↓'
                        : level === 1 ? 'Show even more ↓'
                        : 'Show less ↑';
      });
    });

    // --- Single collapsibles (data-toggle -> element id) ---
    document.querySelectorAll('[data-toggle]').forEach(function (btn) {
      var target = document.getElementById(btn.dataset.toggle);
      btn.addEventListener('click', function () {
        var open = target.classList.toggle('open');
        btn.textContent = open ? btn.dataset.hide : btn.dataset.show;
      });
    });

    // --- Fixed Low / AI, with carousel words rising slowly and fading up from each ---
    function rise(el, items) {
      var i = 0;
      (function step() {
        var it = items[i % items.length];
        el.textContent = it.w;
        el.style.animation = 'none';
        void el.offsetWidth;                       // reflow so the animation restarts
        el.style.animation = 'riseFade ' + it.ms + 'ms ease forwards';
        i++;
        setTimeout(step, it.ms);
      })();
    }
    rise(document.getElementById('riseLeft'),
         [{ w: 'Simple', ms: 8000 }, { w: 'Tiny', ms: 9500 }]);
    rise(document.getElementById('riseRight'),
         [{ w: 'Tech', ms: 7000 }, { w: 'Cost', ms: 9000 }, { w: 'Consumption', ms: 11000 }]);

    // --- "How Atenia works": 4 slides auto-advancing every 10s ---
    (function () {
      var root = document.getElementById('atenia-slides');
      if (!root) return;
      var slides = root.querySelectorAll('.slide');
      var dotsWrap = document.getElementById('atenia-dots');
      var idx = 0, timer;
      slides.forEach(function (_, i) {
        var d = document.createElement('button');
        d.type = 'button';
        d.setAttribute('aria-label', 'Slide ' + (i + 1));
        if (i === 0) d.className = 'is-active';
        d.addEventListener('click', function () { go(i); start(); });
        dotsWrap.appendChild(d);
      });
      var dots = dotsWrap.querySelectorAll('button');
      root.querySelectorAll('.slide-arrow').forEach(function (a) {
        a.addEventListener('click', function () { go(idx + (+a.dataset.dir)); start(); });
      });
      var dparts = root.querySelectorAll('.dpart');
      function lite() {
        dparts.forEach(function (p) {
          var n = +p.getAttribute('data-part');
          p.classList.toggle('lit', n <= idx);       // cumulative: every part up to here stays filled
          p.classList.toggle('current', n === idx);  // the part this slide explains
        });
      }
      function go(n) {
        slides[idx].classList.remove('is-active');
        dots[idx].classList.remove('is-active');
        idx = (n + slides.length) % slides.length;
        slides[idx].classList.add('is-active');
        dots[idx].classList.add('is-active');
        lite();
      }
      lite();
      function start() { clearInterval(timer); timer = setInterval(function () { go(idx + 1); }, 10000); }
      start();
    })();

    // --- Welcome-article sliders ---
    (function () {
      var q = document.getElementById('sl-queries');
      var qVal = document.getElementById('q-val');
      var qOut = document.getElementById('out-queries');
      function updQ() {
        var n = +q.value, yr = n * 365;
        qVal.textContent = n;
        qOut.innerHTML = 'That is <b>' + yr.toLocaleString() + '</b> prompts a year — in the cloud, that many data points logged on someone else\'s servers. With LowAI: <b>0</b>.';
      }
      q.addEventListener('input', updQ); updQ();

      var r = document.getElementById('sl-ram');
      var rVal = document.getElementById('ram-val');
      var rOut = document.getElementById('out-ram');
      function updR() {
        var g = +r.value;
        rVal.textContent = g + ' GB';
        var t = g < 4 ? 'small 0.3–1 GB models (Qwen-mini, Gemma-tiny).'
              : g < 8 ? '1–4 GB models (Phi, Gemma) at a good pace.'
              : g < 16 ? '4–8 GB models (Llama, Qwen) — the everyday sweet spot.'
              : 'the full 8.4 GB catalog, comfortably.';
        rOut.innerHTML = 'On <b>' + g + ' GB</b> you can run ' + t;
      }
      r.addEventListener('input', updR); updR();
    })();

    // --- Photo slider in the welcome article (auto-advance every 5s) ---
    (function () {
      var root = document.getElementById('photo-slider');
      if (!root) return;
      var photos = root.querySelectorAll('.photo');
      var dotsWrap = document.getElementById('photo-dots');
      var idx = 0, timer;
      photos.forEach(function (_, i) {
        var d = document.createElement('button');
        d.type = 'button'; d.setAttribute('aria-label', 'Photo ' + (i + 1));
        if (i === 0) d.className = 'is-active';
        d.addEventListener('click', function () { go(i); start(); });
        dotsWrap.appendChild(d);
      });
      var dots = dotsWrap.querySelectorAll('button');
      function go(n) {
        photos[idx].classList.remove('is-active'); dots[idx].classList.remove('is-active');
        idx = (n + photos.length) % photos.length;
        photos[idx].classList.add('is-active'); dots[idx].classList.add('is-active');
      }
      function start() { clearInterval(timer); timer = setInterval(function () { go(idx + 1); }, 5000); }
      start();
    })();

    // --- Community: cards expand on click; two info buttons within; "more rows" expander ---
    document.querySelectorAll('.ccard').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('.ci-btn')) return;     // info buttons handle themselves
        card.classList.toggle('open');
      });
    });
    document.querySelectorAll('.ci-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var more = btn.nextElementSibling;
        if (more && more.classList.contains('ci-more')) more.classList.toggle('open');
      });
    });
    var moreRowsBtn = document.querySelector('.more-rows-btn');
    if (moreRowsBtn) moreRowsBtn.addEventListener('click', function () {
      var open = document.querySelector('.more-rows').classList.toggle('open');
      moreRowsBtn.textContent = open ? 'Contact ▲' : 'Contact ▾';
    });

    // --- "Support": compact modal panel — attach-yourself cards ---
    (function () {
      var btn = document.getElementById('supportBtn');
      if (!btn || !support) return;
      btn.addEventListener('click', function () {
        var open = support.classList.toggle('open');
        if (open) { article.classList.remove('open'); setActive(''); }
        btn.textContent = open ? 'Hide ✕' : 'Support';
      });
      var closeBtn = support.querySelector('.sp-close');
      if (closeBtn) closeBtn.addEventListener('click', function () {
        support.classList.remove('open');
        btn.textContent = 'Support';
      });
      support.addEventListener('click', function (e) {
        if (e.target === support) { support.classList.remove('open'); btn.textContent = 'Support'; }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && support.classList.contains('open')) { support.classList.remove('open'); btn.textContent = 'Support'; }
      });

      var authConfirm = document.getElementById('authConfirm');
      var ISSUE_URL = 'https://github.com/LowAiorg/web/issues/new?labels=support&template=support.yml';
      support.querySelectorAll('.auth').forEach(function (a) {
        a.addEventListener('click', function () {
          support.querySelectorAll('.auth').forEach(function (x) { x.classList.remove('is-sel'); });
          a.classList.add('is-sel');
          var act = a.dataset.action;
          if (act === 'github') {
            authConfirm.innerHTML = '✓ Opening GitHub — your handle signs you. <a href="Supports.html">See the list →</a>';
            window.open(ISSUE_URL, '_blank', 'noopener');
          } else if (act === 'nostr') {
            authConfirm.innerHTML = '✓ Sign with your own Nostr key on the <a href="Supports.html#nostr-card">supporters page →</a>';
            window.location.href = 'Supports.html#nostr-card';
          } else {
            authConfirm.textContent = 'That channel is coming soon — for now you can sign with GitHub or Nostr.';
          }
        });
      });
    })();

    // --- "Reasons": chips flow out on click; click a chip to open Read more ---
    (function () {
      var REASONS = [
        "No subscription is also a feature.",
        "Frugal tools outlive their makers.",
        "Repairable beats disposable.",
        "Small models, fully understood.",
        "Offline is a form of freedom.",
        "Own the model, own the output.",
        "Degrowth applies to compute too.",
        "A tiny house for your intelligence.",
        "Less energy, same answers.",
        "Sovereignty over convenience.",
        "Open by default.",
        "Frugal over flashy.",
        "Local over cloud.",
        "Repairable.",
        "Documented.",
        "Welcoming."
      ];
      var zone = document.querySelector('.reasons-zone');
      var btn = document.getElementById('moreReasons');
      if (!zone || !btn) return;
      var cursor = 0;
      function openReadMore() {
        support.classList.remove('open');
        article.classList.add('open'); setActive('readmore');
        article.scrollIntoView({ behavior: 'smooth' });
      }
      btn.addEventListener('click', function () {
        for (var i = 0; i < 2; i++) { spawn(REASONS[cursor % REASONS.length], i); cursor++; }
      });
      function spawn(text, i) {
        var b = document.createElement('div');
        b.className = 'reason-bubble' + (i % 2 ? ' alt' : '');
        b.textContent = text;
        b.title = 'Read more →';
        var base = -150 + i * 75;
        var angle = (base + (Math.random() * 30 - 15)) * Math.PI / 180;
        var dist = 150 + Math.random() * 90;
        b.style.setProperty('--tx', Math.cos(angle) * dist + 'px');
        b.style.setProperty('--ty', (-Math.abs(Math.sin(angle)) * dist - 30) + 'px');
        b.addEventListener('click', openReadMore);
        zone.appendChild(b);
        setTimeout(function () { b.remove(); }, 10200);
      }
    })();

    // --- Modern click feedback: a ripple that radiates from the pointer ---
    (function () {
      var sel = '.btn,.aud-btn,.expand-btn,.toggle-btn,.ci-btn,.more-rows-btn,.share,.auth,.wa-hide,.sup-close,.slide-arrow,.reasons-btn';
      document.addEventListener('pointerdown', function (e) {
        var el = e.target.closest(sel);
        if (!el) return;
        var r = el.getBoundingClientRect();
        var d = Math.max(r.width, r.height) * 1.1;
        var s = document.createElement('span');
        s.className = 'ripple';
        s.style.width = s.style.height = d + 'px';
        s.style.left = (e.clientX - r.left) + 'px';
        s.style.top = (e.clientY - r.top) + 'px';
        el.appendChild(s);
        setTimeout(function () { s.remove(); }, 600);
      });
    })();
})();
