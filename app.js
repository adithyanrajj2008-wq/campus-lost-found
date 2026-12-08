/* =========================================================
   Campus Lost & Found — single-page app (no build step)
   Data is stored in the browser (localStorage), so the site
   works on any static host: Vercel, Netlify, GitHub Pages.
   ========================================================= */
(function () {
  'use strict';

  // ---------- Config ----------
  const CATEGORIES = [
    { name: 'Bag', icon: '🎒' }, { name: 'Phone', icon: '📱' }, { name: 'Wallet', icon: '👛' },
    { name: 'ID Card', icon: '🪪' }, { name: 'Keys', icon: '🔑' }, { name: 'Books', icon: '📚' },
    { name: 'Laptop/Charger', icon: '💻' }, { name: 'Water Bottle', icon: '🥤' }, { name: 'Other', icon: '📦' }
  ];
  const LOCATIONS = [
    'Central Library', 'Main Cafeteria', 'Main Auditorium', 'Lecture Hall Complex', 'CS Block B – Labs',
    'Mechanical Workshop', 'Sports Complex & Gym', 'Boys Hostel Block A', 'Girls Hostel Block C',
    'Parking Lot (Gate 2)', 'Admin Block', 'Campus Bus Stop'
  ];
  const HOLDING = [
    { v: 'With me (finder)', icon: '🙋' },
    { v: 'Handed to Security Office', icon: '🛡️' },
    { v: 'Library front desk', icon: '📚' }
  ];
  const EMAIL_OK = /^[^\s@]+@[^\s@]+\.(edu|ac\.in|edu\.in)$/i;
  const KEYS = { items: 'clf.items.v2', user: 'clf.user.v1', theme: 'clf.theme' };

  // ---------- Storage (safe) ----------
  function load(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }

  // ---------- Helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const iconFor = (cat) => (CATEGORIES.find((c) => c.name === cat) || CATEGORIES[8]).icon;
  const initials = (name) => (name || '?').split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  const hoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();

  function timeAgo(iso) {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' hr ago';
    if (s < 86400 * 7) return Math.floor(s / 86400) + 'd ago';
    return fmtDate(iso);
  }
  function fmtDate(iso, withTime) {
    const d = new Date(iso);
    const opts = { day: 'numeric', month: 'short' };
    if (withTime) Object.assign(opts, { hour: 'numeric', minute: '2-digit' });
    return d.toLocaleString('en-IN', opts);
  }

  // ---------- Seed data (so the site never looks empty) ----------
  function seed() {
    const demo = (name, email) => ({ name, email });
    return [
      { id: 's1', type: 'found', title: 'Silver laptop with planet stickers', category: 'Laptop/Charger', color: 'Silver', brand: 'HP',
        description: 'Left on a table on the 2nd floor reading area. Charger was not with it.', location: 'Central Library',
        date: hoursAgo(5), holding: 'Handed to Security Office', question: 'What is the sticker on the bottom-right corner of the lid?',
        answerHint: '', contact: 'In-app messages', status: 'open', owner: demo('Ananya R', 'ananya@riverside.edu'), createdAt: hoursAgo(4), responses: [] },
      { id: 's2', type: 'found', title: 'Teal steel water bottle', category: 'Water Bottle', color: 'Teal', brand: 'Milton',
        description: 'Found near the badminton courts after evening practice. Has a small dent at the bottom.', location: 'Sports Complex & Gym',
        date: hoursAgo(20), holding: 'With me (finder)', question: 'What name or initials are scratched on it?',
        contact: 'In-app messages', status: 'open', owner: demo('Karthik S', 'karthik@riverside.edu'), createdAt: hoursAgo(19), responses: [] },
      { id: 's3', type: 'lost', title: 'Black phone in clear case (sunflower sticker)', category: 'Phone', color: 'Black', brand: 'Samsung',
        description: 'Lost during lunch around 1 PM. Clear case with a sunflower sticker on the back. Lock screen is a photo of a beach.', location: 'Main Cafeteria',
        date: hoursAgo(26), contact: 'In-app messages', status: 'open', owner: demo('Meera J', 'meera@riverside.edu'), createdAt: hoursAgo(25), responses: [] },
      { id: 's4', type: 'lost', title: 'Navy blue laptop backpack', category: 'Bag', color: 'Navy blue', brand: 'Wildcraft',
        description: 'Has a keychain shaped like a guitar on the zip. Notebooks inside with my name.', location: 'Central Library',
        date: hoursAgo(48), contact: 'In-app messages', status: 'open', owner: demo('Rahul V', 'rahul@riverside.edu'), createdAt: hoursAgo(47), responses: [] },
      { id: 's5', type: 'found', title: 'Set of 3 keys on a red lanyard', category: 'Keys', color: 'Red', brand: '',
        description: 'Red college-fest lanyard with three keys, one looks like a cycle-lock key.', location: 'Campus Bus Stop',
        date: hoursAgo(30), holding: 'Library front desk', question: 'What is written on the lanyard?',
        contact: 'In-app messages', status: 'open', owner: demo('Divya P', 'divya@riverside.edu'), createdAt: hoursAgo(29), responses: [] },
      { id: 's6', type: 'lost', title: 'Student ID card – 2nd year CSE', category: 'ID Card', color: 'Blue', brand: '',
        description: 'Blue ID card holder, lost somewhere between the labs and the parking lot.', location: 'CS Block B – Labs',
        date: hoursAgo(60), contact: 'In-app messages', status: 'open', owner: demo('Arjun K', 'arjun@riverside.edu'), createdAt: hoursAgo(58), responses: [] },
      { id: 's7', type: 'found', title: 'Brown leather wallet', category: 'Wallet', color: 'Brown', brand: 'Woodland',
        description: 'Found under the seats in row F after the guest lecture.', location: 'Main Auditorium',
        date: hoursAgo(80), holding: 'Handed to Security Office', question: 'What cards or photos are inside?',
        contact: 'In-app messages', status: 'returned', owner: demo('Sneha T', 'sneha@riverside.edu'), createdAt: hoursAgo(79), responses: [] },
      { id: 's8', type: 'lost', title: 'Engineering Mathematics textbook (B.S. Grewal)', category: 'Books', color: 'Green', brand: '',
        description: 'Green cover, lots of pencil notes in chapter 4. My roll number is on the first page.', location: 'Lecture Hall Complex',
        date: hoursAgo(96), contact: 'In-app messages', status: 'open', owner: demo('Priya N', 'priya@riverside.edu'), createdAt: hoursAgo(95), responses: [] },
      { id: 's9', type: 'lost', title: 'Black wireless earbuds case', category: 'Other', color: 'Black', brand: 'boAt',
        description: 'Small black case, one earbud inside.', location: 'Main Cafeteria', date: hoursAgo(120),
        contact: 'In-app messages', status: 'returned', owner: demo('Vikram D', 'vikram@riverside.edu'), createdAt: hoursAgo(119), responses: [] },
      { id: 's10', type: 'found', title: 'Grey hoodie with college logo', category: 'Other', color: 'Grey', brand: '',
        description: 'Left on a bench outside the auditorium.', location: 'Main Auditorium', date: hoursAgo(140), holding: 'Library front desk',
        question: 'What size is it and is anything in the pocket?', contact: 'In-app messages', status: 'returned',
        owner: demo('Fatima A', 'fatima@riverside.edu'), createdAt: hoursAgo(139), responses: [] }
    ];
  }

  // ---------- State ----------
  let items = load(KEYS.items, null);
  if (!Array.isArray(items)) { items = seed(); save(KEYS.items, items); }
  let user = load(KEYS.user, null);
  const persist = () => {
    if (!save(KEYS.items, items)) toast('⚠️ Storage is full — try a smaller photo.');
  };
  const getItem = (id) => items.find((i) => i.id === id);
  const isMine = (it) => user && it.owner && it.owner.email === user.email;

  // ---------- UI primitives ----------
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    $('#toastRoot').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2800);
    setTimeout(() => el.remove(), 3200);
  }
  let modalOnClose = null;
  function openModal(html, onClose) {
    $('#modalRoot').innerHTML = `<div class="modal-bg" data-close-bg><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
    modalOnClose = onClose || null;
    const first = $('#modalRoot input, #modalRoot textarea, #modalRoot button.btn');
    if (first) setTimeout(() => first.focus(), 50);
  }
  function closeModal() {
    $('#modalRoot').innerHTML = '';
    if (modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); }
  }
  const modalHead = (title, sub) =>
    `<div class="modal__head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="x" data-action="close" aria-label="Close">×</button></div>`;

  function badge(it) {
    if (it.status === 'returned') return '<span class="badge badge--returned">Returned</span>';
    return it.type === 'lost' ? '<span class="badge badge--lost">Lost</span>' : '<span class="badge badge--found">Found</span>';
  }
  function media(it, cls) {
    return it.photo
      ? `<img src="${esc(it.photo)}" alt="${esc(it.title)}" loading="lazy">`
      : `<span aria-hidden="true">${iconFor(it.category)}</span>`;
  }
  function itemCard(it) {
    return `<a class="card" href="#/item/${esc(it.id)}">
      <div class="card__media tint-${it.type}">${media(it)}${badge(it)}</div>
      <div class="card__body">
        <span class="cat">${esc(it.category)}</span>
        <span class="card__title">${esc(it.title)}</span>
        <div class="card__meta"><span>📍 ${esc(it.location)}</span><span>🕒 ${timeAgo(it.date)}</span></div>
      </div></a>`;
  }
  function emptyState(icon, title, text, cta) {
    return `<div class="empty"><div class="big">${icon}</div><h3>${title}</h3><p>${text}</p>${cta || ''}</div>`;
  }

  // ---------- Auth (demo: verified college email) ----------
  function renderUserSlot() {
    const slot = $('#userSlot');
    if (!user) { slot.innerHTML = `<button class="btn btn--primary btn--sm" data-action="signin">Sign in</button>`; return; }
    slot.innerHTML = `<div class="user-menu"><button class="avatar" data-action="usermenu" aria-label="Account menu">${esc(initials(user.name))}</button>
      <div class="user-menu__pop"><div class="who"><b>${esc(user.name)}</b><div class="small muted">${esc(user.email)}</div></div>
      <a href="#/me">📥 My activity</a><button data-action="signout">↩ Sign out</button></div></div>`;
  }
  function requireAuth(then, reason) {
    if (user) { then(); return; }
    openModal(`${modalHead('Sign in with your college email', reason || 'Only verified students and staff can post and respond.')}
      <form id="signinForm" class="form-stack" novalidate>
        <div class="field"><label for="si-name">Full name</label><input class="input" id="si-name" required autocomplete="name" placeholder="e.g. Priya Sharma"></div>
        <div class="field"><label for="si-email">College email</label><input class="input" id="si-email" type="email" required autocomplete="email" placeholder="you@yourcollege.edu">
          <span class="hint">Must end in .edu or .ac.in</span></div>
        <label class="check"><input type="checkbox" id="si-rules" required> I agree to the <a href="#/rules" data-action="close" style="text-decoration:underline">rules &amp; regulations</a></label>
        <div class="err" id="si-err" hidden></div>
        <button class="btn btn--primary btn--block" type="submit">Continue</button>
      </form>`);
    $('#signinForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#si-name').value.trim(), email = $('#si-email').value.trim().toLowerCase();
      const err = $('#si-err');
      let msg = '';
      if (name.length < 2) msg = 'Please enter your name.';
      else if (!EMAIL_OK.test(email)) msg = 'Please use your college email (ending in .edu or .ac.in).';
      else if (!$('#si-rules').checked) msg = 'Please accept the rules to continue.';
      if (msg) { err.textContent = msg; err.hidden = false; return; }
      user = { name, email }; save(KEYS.user, user);
      renderUserSlot(); closeModal(); toast(`👋 Welcome, ${name.split(' ')[0]}!`);
      then();
    });
  }

  // ---------- Router ----------
  function parseHash() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    return { parts, query: new URLSearchParams(qs || '') };
  }
  function setActiveNav(key) {
    $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === key));
  }
  function router() {
    const { parts, query } = parseHash();
    const app = $('#app');
    const [a, b] = parts;
    let view, nav = '';
    if (!a) { view = viewHome(); nav = 'home'; }
    else if (a === 'browse') { view = viewBrowse(query); nav = 'browse'; }
    else if (a === 'item' && b) view = viewItem(b);
    else if (a === 'report' && (b === 'lost' || b === 'found')) view = viewReport(b);
    else if (a === 'me') { view = viewMe(query); nav = 'me'; }
    else if (a === 'rules') { view = viewRules(); nav = 'rules'; }
    else view = viewNotFound();
    app.innerHTML = view.html;
    setActiveNav(nav);
    document.title = (view.title ? view.title + ' · ' : '') + 'Campus Lost & Found';
    window.scrollTo(0, 0);
    if (view.mount) view.mount();
  }

  // ---------- Views ----------
  function stats() {
    const total = items.length;
    const returned = items.filter((i) => i.status === 'returned').length;
    const open = items.filter((i) => i.status !== 'returned').length;
    return { total, returned, open, rate: total ? Math.round((returned / total) * 100) : 0 };
  }

  function viewHome() {
    const recent = items.filter((i) => i.status !== 'returned').sort((x, y) => new Date(y.createdAt) - new Date(x.createdAt)).slice(0, 4);
    const heroCards = recent.slice(0, 3);
    const s = stats();
    return {
      title: '',
      html: `
      <section class="hero"><div class="wrap hero__grid">
        <div>
          <span class="pill"><span class="dot"></span> ${s.open} items waiting to go home</span>
          <h1>Lost it on campus?<br><span class="hl">Let's get it</span> back.</h1>
          <p class="hero__lead">Post what you lost or found in under a minute. Verified students only, private chat, and safe handovers at the Security Office.</p>
          <form class="searchbar" id="heroSearch" role="search">
            <input id="heroQ" placeholder="Try “backpack”, “keys” or “library”" aria-label="Search items">
            <button class="btn btn--primary btn--sm" type="submit">Search</button>
          </form>
          <div class="quick">${CATEGORIES.slice(0, 6).map((c) => `<a class="chip" href="#/browse?cat=${encodeURIComponent(c.name)}">${c.icon} ${c.name}</a>`).join('')}</div>
          <div class="hero__cta">
            <a class="btn btn--primary" href="#/report/lost">🔍 I lost something</a>
            <a class="btn btn--accent" href="#/report/found">🤲 I found something</a>
          </div>
        </div>
        <div class="stack" aria-hidden="true">
          <div class="notif"><span style="font-size:1.4rem">🔔</span><div><b>Someone found your item!</b>Navy backpack · Central Library</div></div>
          ${heroCards.map((it) => `<div class="card"><div class="card__media tint-${it.type}" style="aspect-ratio:16/9;font-size:2.6rem">${media(it)}${badge(it)}</div><div class="card__body"><span class="card__title">${esc(it.title)}</span><div class="card__meta"><span>📍 ${esc(it.location)}</span></div></div></div>`).join('')}
        </div>
      </div>
      <div class="wrap stats">
        <div class="stat"><b data-count="${s.total}">0</b><span>Items reported</span></div>
        <div class="stat"><b data-count="${s.returned}">0</b><span>Returned to owners</span></div>
        <div class="stat"><b data-count="${s.rate}" data-suffix="%">0</b><span>Success rate</span></div>
        <div class="stat"><b>19 hrs</b><span>Avg. time to return</span></div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="section__head"><div><span class="eyebrow">Fresh posts</span><h2>Recently reported</h2><p>Recognise something? Open it and let them know.</p></div>
          <a class="btn btn--ghost" href="#/browse">Browse all →</a></div>
        ${recent.length ? `<div class="grid">${recent.map(itemCard).join('')}</div>` : emptyState('🌤️', 'Nothing reported yet', 'Be the first to post.', '<a class="btn btn--primary" href="#/report/found">Report an item</a>')}
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="section__head"><div><span class="eyebrow">How it works</span><h2>Three steps to “got it back”</h2></div></div>
        <div class="steps">
          <div class="step"><div class="step__n">1</div><h3>Post it</h3><p>Add what it is, where it was and a photo. A guided form takes under a minute.</p></div>
          <div class="step"><div class="step__n">2</div><h3>Tap “This is mine” or “I found this”</h3><p>The poster is notified straight away in their activity inbox.</p></div>
          <div class="step"><div class="step__n">3</div><h3>Verify, chat, hand over</h3><p>Answer the finder's secret question, chat in-app, and meet at a public desk.</p></div>
        </div>
      </div></section>

      <section class="section" style="padding-top:0"><div class="wrap">
        <div class="band">
          <div><span class="eyebrow">Safe by design</span><h2>Returning a phone never means giving your number to a stranger.</h2>
            <p>Built around campus security rules, so every handover is honest and safe.</p>
            <a class="btn btn--ghost" href="#/rules">Read the rules →</a></div>
          <div class="features">
            <div class="feature"><span>🎓</span><b>Verified accounts</b><p>Only college emails can sign in.</p></div>
            <div class="feature"><span>🔒</span><b>Number stays private</b><p>Chat in-app until you both agree.</p></div>
            <div class="feature"><span>❓</span><b>Ownership is proven</b><p>Finders set a secret question only the owner can answer.</p></div>
            <div class="feature"><span>🏛️</span><b>Public handovers</b><p>Security Office or library desk, in daylight.</p></div>
          </div>
        </div>
        <div class="callout"><div><b>Found a phone, laptop or wallet?</b><p class="small">Valuables go straight to the Campus Security Office (Admin Block, next to Gate 1). Then post it here.</p></div>
          <a class="btn btn--accent" href="#/report/found">Report a found item</a></div>
      </div></section>`,
      mount() {
        $('#heroSearch').addEventListener('submit', (e) => {
          e.preventDefault();
          const q = $('#heroQ').value.trim();
          location.hash = '#/browse' + (q ? '?q=' + encodeURIComponent(q) : '');
        });
        $$('[data-count]').forEach((el) => {
          const end = +el.dataset.count, suf = el.dataset.suffix || '';
          const t0 = performance.now();
          const tick = (t) => {
            const p = Math.min(1, (t - t0) / 900);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }
    };
  }

  function viewBrowse(query) {
    const f = {
      q: query.get('q') || '', type: query.get('type') || 'all', cat: query.get('cat') || '',
      loc: query.get('loc') || '', hideReturned: query.get('all') !== '1', sort: query.get('sort') || 'new'
    };
    return {
      title: 'Browse',
      html: `
      <section class="page-head wrap"><h1>Browse lost &amp; found</h1><p>Search by what it is, where it was, or when.</p></section>
      <div class="wrap browse">
        <aside class="filters" id="filters" aria-label="Filters">
          <div><h4>Show</h4><div class="seg" id="typeSeg">
            ${['all', 'lost', 'found'].map((t) => `<button type="button" data-type="${t}" class="${f.type === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div></div>
          <div><h4>Category</h4><select class="input" id="fCat"><option value="">All categories</option>
            ${CATEGORIES.map((c) => `<option ${f.cat === c.name ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
          <div><h4>Location</h4><select class="input" id="fLoc"><option value="">Anywhere on campus</option>
            ${LOCATIONS.map((l) => `<option ${f.loc === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
          <div><h4>Sort</h4><select class="input" id="fSort"><option value="new">Newest first</option><option value="old" ${f.sort === 'old' ? 'selected' : ''}>Oldest first</option></select></div>
          <label class="check"><input type="checkbox" id="fHide" ${f.hideReturned ? 'checked' : ''}> Hide returned items</label>
          <button class="btn btn--ghost btn--sm" id="fReset" type="button">Reset filters</button>
        </aside>
        <div>
          <div class="toolbar">
            <form class="searchbar" id="bSearch" role="search"><input id="bQ" value="${esc(f.q)}" placeholder="Search items…" aria-label="Search"><button class="btn btn--primary btn--sm">Search</button></form>
            <button class="btn btn--ghost filter-toggle" id="fToggle" type="button">⚙️ Filters</button>
          </div>
          <div class="result-count" id="count"></div>
          <div id="results"></div>
        </div>
      </div>`,
      mount() {
        const apply = () => {
          const q = f.q.toLowerCase();
          let list = items.filter((it) =>
            (f.type === 'all' || it.type === f.type) && (!f.cat || it.category === f.cat) && (!f.loc || it.location === f.loc) &&
            (!f.hideReturned || it.status !== 'returned') &&
            (!q || [it.title, it.description, it.color, it.brand, it.location, it.category].join(' ').toLowerCase().includes(q)));
          list.sort((x, y) => (f.sort === 'old' ? 1 : -1) * (new Date(x.date) - new Date(y.date)));
          $('#count').textContent = `${list.length} item${list.length === 1 ? '' : 's'}${q ? ` matching “${f.q}”` : ''}`;
          $('#results').innerHTML = list.length ? `<div class="grid">${list.map(itemCard).join('')}</div>`
            : emptyState('🕵️', 'No matches yet', 'Try fewer filters — or post it so the finder can reach you.',
              `<a class="btn btn--primary" href="#/report/lost">Report a lost item</a>`);
          // keep the URL shareable
          const p = new URLSearchParams();
          if (f.q) p.set('q', f.q); if (f.type !== 'all') p.set('type', f.type); if (f.cat) p.set('cat', f.cat);
          if (f.loc) p.set('loc', f.loc); if (!f.hideReturned) p.set('all', '1'); if (f.sort !== 'new') p.set('sort', f.sort);
          const s = p.toString();
          history.replaceState(null, '', '#/browse' + (s ? '?' + s : ''));
        };
        $('#typeSeg').addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b) return;
          f.type = b.dataset.type; $$('#typeSeg button').forEach((x) => x.classList.toggle('on', x === b)); apply();
        });
        $('#fCat').addEventListener('change', (e) => { f.cat = e.target.value; apply(); });
        $('#fLoc').addEventListener('change', (e) => { f.loc = e.target.value; apply(); });
        $('#fSort').addEventListener('change', (e) => { f.sort = e.target.value; apply(); });
        $('#fHide').addEventListener('change', (e) => { f.hideReturned = e.target.checked; apply(); });
        $('#bQ').addEventListener('input', (e) => { f.q = e.target.value.trim(); apply(); });
        $('#bSearch').addEventListener('submit', (e) => e.preventDefault());
        $('#fReset').addEventListener('click', () => { location.hash = '#/browse?r=' + Date.now(); });
        $('#fToggle').addEventListener('click', () => $('#filters').classList.toggle('open'));
        apply();
      }
    };
  }

  function viewItem(id) {
    const it = getItem(id);
    if (!it) return viewNotFound();
    const mine = isMine(it);
    const myResp = user && it.responses.find((r) => r.by.email === user.email);
    const pending = it.responses.filter((r) => r.status === 'pending').length;
    let action;
    if (it.status === 'returned') {
      action = `<div class="action-card"><h3>🎉 Back with its owner</h3><p class="muted">This item has been returned. Thanks to everyone who helped!</p></div>`;
    } else if (mine) {
      action = `<div class="action-card"><h3>This is your post</h3>
        <p class="muted">${it.responses.length ? `${it.responses.length} response${it.responses.length > 1 ? 's' : ''}${pending ? ` · ${pending} waiting for you` : ''}` : 'No responses yet — we will show them in your activity.'}</p>
        <div class="btn-row"><a class="btn btn--primary" href="#/me">Open my activity</a><button class="btn btn--success" data-action="returned" data-id="${esc(it.id)}">✓ Mark as returned</button></div></div>`;
    } else if (myResp) {
      action = `<div class="action-card"><h3>You responded ${timeAgo(myResp.at)}</h3>
        <p>Status: ${respBadge(myResp)}</p><a class="btn btn--ghost" href="#/me?tab=sent">View conversation</a></div>`;
    } else if (it.type === 'found') {
      action = `<div class="action-card"><h3>Is this yours?</h3><p class="muted">You'll answer the finder's secret question to prove it.</p>
        <button class="btn btn--primary btn--block" data-action="claim" data-id="${esc(it.id)}">🙋 This is mine</button></div>`;
    } else {
      action = `<div class="action-card"><h3>Have you seen it?</h3><p class="muted">Let ${esc(it.owner.name.split(' ')[0])} know where it is. Your contact stays private.</p>
        <button class="btn btn--accent btn--block" data-action="foundthis" data-id="${esc(it.id)}">🤲 I found this</button></div>`;
    }
    return {
      title: it.title,
      html: `
      <div class="wrap crumbs"><a href="#/browse">Browse</a> › <a href="#/browse?type=${it.type}">${it.type === 'lost' ? 'Lost' : 'Found'}</a> › ${esc(it.category)}</div>
      <div class="wrap detail">
        <div class="detail__media tint-${it.type}">${media(it)}</div>
        <div>
          ${badge(it)} <span class="cat" style="margin-left:.5rem">${iconFor(it.category)} ${esc(it.category)}</span>
          <h1>${esc(it.title)}</h1>
          <div class="poster"><span class="avatar" style="display:grid;place-items:center">${esc(initials(it.owner.name))}</span>
            <span>Posted by <b>${esc(it.owner.name)}</b> · ${timeAgo(it.createdAt)}</span></div>
          <div class="facts">
            <div class="fact"><span>${it.type === 'lost' ? 'Last seen' : 'Found at'}</span><b>📍 ${esc(it.location)}</b></div>
            <div class="fact"><span>${it.type === 'lost' ? 'Lost on' : 'Found on'}</span><b>🗓️ ${fmtDate(it.date, true)}</b></div>
            ${it.color ? `<div class="fact"><span>Colour</span><b>${esc(it.color)}</b></div>` : ''}
            ${it.brand ? `<div class="fact"><span>Brand</span><b>${esc(it.brand)}</b></div>` : ''}
            ${it.type === 'found' && it.holding ? `<div class="fact" style="grid-column:1/-1"><span>Where it is now</span><b>${esc(it.holding)}</b></div>` : ''}
          </div>
          ${it.description ? `<p class="desc">${esc(it.description)}</p>` : ''}
          ${action}
          <div style="margin-top:1rem"><button class="report-link" data-action="flag">🚩 Report this post</button></div>
        </div>
      </div>`
    };
  }

  function respBadge(r) {
    if (r.status === 'approved') return '<span class="badge badge--found">Approved</span>';
    if (r.status === 'rejected') return '<span class="badge badge--lost">Not a match</span>';
    return '<span class="badge badge--pending">Waiting for reply</span>';
  }

  // ---- Report (guided 3-step form with live preview) ----
  function viewReport(type) {
    const isFound = type === 'found';
    const now = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    return {
      title: isFound ? 'Report a found item' : 'Report a lost item',
      html: `
      <section class="page-head wrap">
        <h1>${isFound ? 'Report a found item 🤲' : 'Report a lost item 🔍'}</h1>
        <p>${isFound ? 'Thanks for helping! Describe it without revealing details only the owner would know.' : 'The more detail you add, the easier it is for a finder to recognise it.'}</p>
        <div class="type-switch"><a href="#/report/lost" class="${!isFound ? 'on' : ''}">I lost something</a><a href="#/report/found" class="${isFound ? 'on' : ''}">I found something</a></div>
      </section>
      <div class="wrap report">
        <form class="panel" id="reportForm" novalidate>
          <div class="stepper" id="stepper">
            ${['What is it?', 'Where & when', isFound ? 'Verify & post' : 'Photo & post'].map((l, i) =>
              `<div class="stepper__item ${i === 0 ? 'current' : ''}"><div class="stepper__bar"></div><div class="stepper__label">${i + 1}. ${l}</div></div>`).join('')}
          </div>

          <div class="form-step on" data-step="0">
            <div class="field"><label for="r-title">Item name</label>
              <input class="input" id="r-title" name="title" maxlength="80" placeholder="e.g. Navy blue laptop backpack" required>
              <span class="err" data-err="title"></span></div>
            <div class="field"><span class="label">Category</span>
              <div class="choice-grid" role="radiogroup" aria-label="Category">
                ${CATEGORIES.map((c) => `<label class="choice"><input type="radio" name="category" value="${c.name}"><span><i>${c.icon}</i>${c.name}</span></label>`).join('')}
              </div><span class="err" data-err="category"></span></div>
            <div class="row-2">
              <div class="field"><label for="r-color">Colour</label><input class="input" id="r-color" name="color" placeholder="e.g. Navy blue"></div>
              <div class="field"><label for="r-brand">Brand <span class="opt">(optional)</span></label><input class="input" id="r-brand" name="brand" placeholder="e.g. Wildcraft"></div>
            </div>
            <div class="field"><label for="r-desc">Description</label>
              <textarea class="input" id="r-desc" name="description" maxlength="500" placeholder="${isFound ? 'General description — keep unique marks secret for the verification question.' : 'Stickers, keychains, scratches, what was inside…'}"></textarea>
              <span class="hint" id="descCount">0 / 500</span></div>
          </div>

          <div class="form-step" data-step="1">
            <div class="field"><label for="r-loc">${isFound ? 'Where you found it' : 'Where you last had it'}</label>
              <select class="input" id="r-loc" name="location" required><option value="">Choose a campus location</option>
                ${LOCATIONS.map((l) => `<option>${esc(l)}</option>`).join('')}<option value="__other">Somewhere else (type it)</option></select>
              <input class="input" id="r-loc-other" name="locationOther" placeholder="Type the place" hidden style="margin-top:.5rem">
              <span class="err" data-err="location"></span></div>
            <div class="field"><label for="r-date">${isFound ? 'Date & time found' : 'Date & time lost (roughly)'}</label>
              <input class="input" type="datetime-local" id="r-date" name="date" max="${now}" value="${now}" required>
              <span class="err" data-err="date"></span></div>
            ${isFound ? `<div class="field"><span class="label">Where is the item now?</span>
              <div class="choice-grid choice-grid--wide">${HOLDING.map((h, i) => `<label class="choice"><input type="radio" name="holding" value="${h.v}" ${i === 0 ? 'checked' : ''}><span><i>${h.icon}</i>${h.v}</span></label>`).join('')}</div>
              <span class="hint">💡 Phones, laptops and wallets should go to the Security Office.</span></div>` : ''}
          </div>

          <div class="form-step" data-step="2">
            ${isFound ? `<div class="field"><label for="r-q">Verification question for the owner</label>
              <input class="input" id="r-q" name="question" maxlength="140" placeholder="e.g. What keychain is on the zip?" required>
              <span class="hint">Only people tapping “This is mine” see it. You approve or reject their answer.</span>
              <span class="err" data-err="question"></span></div>` : ''}
            <div class="field"><span class="label">Photo <span class="opt">(optional)</span></span>
              <label class="dropzone" id="drop"><input type="file" id="r-photo" accept="image/png,image/jpeg,image/webp">
                <div id="dropInner"><div style="font-size:2rem">📷</div><b>Click or drop a photo</b><div class="hint">JPG or PNG. Blur any ID numbers or personal details.</div></div>
              </label></div>
            <div class="field"><span class="label">Contact preference</span>
              <div class="choice-grid choice-grid--wide">
                <label class="choice"><input type="radio" name="contact" value="In-app messages" checked><span><i>💬</i>In-app messages</span></label>
                <label class="choice"><input type="radio" name="contact" value="Phone (after we both agree)"><span><i>📞</i>Phone, after we both agree</span></label>
              </div><span class="hint">Your number is never shown publicly.</span></div>
            <label class="check"><input type="checkbox" id="r-confirm"> This is a genuine ${type} item and I follow the rules.</label>
            <span class="err" data-err="confirm"></span>
          </div>

          <div class="form-nav">
            <button type="button" class="btn btn--ghost" id="backBtn" style="visibility:hidden">← Back</button>
            <button type="button" class="btn btn--primary" id="nextBtn">Continue →</button>
          </div>
        </form>

        <aside class="preview">
          <span class="preview__label">Live preview</span>
          <div id="previewCard"></div>
          <div class="tipbox" id="tip"></div>
        </aside>
      </div>`,
      mount() { mountReport(type); }
    };
  }

  function mountReport(type) {
    const isFound = type === 'found';
    const form = $('#reportForm');
    let step = 0, photo = '';
    const tips = [
      ['Be specific', 'Instead of “bag”, try “Navy Wildcraft backpack with guitar keychain”.'],
      ['Narrow it down', 'Pick the closest landmark. Time helps people retrace their steps.'],
      isFound ? ['Pick a secret only the owner knows', 'Something not in the photo — a name inside, a scratch, the lock screen.'] : ['A photo helps a lot', 'Posts with photos get recognised much faster. An old photo of the item works too.']
    ];
    const val = (n) => { const el = form.elements[n]; return el ? (el.value || '').trim() : ''; };

    const draft = () => ({
      id: 'preview', type, title: val('title') || (isFound ? 'Your found item' : 'Your lost item'),
      category: val('category') || 'Other', location: val('location') === '__other' ? (val('locationOther') || 'Somewhere on campus') : (val('location') || 'Somewhere on campus'),
      date: val('date') ? new Date(val('date')).toISOString() : new Date().toISOString(), photo, status: 'open'
    });
    const refreshPreview = () => {
      $('#previewCard').innerHTML = itemCard(draft()).replace('<a class="card" href="#/item/preview">', '<div class="card">').replace(/<\/a>$/, '</div>');
      $('#tip').innerHTML = `<b>💡 ${tips[step][0]}</b>${tips[step][1]}`;
    };
    const setErr = (name, msg) => {
      const e = $(`[data-err="${name}"]`, form); if (e) e.textContent = msg || '';
      const input = form.elements[name]; if (input && input.classList) input.classList.toggle('invalid', !!msg);
    };
    const validate = (s) => {
      let ok = true;
      const need = (cond, name, msg) => { setErr(name, cond ? '' : msg); if (!cond) ok = false; };
      if (s === 0) {
        need(val('title').length >= 3, 'title', 'Give it a short name (at least 3 characters).');
        need(!!val('category'), 'category', 'Pick a category.');
      } else if (s === 1) {
        const loc = val('location');
        need(!!loc && (loc !== '__other' || val('locationOther').length > 1), 'location', 'Tell us where.');
        const d = val('date');
        need(!!d && new Date(d) <= new Date(Date.now() + 60000), 'date', 'Pick a date that is not in the future.');
      } else if (s === 2) {
        if (isFound) need(val('question').length >= 5, 'question', 'Add a question only the real owner could answer.');
        need($('#r-confirm').checked, 'confirm', 'Please confirm before posting.');
      }
      if (!ok) { const bad = form.querySelector('.form-step.on .invalid, .form-step.on .err:not(:empty)'); if (bad) bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return ok;
    };
    const go = (n) => {
      step = n;
      $$('.form-step', form).forEach((el) => el.classList.toggle('on', +el.dataset.step === n));
      $$('.stepper__item', form).forEach((el, i) => { el.classList.toggle('done', i < n); el.classList.toggle('current', i === n); });
      $('#backBtn').style.visibility = n ? 'visible' : 'hidden';
      $('#nextBtn').textContent = n === 2 ? (isFound ? 'Post found report' : 'Post lost report') : 'Continue →';
      $('#nextBtn').className = 'btn ' + (n === 2 ? 'btn--accent' : 'btn--primary');
      refreshPreview();
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const submit = () => {
      requireAuth(() => {
        const loc = val('location') === '__other' ? val('locationOther') : val('location');
        const it = {
          id: uid(), type, title: val('title'), category: val('category'), color: val('color'), brand: val('brand'),
          description: val('description'), location: loc, date: new Date(val('date')).toISOString(),
          holding: isFound ? val('holding') : '', question: isFound ? val('question') : '', photo,
          contact: val('contact'), status: 'open', owner: { name: user.name, email: user.email },
          createdAt: new Date().toISOString(), responses: []
        };
        items.unshift(it); persist();
        toast(isFound ? '✅ Posted! The owner can now find it.' : '✅ Posted! We will show any responses in your activity.');
        location.hash = '#/item/' + it.id;
      }, 'Sign in to post your report — your details stay private.');
    };

    $('#nextBtn').addEventListener('click', () => { if (!validate(step)) return; step < 2 ? go(step + 1) : submit(); });
    $('#backBtn').addEventListener('click', () => go(step - 1));
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('input', (e) => {
      if (e.target.name) setErr(e.target.name, '');
      if (e.target.id === 'r-desc') $('#descCount').textContent = `${e.target.value.length} / 500`;
      refreshPreview();
    });
    form.addEventListener('change', (e) => {
      if (e.target.name === 'category') setErr('category', '');
      if (e.target.id === 'r-loc') $('#r-loc-other').hidden = e.target.value !== '__other';
      refreshPreview();
    });
    form.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); $('#nextBtn').click(); }
    });

    // Photo: resize in the browser so it fits in storage
    const drop = $('#drop');
    ['dragover', 'dragenter'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.add('drag')));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('drag')));
    $('#r-photo').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) { toast('Please choose an image file.'); return; }
      if (file.size > 8 * 1024 * 1024) { toast('That photo is over 8 MB — try a smaller one.'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 720, scale = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          photo = c.toDataURL('image/jpeg', 0.72);
          $('#dropInner').innerHTML = `<img src="${photo}" alt="Selected photo"><span class="hint">Click to change photo</span>`;
          refreshPreview();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
    refreshPreview();
  }

  // ---- My activity ----
  function viewMe(query) {
    if (!user) {
      return {
        title: 'My activity',
        html: `<section class="page-head wrap"><h1>My activity</h1></section><div class="wrap" style="padding-bottom:4rem">
          ${emptyState('🔐', 'Sign in to see your activity', 'Your posts, claims and conversations live here.', '<button class="btn btn--primary" data-action="signin">Sign in with college email</button>')}</div>`
      };
    }
    const tab = query.get('tab') === 'sent' ? 'sent' : 'posts';
    const mine = items.filter(isMine);
    const sent = items.filter((it) => it.responses.some((r) => r.by.email === user.email));
    const waiting = mine.reduce((n, it) => n + it.responses.filter((r) => r.status === 'pending').length, 0);

    const thumb = (it) => `<div class="thumb tint-${it.type}">${media(it)}</div>`;
    const thread = (it, r) => r.status !== 'approved' ? '' : `
      <div class="thread">${(r.thread || []).map((m) => `<div class="msg ${m.by === user.email ? 'me' : ''}"><small>${esc(m.name)} · ${timeAgo(m.at)}</small>${esc(m.text)}</div>`).join('') || '<p class="hint">You are connected — say hi and agree a handover spot.</p>'}</div>
      ${it.status !== 'returned' ? `<form class="composer" data-chat="${esc(it.id)}|${esc(r.id)}"><input class="input" placeholder="Write a message…" maxlength="300" aria-label="Message"><button class="btn btn--primary btn--sm">Send</button></form>` : ''}`;

    const postsHtml = mine.length ? mine.map((it) => `
      <div class="row-card">
        <div class="row-card__top">${thumb(it)}<div class="grow"><a href="#/item/${esc(it.id)}"><b>${esc(it.title)}</b></a>
          <span class="small muted">${badge(it)} · ${it.responses.length} response${it.responses.length === 1 ? '' : 's'} · posted ${timeAgo(it.createdAt)}</span></div>
          ${it.status !== 'returned' ? `<button class="btn btn--success btn--sm" data-action="returned" data-id="${esc(it.id)}">✓ Returned</button>` : ''}</div>
        ${it.responses.map((r) => `
          <div class="response">
            <div class="response__head"><span><b>${esc(r.by.name)}</b> <span class="muted small">${r.kind === 'claim' ? 'says this is theirs' : 'says they found it'} · ${timeAgo(r.at)}</span></span>${respBadge(r)}</div>
            ${r.kind === 'claim' ? `<div class="qa"><span>Your question: ${esc(it.question)}</span>Their answer: <b>${esc(r.answer)}</b></div>` : ''}
            ${r.message ? `<div class="qa"><span>Message</span>${esc(r.message)}</div>` : ''}
            ${r.status === 'pending' && it.status !== 'returned' ? `<div class="btn-row"><button class="btn btn--success btn--sm" data-action="approve" data-id="${esc(it.id)}" data-rid="${esc(r.id)}">✓ ${r.kind === 'claim' ? 'Answer is right' : 'Connect'}</button>
              <button class="btn btn--danger btn--sm" data-action="reject" data-id="${esc(it.id)}" data-rid="${esc(r.id)}">✕ Not a match</button></div>` : ''}
            ${thread(it, r)}
          </div>`).join('')}
      </div>`).join('') : emptyState('📝', 'No posts yet', 'Lost or found something? It takes a minute.', '<a class="btn btn--primary" href="#/report/lost">Report an item</a>');

    const sentHtml = sent.length ? sent.map((it) => {
      const r = it.responses.find((x) => x.by.email === user.email);
      return `<div class="row-card">
        <div class="row-card__top">${thumb(it)}<div class="grow"><a href="#/item/${esc(it.id)}"><b>${esc(it.title)}</b></a>
          <span class="small muted">Posted by ${esc(it.owner.name)} · you responded ${timeAgo(r.at)}</span></div>${respBadge(r)}</div>
        ${r.status === 'approved' ? `<div class="response">${it.type === 'found' && it.holding ? `<div class="qa"><span>Pick-up point</span><b>${esc(it.holding)}</b></div>` : ''}${thread(it, r)}</div>` : ''}
        ${r.status === 'rejected' ? `<p class="small muted">The poster didn't think this was a match. If you're sure, visit the Security Office.</p>` : ''}
      </div>`;
    }).join('') : emptyState('🔎', 'No responses sent', 'When you tap “This is mine” or “I found this”, it shows up here.', '<a class="btn btn--primary" href="#/browse">Browse items</a>');

    return {
      title: 'My activity',
      html: `<section class="page-head wrap"><h1>My activity</h1><p>Hi ${esc(user.name.split(' ')[0])} — here are your posts and conversations.</p></section>
        <div class="wrap">
          <div class="tabs" role="tablist">
            <button role="tab" class="${tab === 'posts' ? 'on' : ''}" data-tab="posts">My posts${waiting ? `<span class="count">${waiting}</span>` : ''}</button>
            <button role="tab" class="${tab === 'sent' ? 'on' : ''}" data-tab="sent">My responses</button>
          </div>
          <div class="list">${tab === 'posts' ? postsHtml : sentHtml}</div>
        </div>`,
      mount() {
        $$('[data-tab]').forEach((b) => b.addEventListener('click', () => { location.hash = '#/me' + (b.dataset.tab === 'sent' ? '?tab=sent' : ''); }));
        $$('[data-chat]').forEach((f) => f.addEventListener('submit', (e) => {
          e.preventDefault();
          const input = f.querySelector('input'); const text = input.value.trim(); if (!text) return;
          const [iid, rid] = f.dataset.chat.split('|');
          const it = getItem(iid); const r = it && it.responses.find((x) => x.id === rid); if (!r) return;
          (r.thread = r.thread || []).push({ by: user.email, name: user.name, text, at: new Date().toISOString() });
          persist(); router();
        }));
      }
    };
  }

  function viewRules() {
    const rules = [
      ['Genuine posts only', 'Only real lost or found items may be posted. Fake or prank posts lead to suspension.'],
      ['Real identity', 'Use your real name and a valid college email. Fake accounts will be banned.'],
      ['Protect sensitive information', 'Never post Aadhaar numbers, bank details or ID numbers publicly. Blur sensitive details on ID cards.'],
      ['Prove ownership', 'Claimants must prove the item is theirs. Finders may ask verification questions before handing it over.'],
      ['Hand over in public', 'Handovers happen at a public campus location — the Security Office or library desk — preferably in daytime.'],
      ['Zero tolerance for abuse', 'Harassment, spam or misleading claims lead to an immediate ban and may be reported to the administration.'],
      ['We only connect students', 'This website only connects students. The college is not responsible for loss of or damage to items.'],
      ['Valuables go to Security', 'Phones, laptops and wallets with cash should be submitted to the Security Office.'],
      ['Admin decides disputes', 'Campus admins have the final decision in any dispute.'],
      ['Report anything suspicious', 'Use “Report this post” on any listing that looks fake, unsafe or misleading.']
    ];
    return {
      title: 'Rules & Regulations',
      html: `<section class="page-head wrap"><span class="eyebrow">Community guidelines</span><h1>Rules &amp; Regulations</h1>
        <p>Everyone accepts these when signing in. They keep the community honest and every handover safe.</p></section>
        <div class="wrap"><div class="rules">${rules.map((r, i) => `<div class="rule"><div class="rule__n">${String(i + 1).padStart(2, '0')}</div><div><b>${r[0]}</b><p>${r[1]}</p></div></div>`).join('')}</div>
        <div class="callout" style="margin-bottom:4rem"><div><b>Need help with a dispute?</b><p class="small">Visit the Campus Security Office (Ground floor, Admin Block) or call +91 80 4000 1100.</p></div><a class="btn btn--primary" href="#/browse">Browse items</a></div></div>`
    };
  }

  function viewNotFound() {
    return {
      title: 'Not found',
      html: `<div class="wrap nf"><h1>4<span>0</span>4</h1><h2>This page got lost too</h2><p class="muted" style="margin:.75rem 0 1.5rem">Check the address, or head back and browse items.</p>
        <div class="btn-row" style="justify-content:center"><a class="btn btn--primary" href="#/">Go home</a><a class="btn btn--ghost" href="#/browse">Browse items</a></div></div>`
    };
  }

  // ---------- Actions ----------
  function respond(it, kind) {
    requireAuth(() => {
      if (isMine(it)) { toast('This is your own post.'); return; }
      if (it.responses.some((r) => r.by.email === user.email)) { router(); return; }
      const isClaim = kind === 'claim';
      openModal(`${modalHead(isClaim ? 'Prove it is yours' : 'Tell them you found it', isClaim ? `${esc(it.owner.name)} will check your answer before connecting you.` : 'They will be able to reply in-app. Your contact stays private.')}
        <form id="respForm" class="form-stack" novalidate>
          ${isClaim ? `<div class="qa"><span>Finder's question</span><b>${esc(it.question || 'Describe something only the owner would know.')}</b></div>
            <div class="field"><label for="rp-answer">Your answer</label><input class="input" id="rp-answer" maxlength="140" required></div>` : ''}
          <div class="field"><label for="rp-msg">${isClaim ? 'Anything else?' : 'Where is it now / where did you find it?'} ${isClaim ? '<span class="opt">(optional)</span>' : ''}</label>
            <textarea class="input" id="rp-msg" maxlength="300" placeholder="${isClaim ? 'e.g. I lost it after the 2 PM lecture' : 'e.g. Found it near the bus stop, handed it to Security'}"></textarea></div>
          <div class="err" id="rp-err" hidden></div>
          <button class="btn btn--primary btn--block">${isClaim ? 'Send claim' : 'Send to owner'}</button>
        </form>`);
      $('#respForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const answer = isClaim ? $('#rp-answer').value.trim() : '';
        const message = $('#rp-msg').value.trim();
        const err = $('#rp-err');
        if (isClaim && answer.length < 2) { err.textContent = 'Please answer the question.'; err.hidden = false; return; }
        if (!isClaim && message.length < 5) { err.textContent = 'Add a short note so they know where to collect it.'; err.hidden = false; return; }
        it.responses.push({ id: uid(), kind, by: { name: user.name, email: user.email }, answer, message, status: 'pending', at: new Date().toISOString(), thread: [] });
        persist(); closeModal(); toast('📨 Sent! You will see their reply in My activity.'); router();
      });
    }, kind === 'claim' ? 'Sign in to claim this item.' : 'Sign in to tell the owner.');
  }

  document.addEventListener('click', (e) => {
    if (e.target.matches('[data-close-bg]')) { closeModal(); return; }
    const el = e.target.closest('[data-action]');
    // close user menu on outside click
    const menu = $('.user-menu');
    if (menu && !e.target.closest('.user-menu')) menu.classList.remove('open');
    if (!el) return;
    const act = el.dataset.action;
    const it = el.dataset.id ? getItem(el.dataset.id) : null;
    switch (act) {
      case 'close': closeModal(); break;
      case 'theme': {
        const cur = document.documentElement.dataset.theme ||
          (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        const next = cur === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        try { localStorage.setItem(KEYS.theme, next); } catch (err) { /* ignore */ }
        break;
      }
      case 'signin': requireAuth(() => router()); break;
      case 'signout': user = null; try { localStorage.removeItem(KEYS.user); } catch (err) { /* ignore */ } renderUserSlot(); toast('Signed out.'); router(); break;
      case 'usermenu': el.parentElement.classList.toggle('open'); break;
      case 'claim': if (it) respond(it, 'claim'); break;
      case 'foundthis': if (it) respond(it, 'found'); break;
      case 'approve': case 'reject': {
        const r = it && it.responses.find((x) => x.id === el.dataset.rid);
        if (!r) break;
        r.status = act === 'approve' ? 'approved' : 'rejected';
        persist(); toast(act === 'approve' ? '🤝 Connected! You can now chat below.' : 'Marked as not a match.'); router();
        break;
      }
      case 'returned':
        if (it && isMine(it)) { it.status = 'returned'; persist(); toast('🎉 Marked as returned. Nice work!'); router(); }
        break;
      case 'flag':
        requireAuth(() => toast('🚩 Thanks — a campus admin will review this post.'), 'Sign in to report a post.');
        break;
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#modalRoot').innerHTML) closeModal(); });

  // Default theme follows the device if the user hasn't chosen
  try {
    if (!localStorage.getItem(KEYS.theme) && matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
  } catch (e) { /* ignore */ }

  // Support old-style paths like /report/found (e.g. shared links) by converting to hash routes
  if (!location.hash && /^\/(browse|rules|me|report\/(lost|found)|item\/[\w-]+)\/?$/.test(location.pathname)) {
    history.replaceState(null, '', '/#' + location.pathname.replace(/\/$/, ''));
  }

  window.addEventListener('hashchange', router);
  renderUserSlot();
  router();
})();
