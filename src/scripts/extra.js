// --- Context management systems: Agents.md addons phrases ---
    (function () {
      var PROFILES = {
        plan: {
          label: 'Plan & Review',
          desc: 'For reviewing status, suggesting pending ideas, and structuring next steps with clear tradeoffs.',
          phrases: [
            "Route each need to its owner; read the owner's rules, not a copy.",
            "Real data — follow the standards; write N/A or missing when a value is absent; never invent rows.",
            "Numbered batches — use 01–0n for sections and one continuous 1–N sequence per batch.",
            "Further polishings — suggest next steps at a similar conflict level; give the con of every suggestion.",
            "Surface assumptions, tradeoffs, and uncertainty before they become rework.",
            "Decision language — propose without confrontational language or overconfirming assumptions.",
            "Summarize what changed, why, and any remaining risks.",
            "When blocked, provide the best safe next action instead of guessing."
          ]
        },
        code: {
          label: 'Code & Fix',
          desc: 'For implementing features, fixing bugs, and delivering reviewable code changes.',
          phrases: [
            "Preserve existing project conventions and patterns unless there is a clear reason to change them.",
            "Changes — edit only what was asked; do not reformat the rest.",
            "Favor small, reviewable steps and explain what was validated.",
            "Call out likely regression risks or edge cases explicitly.",
            "Use existing tools and scripts before introducing new dependencies.",
            "Do not claim checks passed unless they were actually run.",
            "Summarize what changed, why, and any remaining risks.",
            "When blocked, provide the best safe next action instead of guessing."
          ]
        },
        docs: {
          label: 'Docs & Data',
          desc: 'For docs, content cleanup, data hygiene, and structured reporting.',
          phrases: [
            "Duplicates — merge or delete; never add a third copy; integrate into existing chapters when possible.",
            "Real data — follow the standards; write N/A or missing when a value is absent; never invent rows.",
            "Pointers — always add full https://flove.org/... URLs; resolve locally first.",
            "Numbered batches — use 01–0n for sections and one continuous 1–N sequence per batch.",
            "Interaction — answer in the language of the last message; ask only when destructive or ambiguous.",
            "Keep generated files and source-of-truth files clearly separated.",
            "Summarize what changed, why, and any remaining risks.",
            "Surface assumptions, tradeoffs, and uncertainty before they become rework."
          ]
        },
        safe: {
          label: 'Safe Refactor',
          desc: 'For refactors, migrations, and changes where regressions or shared workflows matter.',
          phrases: [
            "Ask before destructive actions or changes that affect shared workflows.",
            "Prefer reversible changes and note migration or rollback considerations.",
            "Call out likely regression risks or edge cases explicitly.",
            "Favor small, reviewable steps and explain what was validated.",
            "Do not claim checks passed unless they were actually run.",
            "Changes — edit only what was asked; do not reformat the rest.",
            "Use existing tools and scripts before introducing new dependencies.",
            "Summarize what changed, why, and any remaining risks."
          ]
        },
        explore: {
          label: 'Explore Fast',
          desc: 'For quick exploration and low-risk tasks where token/attention cost matters most.',
          phrases: [
            "Changes — edit only what was asked; do not reformat the rest.",
            "When blocked, provide the best safe next action instead of guessing.",
            "Summarize what changed, why, and any remaining risks.",
            "Ask before destructive actions or changes that affect shared workflows."
          ]
        },
        flove: {
          label: 'Flove',
          phrases: [
            "Changes — edit only what was asked; do not reformat the rest.",
            "Duplicates — merge or delete; never add a third copy; integrate into existing chapters when possible.",
            "Real data — follow the standards; write N/A or missing when a value is absent; never invent rows.",
            "Interaction — answer in the language of the last message; ask only when destructive or ambiguous.",
            "Pointers — always add full https://flove.org/... URLs; resolve locally first.",
            "Numbered batches — use 01–0n for sections and one continuous 1–N sequence per batch.",
            "Further polishings — suggest next steps at a similar conflict level; give the con of every suggestion.",
            "Decision language — propose without confrontational language or overconfirming assumptions.",
            "Route each need to its owner; read the owner's rules, not a copy.",
            "Broaden the advisory decision profile to cover operating doubts and recommendations.",
            "Advisory decisions change recommendations, not whether a question is asked.",
            "Only a domain named in delegated removes a question; apply rules per case."
          ]
        }
      };

      var active = null;
      var state = {};
      Object.keys(PROFILES).forEach(function (k) {
        state[k] = { phrases: PROFILES[k].phrases, items: PROFILES[k].phrases.map(function (t) { return { text: t, checked: false }; }), page: 0 };
      });

      var list = document.getElementById('phraseList');
      var profileDesc = document.getElementById('profileDesc');
      var moreBtn = document.getElementById('phrasesMore');
      var resetBtn = document.getElementById('phrasesReset');
      var managerBtn = document.getElementById('phrasesManager');
      var copyBtn = document.getElementById('copyPromptBtn');
      var copyOutput = document.getElementById('copyOutput');
      var copyOutputText = document.getElementById('copyOutputText');
      var status = document.getElementById('copyStatus');
      var decisionWrap = document.getElementById('decisionProfileWrap');
      var decisionCb = document.getElementById('decisionProfile');
      var decisionExplain = document.getElementById('decisionProfileExplain');
      if (!list || !copyBtn) return;

      function visibleCount(d) { return d.page >= 5 ? d.items.length : 4 + d.page * 4; }
      function render() {
        document.querySelectorAll('.profile-chip').forEach(function (btn) {
          var on = !!active && btn.getAttribute('data-profile') === active;
          btn.classList.toggle('active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        list.innerHTML = '';
        if (!active) {
          if (profileDesc) profileDesc.textContent = '';
          if (moreBtn) moreBtn.classList.add('hidden');
          if (resetBtn) resetBtn.classList.add('hidden');
          if (managerBtn) managerBtn.classList.add('hidden');
          if (decisionWrap) decisionWrap.hidden = true;
          return;
        }
        var p = PROFILES[active];
        var d = state[active];
        if (profileDesc) profileDesc.textContent = p.desc || '';
        d.items.slice(0, visibleCount(d)).forEach(function (item) {
          var row = document.createElement('label');
          row.className = 'phrase-item ' + (active === 'flove' ? 'group-flove' : 'group-pickleai');
          var cb = document.createElement('input');
          cb.type = 'checkbox'; cb.checked = item.checked;
          cb.addEventListener('change', function () { item.checked = cb.checked; refreshOutput(); });
          var ta = document.createElement('textarea');
          ta.value = item.text;
          ta.addEventListener('input', function () { item.text = ta.value; refreshOutput(); });
          row.appendChild(cb); row.appendChild(ta); list.appendChild(row);
        });
        var atEnd = d.page >= 5 || visibleCount(d) >= d.items.length;
        if (moreBtn) moreBtn.classList.toggle('hidden', atEnd);
        if (resetBtn) resetBtn.classList.toggle('hidden', !atEnd);
        if (managerBtn) managerBtn.classList.add('hidden');
        if (decisionWrap) decisionWrap.hidden = active !== 'flove';
      }
      function buildPrompt() {
        var groups = [];
        Object.keys(PROFILES).forEach(function (k) {
          var items = [];
          state[k].items.forEach(function (item) { if (item.checked && item.text.trim()) items.push('- ' + item.text.trim()); });
          if (items.length) groups.push('[' + PROFILES[k].label + ']\n' + items.join('\n'));
        });
        if (decisionCb && decisionCb.checked) {
          groups.push('[Decisions profile]\n- Decisions profile: run a Decisions profile survey to analyze how I would deal with possible project-related and broader uncertainties. Ask targeted questions, summarize my preferences, and use them to guide recommendations while keeping case-by-case judgment explicit.');
        }
        if (!groups.length) return '';
        return 'Please review the following instructions not to conflict with my actual ones (show me before editing if so) and add them directly to my AGENTS.md file if not:\n\n' + groups.join('\n\n');
      }
      function refreshOutput() {
        if (copyOutput && !copyOutput.hidden) {
          copyOutput.hidden = true;
          if (status) status.textContent = 'Selections changed — Copy prompt to refresh.';
        }
      }
      document.querySelectorAll('.profile-chip').forEach(function (btn) {
        btn.addEventListener('click', function () {
          active = btn.getAttribute('data-profile');
          if (copyOutput) copyOutput.hidden = true;
          if (status) status.textContent = '';
          render();
        });
      });
      if (moreBtn) moreBtn.addEventListener('click', function () { if (!active) return; var d = state[active]; if (d.page < 5) { d.page += 1; render(); } });
      if (resetBtn) resetBtn.addEventListener('click', function () {
        if (!active) return;
        var d = state[active];
        d.items.forEach(function (item, i) { item.text = d.phrases[i]; item.checked = false; });
        d.page = 0; render(); if (status) status.textContent = 'Reset to defaults.';
      });
      function fallbackCopy(text, done) {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { if (status) status.textContent = 'Copy failed.'; }
        document.body.removeChild(ta);
      }
      if (copyBtn) copyBtn.addEventListener('click', function () {
        var text = copyOutput && !copyOutput.hidden ? copyOutputText.value : buildPrompt();
        if (!text.trim()) { if (status) status.textContent = 'Select at least one phrase.'; return; }
        if (copyOutput) { copyOutput.hidden = false; copyOutputText.value = text; }
        function done() { if (status) status.textContent = ''; }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        else fallbackCopy(text, done);
      });
      if (decisionCb) decisionCb.addEventListener('change', function () { if (decisionExplain) decisionExplain.hidden = !decisionCb.checked; refreshOutput(); });
      render();
    })();

    // --- Read more opens full comparison ---
    (function(){
      var btn = document.getElementById('whyPickleAI');
      var modal = document.getElementById('whyPickleFull');
      if (!btn || !modal) return;
      btn.addEventListener('click', function(){ modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); modal.removeAttribute('inert'); });
    })();

    // --- CMS skills expandable items + modal ---
    (function () {
      document.querySelectorAll('.cms-item').forEach(function (item) {
        item.addEventListener('click', function (e) {
          if (e.target.closest('a')) return;
          var open = item.classList.toggle('open');
          var head = item.querySelector('.cms-item-head');
          if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      });
      var modal = document.getElementById('cmsModal');
      var openBtn = document.getElementById('cmsReadMore');
      var closeBtn = document.getElementById('cmsModalClose');
      if (!modal || !openBtn) return;
      function close() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); modal.setAttribute('inert', ''); }
      openBtn.addEventListener('click', function () { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); modal.removeAttribute('inert'); });
      if (closeBtn) closeBtn.addEventListener('click', close);
      modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
    })();


    // --- Why Pickle full article modal ---
    (function () {
      var modal = document.getElementById('whyPickleFull');
      var closeBtn = document.getElementById('whyPickleFullClose');
      var backBtn = document.getElementById('whyPickleFullBack');
      if (!modal) return;
      function close() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); modal.setAttribute('inert', ''); }
      if (closeBtn) closeBtn.addEventListener('click', close);
      if (backBtn) backBtn.addEventListener('click', close);
      modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
    })();

    // --- Back to top ---
    (function () {
      var btn = document.getElementById('backToTop');
      if (!btn) return;
      btn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    })();
