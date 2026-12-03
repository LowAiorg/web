/* LowAI i18n — English / Spanish, browser-language detection + manual switch.
 * Translations live in i18n-data.js (window.LOWAI_I18N).
 * Include i18n-data.js before this file. */
(function () {
  'use strict';

  var STORAGE_KEY = 'lowai-lang';
  var SUPPORTED = ['en', 'es'];
  var DATA = window.LOWAI_I18N || {};
  var DICT = DATA.es || {};
  var HTML_DICT = DATA.esHtml || {};
  var lang = detect();

  var textOriginals = new WeakMap();
  var htmlOriginals = new WeakMap();
  var attrOriginals = new WeakMap();
  var headOriginals = [];
  var applying = false;
  var scheduled = false;

  function normalize(value) {
    return String(value).replace(/\s+/g, ' ').trim();
  }

  function isSupported(value) {
    return SUPPORTED.indexOf(value) !== -1;
  }

  function queryLanguage() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      if (q) {
        q = q.toLowerCase().slice(0, 2);
        if (isSupported(q)) return q;
      }
    } catch (e) {}
    return null;
  }

  function detect() {
    var query = queryLanguage();
    if (query) return query;
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (isSupported(stored)) return stored;
    } catch (e) {}
    var languages = [];
    try {
      if (navigator.languages && navigator.languages.length) {
        languages = Array.prototype.slice.call(navigator.languages);
      } else if (navigator.language) {
        languages = [navigator.language];
      } else if (navigator.userLanguage) {
        languages = [navigator.userLanguage];
      }
    } catch (e) {}
    for (var i = 0; i < languages.length; i++) {
      if (/^es\b/i.test(String(languages[i]))) return 'es';
    }
    return 'en';
  }

  function t(key, vars) {
    var text = lang === 'es' ? (DICT[key] || key) : key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        text = text.replace(new RegExp('\\{' + name + '\\}', 'g'), vars[name]);
      });
    }
    return text;
  }

  function keepSurroundingSpace(original, translation) {
    var lead = original.match(/^\s*/)[0];
    var trail = original.match(/\s*$/)[0];
    return lead + translation + trail;
  }

  function skipNode(node) {
    var parent = node.parentElement;
    if (!parent) return true;
    var tag = parent.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style' || tag === 'textarea' || tag === 'noscript') return true;
    return !!(parent.closest && parent.closest('[data-i18n-skip]'));
  }

  function translateTextNode(node) {
    var raw = node.nodeValue;
    var key = normalize(raw);
    if (!key) return;
    if (!textOriginals.has(node)) textOriginals.set(node, raw);
    var original = textOriginals.get(node);
    if (lang === 'en') {
      if (node.nodeValue !== original) node.nodeValue = original;
      return;
    }
    var translated = DICT[key];
    if (translated !== undefined) {
      var next = keepSurroundingSpace(raw, translated);
      if (node.nodeValue !== next) node.nodeValue = next;
    }
  }

  function translateHtmlBlocks(root) {
    var blocks = root.querySelectorAll('[data-i18n-html]');
    for (var i = 0; i < blocks.length; i++) {
      var el = blocks[i];
      var key = el.getAttribute('data-i18n-html');
      if (!htmlOriginals.has(el)) htmlOriginals.set(el, el.innerHTML);
      if (lang === 'en') {
        var original = htmlOriginals.get(el);
        if (el.innerHTML !== original) el.innerHTML = original;
      } else if (HTML_DICT[key] !== undefined) {
        if (el.innerHTML !== HTML_DICT[key]) el.innerHTML = HTML_DICT[key];
      }
    }
  }

  function translateAttributes(root) {
    var elements = root.querySelectorAll('[title], [aria-label], [placeholder], [alt]');
    for (var i = 0; i < elements.length; i++) {
      var el = elements[i];
      if (!attrOriginals.has(el)) attrOriginals.set(el, {});
      var store = attrOriginals.get(el);
      var names = ['title', 'aria-label', 'placeholder', 'alt'];
      for (var j = 0; j < names.length; j++) {
        var name = names[j];
        if (!el.hasAttribute(name)) continue;
        if (!(name in store)) store[name] = el.getAttribute(name);
        var original = store[name];
        if (lang === 'en') {
          if (el.getAttribute(name) !== original) el.setAttribute(name, original);
        } else {
          var translated = DICT[normalize(original)];
          if (translated !== undefined && el.getAttribute(name) !== translated) {
            el.setAttribute(name, translated);
          }
        }
      }
    }
  }

  function translateHead() {
    if (!headOriginals.length) {
      var title = document.querySelector('title');
      if (title) headOriginals.push({ el: title, text: document.title });
      var metas = document.querySelectorAll(
        'meta[name="description"], meta[name="keywords"], meta[property="og:title"], meta[property="og:description"]'
      );
      for (var i = 0; i < metas.length; i++) {
        headOriginals.push({ el: metas[i], attr: 'content', text: metas[i].getAttribute('content') || '' });
      }
    }
    for (var j = 0; j < headOriginals.length; j++) {
      var item = headOriginals[j];
      if (!item.el) continue;
      var value = item.text;
      if (lang === 'es') {
        var translated = DICT[normalize(value)];
        if (translated !== undefined) value = translated;
      }
      if (item.attr) {
        if (item.el.getAttribute(item.attr) !== value) item.el.setAttribute(item.attr, value);
      } else if (item.el.textContent !== value) {
        item.el.textContent = value;
      }
    }
  }

  function updateSwitches() {
    var buttons = document.querySelectorAll('.lang-switch [data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute('data-lang') === lang;
      buttons[i].classList.toggle('is-active', on);
      buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function apply() {
    if (applying) return;
    applying = true;
    try {
      document.documentElement.lang = lang;
      document.documentElement.setAttribute('data-lang', lang);
      translateHtmlBlocks(document);
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          return skipNode(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      var node;
      while ((node = walker.nextNode())) translateTextNode(node);
      translateAttributes(document);
      translateHead();
      updateSwitches();
    } finally {
      applying = false;
    }
  }

  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    var raf = window.requestAnimationFrame || function (fn) { return setTimeout(fn, 16); };
    raf(function () {
      scheduled = false;
      apply();
    });
  }

  function setLang(next, persist) {
    next = String(next || '').toLowerCase().slice(0, 2);
    if (!isSupported(next)) return;
    lang = next;
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    }
    apply();
    document.dispatchEvent(new CustomEvent('lowai:langchange', { detail: { lang: lang } }));
  }

  function init() {
    apply();
    var observer = new MutationObserver(scheduleApply);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener('click', function (event) {
      var button = event.target.closest && event.target.closest('.lang-switch [data-lang]');
      if (button) setLang(button.getAttribute('data-lang'), true);
    });
    window.addEventListener('storage', function (event) {
      if (event.key === STORAGE_KEY) setLang(event.newValue || detect(), false);
    });
  }

  window.LowAIi18n = {
    t: t,
    setLang: setLang,
    apply: apply,
    refresh: apply,
    detect: detect,
    get lang() { return lang; }
  };
  window.t = t;

  if (document.body) {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }
})();
