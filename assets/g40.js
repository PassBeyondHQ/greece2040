/* Greece 2040 site script: sign-up forms (Kit), share codes and UTM attribution, click events. No cookies, no storage.
   Built by website/web.py; do not edit in the site repo. */
(function () {
  var q = new URLSearchParams(location.search), keep = {};
  ['ref', 'utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) {
    var v = (q.get(k) || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 40); if (v) keep[k] = v;
  });
  if (keep.ref && !/^[a-z0-9]{4,16}$/.test(keep.ref)) delete keep.ref;
  var src = (q.get('src') || '').replace(/[^a-zA-Z0-9:/_.#-]/g, '').slice(0, 80);
  function ev(name, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: title || name, event: true }); } catch (e) {}
  }
  window.g40ev = ev;
  function fill() {
    document.querySelectorAll('form.g40-signup').forEach(function (f) {
      var set = function (n, v) { var i = f.querySelector('input[name="fields[' + n + ']"]'); if (i && v && !i.value) i.value = v; };
      set('referrer', keep.ref); set('utm_source', keep.utm_source); set('utm_medium', keep.utm_medium); set('utm_campaign', keep.utm_campaign);
      if (src && f.getAttribute('data-g40-form') === 'full') { var s = f.querySelector('input[name="fields[source]"]'); if (s) s.value = 'subscribe:' + src; }
      var t = (q.get('topic') || '').replace(/[^a-z_]/g, '');
      if (t) { var c = f.querySelector('[data-interest][value="' + t + '"]'); if (c) c.checked = true; }
    });
    if (Object.keys(keep).length) document.querySelectorAll('a[href]').forEach(function (a) {   // attribution rides along on links within the site
      try { var u = new URL(a.getAttribute('href'), location.href); if (u.origin !== location.origin || u.origin === 'null') return;
        Object.keys(keep).forEach(function (k) { if (!u.searchParams.has(k)) u.searchParams.set(k, keep[k]); }); a.href = u.href; } catch (e) {}
    });
  }
  document.addEventListener('submit', function (evt) {
    var f = evt.target; if (!f.matches || !f.matches('form.g40-signup')) return;
    var email = f.querySelector('[name="email_address"]'), msg = f.querySelector('.g40-msg'), kind = f.getAttribute('data-g40-form') || 'form';
    var consent = f.querySelector('[name="fields[panel_consent]"]');
    if (!email || !email.value || (email.validity && email.validity.typeMismatch)) { evt.preventDefault(); if (email) email.focus(); return; }
    if (consent && !consent.checked) { evt.preventDefault(); consent.focus(); return; }
    var picked = Array.prototype.map.call(f.querySelectorAll('[data-interest]:checked'), function (c) { return c.value; });
    var hid = f.querySelector('[name="fields[interests]"]'); if (hid) hid.value = picked.join(',');
    var show = function (t) { if (msg) { msg.textContent = t; msg.hidden = false; } };
    var el = (f.closest('[lang]') || document.documentElement).getAttribute('lang') === 'el';
    var T = el ? { off: 'Ευχαριστούμε. Οι εγγραφές ανοίγουν σε λίγες ημέρες· τίποτα δεν στάλθηκε ούτε αποθηκεύτηκε.', ok: 'Σχεδόν έτοιμο: ελέγξτε το email σας και πατήστε τον σύνδεσμο επιβεβαίωσης.', bad: 'Ελέγξτε τη διεύθυνση email.' }
               : { off: 'Thank you. Sign-up opens in the next few days; nothing was sent or stored. Until then, the RSS feeds at greece2040.com/feeds/ carry every update.', ok: 'Nearly done: check your inbox and click the link to confirm.', bad: 'Please check your email address.' };
    if (f.hasAttribute('data-g40-off') || f.getAttribute('action') === '#') {        // no Kit form id yet: nothing is sent or stored
      evt.preventDefault(); ev('signup-intent-' + kind, 'Sign-up before Kit was connected');
      show(T.off);
      return;
    }
    ev('signup-' + kind, 'Newsletter sign-up');
    if (!window.fetch || !window.FormData) return;                                    // old browser: normal post to Kit
    evt.preventDefault();
    var btn = f.querySelector('button'); if (btn) btn.disabled = true;
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { 'Accept': 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json().catch(function () { return {}; }); })
      .then(function (j) { if (j && j.status === 'failed') { show((j.errors && j.errors.messages && !el) ? j.errors.messages.join(' ') : T.bad); if (btn) btn.disabled = false; return; }
        ev('signup-ok-' + kind, 'Kit accepted the sign-up'); show(T.ok); if (btn) btn.hidden = true;
        var next = f.getAttribute('data-after'); if (next) setTimeout(function () { location.href = next; }, 1800); })
      .catch(function () { if (btn) btn.disabled = false; f.submit(); });             // fall back to Kit's own page
  }, true);
  document.addEventListener('click', function (evt) {
    var b = evt.target.closest && evt.target.closest('[data-g40-copy]');
    if (b) { var id = b.getAttribute('data-g40-copy') || ''; ev(/^rp/.test(id) ? 'republish-copy' : 'embed-copy', id); return; }
    var a = evt.target.closest && evt.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '', u; try { u = new URL(h, location.href); } catch (e) { return; }
    var tag = a.getAttribute('data-g40-ev');
    if (tag === 'follow' || a.hasAttribute('data-g40-follow')) { ev('follow-' + (a.getAttribute('data-g40-follow') || u.hostname), u.href); return; }
    if (a.hasAttribute('download') || /\.(csv|json|xlsx|pdf|png|svg|zip)$/i.test(u.pathname)) { ev('download-' + u.pathname.split('/').pop(), u.pathname); return; }
    if (/^\/feeds\/.+\.xml$/.test(u.pathname)) { ev('rss-' + u.pathname.split('/').pop(), u.pathname); return; }
    if (/(^|\.)(x\.com|twitter\.com|linkedin\.com|bsky\.app|threads\.net|facebook\.com|reddit\.com|wa\.me|whatsapp\.com|t\.me)$/.test(u.hostname) && /share|intent|submit|send/.test(u.href)) { ev('share-' + u.hostname, location.pathname); return; }
    if (u.origin !== location.origin && /^https?:/.test(u.protocol)) ev('outbound-' + u.hostname, u.href);
  });
  // grouped site menus (<details class="nv-g">): one open at a time; Escape or a click outside closes them
  document.addEventListener('toggle', function (evt) {
    var d = evt.target; if (!d.classList || !d.classList.contains('nv-g') || !d.open) return;
    document.querySelectorAll('details.nv-g[open]').forEach(function (o) { if (o !== d) o.open = false; });
  }, true);
  document.addEventListener('keydown', function (evt) {
    if (evt.key !== 'Escape') return; var o = document.querySelector('details.nv-g[open]'); if (!o) return;
    o.open = false; var s = o.querySelector('summary'); if (s) s.focus();
  });
  document.addEventListener('click', function (evt) {
    if (evt.target.closest && evt.target.closest('details.nv-g')) return;
    document.querySelectorAll('details.nv-g[open]').forEach(function (o) { o.open = false; });
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
