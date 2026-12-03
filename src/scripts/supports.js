// ---------------------------------------------------------------------------
  // Config
  // ---------------------------------------------------------------------------
  var NOSTR_TAG = 'lowaisupport';
  var PAGE_URL  = 'https://lowai.org';
  var RELAYS = ['wss://relay.damus.io', 'wss://nos.lol', 'wss://relay.nostr.band'];
  var LS_KEY = 'lowai_nostr_support_id';

  // ---------------------------------------------------------------------------
  // bech32 → npub (so we can show + link Nostr identities; no external lib)
  // ---------------------------------------------------------------------------
  var BECH = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';
  function polymod(values) {
    var GEN = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3], chk = 1;
    for (var p = 0; p < values.length; p++) {
      var b = chk >> 25; chk = ((chk & 0x1ffffff) << 5) ^ values[p];
      for (var i = 0; i < 5; i++) if ((b >> i) & 1) chk ^= GEN[i];
    }
    return chk;
  }
  function hrpExpand(hrp) {
    var ret = [], i;
    for (i = 0; i < hrp.length; i++) ret.push(hrp.charCodeAt(i) >> 5);
    ret.push(0);
    for (i = 0; i < hrp.length; i++) ret.push(hrp.charCodeAt(i) & 31);
    return ret;
  }
  function checksum(hrp, data) {
    var values = hrpExpand(hrp).concat(data).concat([0, 0, 0, 0, 0, 0]);
    var mod = polymod(values) ^ 1, ret = [];
    for (var i = 0; i < 6; i++) ret.push((mod >> (5 * (5 - i))) & 31);
    return ret;
  }
  function convertBits(data, from, to, pad) {
    var acc = 0, bits = 0, ret = [], maxv = (1 << to) - 1;
    for (var i = 0; i < data.length; i++) {
      acc = (acc << from) | data[i]; bits += from;
      while (bits >= to) { bits -= to; ret.push((acc >> bits) & maxv); }
    }
    if (pad && bits > 0) ret.push((acc << (to - bits)) & maxv);
    return ret;
  }
  function npub(hex) {
    var bytes = [];
    for (var i = 0; i < hex.length; i += 2) bytes.push(parseInt(hex.substr(i, 2), 16));
    var data = convertBits(bytes, 8, 5, true);
    var combined = data.concat(checksum('npub', data));
    var out = 'npub1';
    for (var j = 0; j < combined.length; j++) out += BECH.charAt(combined[j]);
    return out;
  }
  function shortNpub(n) { return n.slice(0, 12) + '…' + n.slice(-6); }

  // ---------------------------------------------------------------------------
  // Tiny relay client (raw WebSocket, no deps)
  // ---------------------------------------------------------------------------
  function queryRelays(filter, ms) {
    ms = ms || 4500;
    return Promise.all(RELAYS.map(function (url) {
      return new Promise(function (resolve) {
        var events = [], done = false, ws;
        var sub = 's' + Math.floor(Math.random() * 1e9).toString(36);
        function finish() { if (done) return; done = true; try { ws.close(); } catch (e) {} resolve(events); }
        try { ws = new WebSocket(url); } catch (e) { return resolve([]); }
        var timer = setTimeout(finish, ms);
        ws.onopen = function () { ws.send(JSON.stringify(['REQ', sub, filter])); };
        ws.onmessage = function (m) {
          var d; try { d = JSON.parse(m.data); } catch (e) { return; }
          if (d[0] === 'EVENT' && d[1] === sub) events.push(d[2]);
          else if (d[0] === 'EOSE' && d[1] === sub) { clearTimeout(timer); finish(); }
        };
        ws.onerror = function () { clearTimeout(timer); finish(); };
        ws.onclose = function () { clearTimeout(timer); finish(); };
      });
    })).then(function (lists) { return [].concat.apply([], lists); });
  }

  function publish(event) {
    RELAYS.forEach(function (url) {
      try {
        var ws = new WebSocket(url);
        ws.onopen = function () { ws.send(JSON.stringify(['EVENT', event])); setTimeout(function () { try { ws.close(); } catch (e) {} }, 1200); };
      } catch (e) {}
    });
  }

  // ---------------------------------------------------------------------------
  // Load + render
  // ---------------------------------------------------------------------------
  var githubSupporters = [];
  var nostrSupporters = [];

  function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch (e) { return ''; }
  }

  function loadGitHub() {
    return fetch('supporters.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { supporters: [] }; })
      .then(function (j) { githubSupporters = (j && j.supporters) || []; })
      .catch(function () { githubSupporters = []; });
  }

  function loadNostr() {
    // 1) support notes  2) deletions, to honour NIP-09 self-removals
    return queryRelays({ kinds: [1], '#t': [NOSTR_TAG], limit: 300 }).then(function (notes) {
      var byId = {}, authors = {};
      notes.forEach(function (e) { byId[e.id] = e; authors[e.pubkey] = 1; });
      var authorList = Object.keys(authors);
      if (!authorList.length) { nostrSupporters = []; return; }
      return queryRelays({ kinds: [5], authors: authorList, limit: 500 }).then(function (dels) {
        var deleted = {};
        dels.forEach(function (e) {
          (e.tags || []).forEach(function (t) { if (t[0] === 'e') deleted[t[1]] = 1; });
        });
        // newest note per author that isn't deleted
        var perAuthor = {};
        Object.keys(byId).forEach(function (id) {
          if (deleted[id]) return;
          var e = byId[id];
          if (!perAuthor[e.pubkey] || e.created_at > perAuthor[e.pubkey].created_at) perAuthor[e.pubkey] = e;
        });
        nostrSupporters = Object.keys(perAuthor).map(function (pk) {
          var e = perAuthor[pk];
          var n = npub(pk);
          return { platform: 'nostr', id: e.id, npub: n, url: 'https://njump.me/' + n, date: new Date(e.created_at * 1000).toISOString() };
        });
      });
    }).catch(function () { nostrSupporters = []; });
  }

  function render() {
    var g = githubSupporters.length, n = nostrSupporters.length, total = g + n;
    document.getElementById('total').textContent = total;
    document.getElementById('n-github').textContent = g;
    document.getElementById('n-nostr').textContent = n;
    var max = Math.max(g, n, 1);
    document.getElementById('bar-github').style.width = (g / max * 100) + '%';
    document.getElementById('bar-nostr').style.width = (n / max * 100) + '%';

    var all = githubSupporters.map(function (s) {
      return { platform: 'github', name: s.name || s.handle, sub: '@' + s.handle, url: s.url, avatar: s.avatar, date: s.date };
    }).concat(nostrSupporters.map(function (s) {
      return { platform: 'nostr', name: shortNpub(s.npub), sub: s.npub, url: s.url, avatar: null, date: s.date };
    }));
    all.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

    var feed = document.getElementById('feed');
    if (!all.length) { feed.innerHTML = '<div class="empty">No supporters yet — be the first ✊</div>'; return; }
    feed.innerHTML = all.map(function (s) {
      var av = s.avatar
        ? '<span class="avatar"><img src="' + s.avatar + '" alt="" loading="lazy"></span>'
        : '<span class="avatar">' + (s.platform === 'nostr' ? '🔑' : '🐙') + '</span>';
      return '<div class="row">' + av +
        '<div class="who"><div class="name"><a href="' + s.url + '" target="_blank" rel="noopener">' + esc(s.name) + '</a></div>' +
        '<div class="meta">' + esc(s.sub) + ' · ' + fmtDate(s.date) + '</div></div>' +
        '<span class="chip ' + s.platform + '">' + (s.platform === 'nostr' ? 'Nostr' : 'GitHub') + '</span></div>';
    }).join('');
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------------------------------------------------------------------------
  // Nostr sign / remove (NIP-07 + NIP-09)
  // ---------------------------------------------------------------------------
  function refreshNostrButton() {
    var note = document.getElementById('nostr-note');
    var btn = document.getElementById('nostr-btn');
    var saved = localStorage.getItem(LS_KEY);
    if (saved) {
      btn.outerHTML = '<button class="btn danger" id="nostr-btn" type="button">Remove my Nostr support ✕</button>';
      document.getElementById('nostr-btn').addEventListener('click', removeNostr);
      note.style.color = 'var(--green)';
      note.textContent = '✓ You support via Nostr.';
    }
  }

  function signSupport() {
    var note = document.getElementById('nostr-note');
    if (!window.nostr) {
      note.textContent = 'No Nostr extension found. Install a NIP-07 signer (Alby, nos2x) to sign with your key.';
      return;
    }
    var ev = {
      kind: 1,
      created_at: Math.floor(Date.now() / 1000),
      tags: [['t', NOSTR_TAG], ['r', PAGE_URL]],
      content: 'I support LowAI ✊ — frugal, local, free AI. #' + NOSTR_TAG
    };
    note.style.color = 'var(--text-muted)';
    note.textContent = 'Waiting for your signer…';
    window.nostr.signEvent(ev).then(function (signed) {
      publish(signed);
      localStorage.setItem(LS_KEY, signed.id);
      note.style.color = 'var(--green)';
      note.textContent = '✓ Signed and published. Welcome ✊';
      setTimeout(function () { reload(); refreshNostrButton(); }, 1800);
    }).catch(function () { note.style.color = 'var(--amber)'; note.textContent = 'Signing cancelled.'; });
  }

  function removeNostr() {
    var note = document.getElementById('nostr-note');
    var id = localStorage.getItem(LS_KEY);
    if (!window.nostr || !id) return;
    var ev = { kind: 5, created_at: Math.floor(Date.now() / 1000), tags: [['e', id]], content: 'Removing my LowAI support.' };
    note.style.color = 'var(--text-muted)';
    note.textContent = 'Waiting for your signer…';
    window.nostr.signEvent(ev).then(function (signed) {
      publish(signed);
      localStorage.removeItem(LS_KEY);
      note.style.color = 'var(--text-muted)';
      note.textContent = 'Removed. It may take a moment to clear from relays.';
      var btn = document.getElementById('nostr-btn');
      btn.outerHTML = '<button class="btn" id="nostr-btn" type="button">Sign with Nostr ✦</button>';
      document.getElementById('nostr-btn').addEventListener('click', signSupport);
      setTimeout(reload, 2000);
    }).catch(function () { note.style.color = 'var(--amber)'; note.textContent = 'Signing cancelled.'; });
  }

  function reload() { return Promise.all([loadGitHub(), loadNostr()]).then(render); }

  document.getElementById('nostr-btn').addEventListener('click', signSupport);
  refreshNostrButton();
  reload();
  
