/* NeuroZesty site search.
   Drop-in: <script src="site-search.js" defer></script> before </body> on any page.
   On first use it reads the site's own pages (same folder), indexes headings and the text under them,
   and caches the result for the tab. No list to maintain: new .html pages linked from the site are picked up. */
(function () {
  if (window.__nzSearch) return;
  window.__nzSearch = true;

  var SEED = ['index.html', 'neuroeval-finder.html', 'florida.html', 'find-aba.html', 'college-to-career.html', 'journal.html', 'preorder.html'];
  var KEY = 'nz-search-v5';
  var idx = null, loading = null, opener = null;

  /* ---------- styles ---------- */
  var st = document.createElement('style');
  st.textContent =
    '.nzs-btn{display:inline-flex;align-items:center;gap:8px;font:700 14px/1 var(--font-body,system-ui,sans-serif);color:var(--ink,#1B2F6B);background:#fff;border:1.5px solid var(--line,#E1E6F2);border-radius:999px;padding:10px 16px;cursor:pointer;white-space:nowrap}' +
    '.nzs-btn:hover{background:var(--panel,#F6F8FD)}' +
    '.nzs-btn svg{width:16px;height:16px}' +
    '.nzs-btn kbd{font:600 11px var(--font-body,system-ui,sans-serif);color:var(--muted,#5E6786);border:1px solid var(--line,#E1E6F2);border-radius:6px;padding:2px 6px}' +
    '@media(max-width:700px){.nzs-btn kbd{display:none}}' +
    '.nzs-float{position:fixed;top:12px;right:12px;z-index:90;box-shadow:0 8px 24px rgba(27,47,107,.14)}' +
    '.nzs{position:fixed;inset:0;z-index:100;background:rgba(27,47,107,.45);display:none;align-items:flex-start;justify-content:center;padding:8vh 16px 16px}' +
    '.nzs.open{display:flex}' +
    '.nzs-box{background:#fff;width:100%;max-width:640px;max-height:80vh;border-radius:24px;box-shadow:0 30px 80px rgba(27,47,107,.35);display:flex;flex-direction:column;overflow:hidden;font-family:var(--font-body,system-ui,sans-serif)}' +
    '.nzs-row{display:flex;gap:8px;padding:14px;border-bottom:1px solid var(--line,#E1E6F2)}' +
    '.nzs-row input{flex:1;font:inherit;font-size:17px;color:var(--ink,#1B2F6B);border:1.5px solid #C9D1E6;border-radius:14px;padding:12px 14px;min-width:0}' +
    '.nzs-row input:focus-visible,.nzs a:focus-visible,.nzs button:focus-visible,.nzs-btn:focus-visible{outline:3px solid var(--aqua-ink,#0E7C86);outline-offset:2px}' +
    '.nzs-x{font:700 14px var(--font-body,system-ui,sans-serif);border:0;background:var(--panel,#F6F8FD);color:var(--ink,#1B2F6B);border-radius:12px;padding:0 14px;cursor:pointer}' +
    '.nzs-res{overflow:auto;padding:8px 10px 14px}' +
    '.nzs-h{font:700 12px var(--font-body,system-ui,sans-serif);letter-spacing:.09em;text-transform:uppercase;color:var(--pink-ink,#B0245F);padding:10px 8px 4px}' +
    '.nzs-res a{display:block;text-decoration:none;border-radius:14px;padding:10px 12px;color:var(--body,#3F4A6B)}' +
    '.nzs-res a:hover,.nzs-res a:focus{background:var(--tint-aqua,#E3F5F7)}' +
    '.nzs-t{display:block;font:700 16px var(--font-display,system-ui,sans-serif);color:var(--ink,#1B2F6B)}' +
    '.nzs-p{display:block;font-size:12.5px;color:var(--aqua-ink,#0E7C86);font-weight:700;margin-top:1px}' +
    '.nzs-s{display:block;font-size:14px;line-height:1.45;color:var(--muted,#5E6786);margin-top:3px}' +
    '.nzs mark{background:var(--tint-gold,#FFF6D9);color:inherit;border-radius:3px;padding:0 1px}' +
    '.nzs-msg{padding:18px 12px;color:var(--muted,#5E6786);font-size:15px}' +
    '@media (prefers-reduced-motion:reduce){*{transition:none!important}}';
  document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function anchorOf(h) {
    for (var n = h; n && n.nodeType === 1; n = n.parentElement) {
      if (n.id && n.id.length < 60 && !/^(root|app|top)$/i.test(n.id)) return n.id;
    }
    return '';
  }

  function parse(url, html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var links = [];
    doc.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      var m = /^(?![a-z]+:|\/\/|#)([\w\-\/]+\.html)(?:#.*)?$/i.exec(h);
      if (m && links.indexOf(m[1]) < 0) links.push(m[1]);
    });
    doc.querySelectorAll('script,style,noscript,svg,template,header,nav').forEach(function (n) { n.remove(); });
    doc.querySelectorAll('[hidden]').forEach(function (n) { if (!/^view-/.test(n.id || '')) n.remove(); });
    var title = clean(doc.title || '').replace(/\s*[|–—-]\s*(NeuroZesty.*|Find ABA)$/i, '') || url;
    var out = [];
    doc.querySelectorAll('h1,h2,h3,h4').forEach(function (h) {
      var t = clean(h.textContent);
      if (!t || t.length > 140) return;
      var body = [], n = h.nextElementSibling, c = 0;
      while (n && c < 6 && !/^H[1-4]$/.test(n.tagName) && !n.querySelector('h1,h2,h3,h4')) { body.push(clean(n.textContent)); n = n.nextElementSibling; c++; }
      var txt = body.join(' ').slice(0, 400);
      if (txt.length < 60) {
        var box = h.closest('.product,.card,.path,.step,article,li,section');
        if (box) txt = clean(box.textContent).replace(t, '').trim().slice(0, 400);
      }
      var id = anchorOf(h);
      out.push({ t: t, b: txt, u: url + (id ? '#' + id : ''), p: title });
    });
    return { title: title, entries: out, links: links };
  }

  function load() {
    if (idx) return Promise.resolve(idx);
    if (loading) return loading;
    try { var c = sessionStorage.getItem(KEY); if (c) { idx = JSON.parse(c); return Promise.resolve(idx); } } catch (e) {}
    var seen = {}, pages = [], all = [];
    function fetchPage(u) {
      if (seen[u]) return Promise.resolve([]);
      seen[u] = 1;
      return fetch(u, { credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.text() : Promise.reject(new Error('bad')); })
        .then(function (h) { var p = parse(u, h); pages.push({ u: u, t: p.title }); all = all.concat(p.entries); return p.links; })
        .catch(function () { return []; });
    }
    loading = Promise.all(SEED.map(fetchPage)).then(function (ls) {
      var extra = [];
      ls.forEach(function (l) { l.forEach(function (u) { if (!seen[u] && extra.indexOf(u) < 0 && extra.length < 10) extra.push(u); }); });
      return Promise.all(extra.map(fetchPage));
    }).then(function () {
      var uniq = {}, entries = [];
      all.forEach(function (e) { var k = e.t + '|' + e.u; if (!uniq[k]) { uniq[k] = 1; entries.push(e); } });
      pages.sort(function (a, b) { return SEED.indexOf(a.u) - SEED.indexOf(b.u); });
      idx = { pages: pages, entries: entries };
      if (entries.length) { try { sessionStorage.setItem(KEY, JSON.stringify(idx)); } catch (e) {} }
      loading = null;
      return idx;
    });
    return loading;
  }

  function search(q) {
    var toks = q.toLowerCase().split(/\s+/).filter(Boolean), res = [];
    if (!toks.length) return res;
    idx.entries.forEach(function (e) {
      var t = e.t.toLowerCase(), b = e.b.toLowerCase(), p = e.p.toLowerCase(), s = 0, ok = true;
      toks.forEach(function (k) {
        var ti = t.indexOf(k), inB = b.indexOf(k) > -1, inP = p.indexOf(k) > -1;
        if (ti < 0 && !inB && !inP) ok = false;
        if (ti > -1) s += (ti === 0 || t.charAt(ti - 1) === ' ') ? 6 : 4;
        if (inB) s += 1;
        if (inP) s += 1;
      });
      if (ok) res.push({ e: e, s: s });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    return res.slice(0, 12);
  }

  function snippet(b, toks) {
    var l = b.toLowerCase(), i = -1;
    for (var j = 0; j < toks.length && i < 0; j++) i = l.indexOf(toks[j]);
    if (i < 0) return b.slice(0, 150) + (b.length > 150 ? '…' : '');
    var s = Math.max(0, i - 50);
    return (s ? '…' : '') + b.slice(s, s + 150) + (b.length > s + 150 ? '…' : '');
  }

  function hl(text, toks) {
    var frag = document.createDocumentFragment();
    if (!toks.length) { frag.appendChild(document.createTextNode(text)); return frag; }
    var re = new RegExp('(' + toks.map(esc).join('|') + ')', 'ig');
    text.split(re).forEach(function (part, i) {
      if (i % 2) frag.appendChild(el('mark', null, part)); else if (part) frag.appendChild(document.createTextNode(part));
    });
    return frag;
  }

  /* ---------- UI ---------- */
  var root = el('div', 'nzs');
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Search NeuroZesty');
  var box = el('div', 'nzs-box'), row = el('div', 'nzs-row');
  var input = el('input'); input.type = 'search'; input.placeholder = 'Search tools, guides, journals, shirts…'; input.setAttribute('aria-label', 'Search the site'); input.autocomplete = 'off';
  var closeBtn = el('button', 'nzs-x', 'Close'); closeBtn.type = 'button';
  var out = el('div', 'nzs-res'); out.setAttribute('aria-live', 'polite');
  row.appendChild(input); row.appendChild(closeBtn); box.appendChild(row); box.appendChild(out); root.appendChild(box);
  document.body.appendChild(root);

  function message(t) { out.textContent = ''; out.appendChild(el('div', 'nzs-msg', t)); }

  function item(href, title, page, text, toks) {
    var a = el('a'); a.href = href;
    var t = el('span', 'nzs-t'); t.appendChild(hl(title, toks)); a.appendChild(t);
    if (page) a.appendChild(el('span', 'nzs-p', page));
    if (text) { var s = el('span', 'nzs-s'); s.appendChild(hl(text, toks)); a.appendChild(s); }
    a.addEventListener('click', close);
    return a;
  }

  function render() {
    var q = input.value.trim();
    if (!idx) { message('Looking through the site…'); return; }
    if (!idx.entries.length) { message("Search can't read the pages right now. Please open the live site and try again."); return; }
    if (!q) {
      out.textContent = ''; out.appendChild(el('div', 'nzs-h', 'Pages'));
      idx.pages.forEach(function (p) { out.appendChild(item(p.u, p.t, '', '', [])); });
      return;
    }
    var toks = q.toLowerCase().split(/\s+/).filter(Boolean), res = search(q);
    if ((/\b(neuroeval|provider finder)\b/i.test(q) || (/\b(adhd|autism|asd|audhd|dyslexia|dysgraphia|dyscalculia|sensory|auditory|speech|ocd|anxiety|bipolar|developmental|neuropsych\w*|psycholog\w*|psychiatr\w*|tourette|learning)\b/i.test(q) && /\b(test\w*|evaluat\w*|diagnos\w*|provider\w*|where|find|assess\w*)\b/i.test(q)))) {
      res = [{e:{t:'NeuroEval Finder: Find an evaluation',b:'Search Florida ZIP codes for autism, ADHD, learning, sensory, mental health and other evaluation providers.',u:'neuroeval-finder.html',p:'Parent Resource Finder'},s:999}].concat(res.filter(function(r){return r.e.u.split('#')[0] !== 'neuroeval-finder.html';}));
    }
    out.textContent = '';
    if (!res.length) { message('Nothing found for "' + q + '". Try a simpler word, like "IEP", "journal" or "ABA".'); return; }
    res.forEach(function (r) { out.appendChild(item(r.e.u, r.e.t, r.e.p, snippet(r.e.b, toks), toks)); });
  }

  function open() {
    opener = document.activeElement;
    root.classList.add('open'); document.body.style.overflow = 'hidden';
    input.focus(); render();
    load().then(render);
  }
  function close() {
    root.classList.remove('open'); document.body.style.overflow = '';
    if (opener && opener.focus) { try { opener.focus(); } catch (e) {} }
  }

  input.addEventListener('input', render);
  closeBtn.addEventListener('click', close);
  root.addEventListener('mousedown', function (e) { if (e.target === root) close(); });
  root.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    var links = Array.prototype.slice.call(out.querySelectorAll('a'));
    var i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0]) && (links[i + 1] || links[0]).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) links[i - 1].focus(); else input.focus(); }
    else if (e.key === 'Enter' && document.activeElement === input && links[0]) { e.preventDefault(); links[0].click(); window.location.href = links[0].href; }
  });
  document.addEventListener('keydown', function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || '';
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !root.classList.contains('open')) { e.preventDefault(); open(); }
  });

  var btn = el('button', 'nzs-btn'); btn.type = 'button'; btn.setAttribute('aria-label', 'Search the site');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Search</span><kbd>/</kbd>';
  btn.addEventListener('click', open);
  var host = document.querySelector('header .links') || document.querySelector('header .nav') || document.querySelector('header');
  if (host) host.insertBefore(btn, host.firstChild); else { btn.classList.add('nzs-float'); document.body.appendChild(btn); }
  /* ---------- Make CareMatch easy to find ---------- */
  function addCareMatchLinks() {
    var here = (location.pathname.split('/').pop() || 'index.html');
    function mk(inMobile) {
      var a = el('a'); a.href = 'find-aba.html';
      a.appendChild(el('b', null, 'CareMatch™: Find ABA'));
      a.appendChild(el('small', null, 'One form, many providers'));
      return a;
    }
    /* desktop dropdown: the .dd whose button says "Parent" */
    document.querySelectorAll('.dd').forEach(function (dd) {
      var b = dd.querySelector('.ddbtn'), m = dd.querySelector('.ddmenu');
      if (!b || !m || !/parent/i.test(b.textContent) || m.querySelector('a[href^="find-aba"]')) return;
      m.insertBefore(mk(false), m.firstChild);
    });
    /* mobile accordion: the group whose summary says "Parent" */
    document.querySelectorAll('.mmg').forEach(function (g) {
      var s = g.querySelector('summary');
      if (!s || !/parent/i.test(s.textContent) || g.querySelector('a[href^="find-aba"]')) return;
      var a = mk(true); g.insertBefore(a, s.nextSibling);
    });
    /* homepage banner, dismissible for the visit */
    var onHome = /(^|\/)(index\.html)?$/.test(location.pathname);
    var hdr = document.querySelector('header');
    var dismissed = false;
    try { dismissed = sessionStorage.getItem('nz-cm-bar') === '1'; } catch (e) {}
    if (onHome && hdr && !dismissed && !document.getElementById('nz-cm-bar')) {
      var bar = el('div'); bar.id = 'nz-cm-bar';
      bar.style.cssText = 'background:var(--tint-gold,#FFF6D9);border-bottom:1px solid var(--line,#E1E6F2);padding:10px 16px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;font:500 15px var(--font-body,system-ui,sans-serif);color:var(--ink,#1B2F6B);text-align:center';
      bar.appendChild(el('span', null, 'New: finding ABA therapy just got easier.'));
      var go = el('a', null, 'Try CareMatch™'); go.href = 'find-aba.html';
      go.style.cssText = 'font-weight:700;color:var(--ink,#1B2F6B);border-bottom:2px solid var(--orange,#F58426);text-decoration:none';
      var x = el('button', null, '×'); x.type = 'button'; x.setAttribute('aria-label', 'Dismiss');
      x.style.cssText = 'border:0;background:none;font-size:22px;line-height:1;cursor:pointer;color:var(--muted,#5E6786);padding:0 6px';
      x.addEventListener('click', function () { bar.remove(); try { sessionStorage.setItem('nz-cm-bar', '1'); } catch (e) {} });
      bar.appendChild(go); var adhdGo=el('a',null,'NeuroEval Finder'); adhdGo.href='neuroeval-finder.html?v=neuroeval-20261216#zip-search'; adhdGo.style.cssText='font-weight:700;color:var(--ink,#1B2F6B);border-bottom:2px solid var(--aqua,#1CB2BF);text-decoration:none'; bar.appendChild(adhdGo); bar.appendChild(x);
      hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    }
  }
  try { addCareMatchLinks(); } catch (e) {}
  function addAdhdLinks() {
    function mk() { var a = el('a'); a.href = 'neuroeval-finder.html'; a.appendChild(el('b', null, 'NeuroEval Finder')); a.appendChild(el('small', null, 'Florida-wide ZIP code search')); return a; }
    document.querySelectorAll('.dd').forEach(function(dd){var b=dd.querySelector('.ddbtn'),m=dd.querySelector('.ddmenu'); if(b&&m&&/parent/i.test(b.textContent)&&!m.querySelector('a[href="neuroeval-finder.html"]')) m.insertBefore(mk(),m.firstChild);});
    document.querySelectorAll('.mmg').forEach(function(g){var s=g.querySelector('summary');if(s&&/parent/i.test(s.textContent)&&!g.querySelector('a[href="neuroeval-finder.html"]')) g.insertBefore(mk(),s.nextSibling);});
  }
  try { addAdhdLinks(); } catch(e) {}
  /* ---------- CINA Step 1: Skills Snapshot ---------- */
  function addSkillsSnapshotLink() {
    var section = document.getElementById('career-prep') || document.getElementById('view-careerprep');
    if (!section) return false;
    var heading = null;
    section.querySelectorAll('h1,h2,h3,h4').forEach(function (h) {
      if (!heading && /^skills snapshot$/i.test(clean(h.textContent))) heading = h;
    });
    if (!heading) return false;
    var card = heading.parentElement;
    while (card && card.parentElement && card.parentElement !== section &&
           card.parentElement.querySelectorAll('h1,h2,h3,h4').length === 1) {
      card = card.parentElement;
    }
    if (!card) return false;
    if (card.querySelector('.nz-skills-link')) return true;
    card.querySelectorAll('*').forEach(function (n) {
      if (!n.children.length && /free when it opens/i.test(n.textContent)) {
        n.textContent = 'Free · Try it now';
      }
    });
    var a = el('a', 'nz-skills-link', 'Take the Skills Snapshot');
    a.href = 'skills-snapshot.html';
    a.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin-top:12px;padding:10px 18px;border-radius:999px;background:#1B2F6B;color:#fff;font:700 16px/1.3 var(--font-body,system-ui,sans-serif);text-decoration:none;border:2px solid #1B2F6B';
    a.addEventListener('focus', function () { a.style.outline = '3px solid #08717A'; a.style.outlineOffset = '3px'; });
    a.addEventListener('blur', function () { a.style.outline = ''; });
    card.appendChild(a);
    return true;
  }
  try { addSkillsSnapshotLink(); } catch (e) {}
  var snapshotObserver = new MutationObserver(function () {
    try { if (addSkillsSnapshotLink()) snapshotObserver.disconnect(); } catch (e) {}
  });
  snapshotObserver.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { try { addSkillsSnapshotLink(); } catch (e) {} });
  setTimeout(function () { try { addSkillsSnapshotLink(); } catch (e) {} }, 700);

  btn.addEventListener('focus', function () { load(); }, { once: true });
  btn.addEventListener('mouseenter', function () { load(); }, { once: true });
})();
