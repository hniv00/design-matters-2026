// The festival layer: info stand, passport and stamps, museum tickets,
// the disposable camera, and the post office with its postcard.
// main.js runs the world; this file owns what the visitor carries.

import { site, places, caseStudies, interests, interestGroups, looks, curiosities } from './content.js';
import { DEFAULT_LOOK, drawPortrait, portrait } from './avatar.js';

const KEY = 'islands-festival:v1';
const SHOTS = 27;
const MARKER = '#e23b2e';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const byId = (list, id) => list.find((x) => x.id === id);
const today = () => new Date().toISOString().slice(0, 10);

// ── Saved state (per browser) ──
const fresh = () => ({ look: null, interests: [], stamps: {}, stubs: [], photos: [], introSeen: false, standDone: false });
export const state = (() => {
  try {
    return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return fresh();
  }
})();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
};

// A postcard link carries the sender\'s route: ?route=research,accessibility
// (or #route-research--accessibility, for hosts that only pass a hash)
const params = new URLSearchParams(location.search);
const hash = location.hash.slice(1);
const hashRoute = hash.startsWith('route-') ? hash.slice(6).split('--') : [];
const sharedRoute = (params.get('route') ? params.get('route').split(',') : hashRoute).filter((id) => byId(interests, id));
const sharedExhibit = byId(caseStudies, params.get('exhibit') || (hash.startsWith('exhibit-') ? hash.slice(8) : ''));
if (sharedRoute.length && !state.interests.length) {
  state.interests = sharedRoute.slice(0, 3);
}

export const look = () => state.look || DEFAULT_LOOK;
const hasKit = () => !!state.look && state.standDone;

let api;
let marks = null; // { start } when the circles are being drawn on the map
let onClose = null;
let previewRaf = 0;

// ── Which places and exhibits match the visitor\'s interests ──
function circled() {
  const ids = new Set();
  for (const i of state.interests.map((id) => byId(interests, id)).filter(Boolean)) {
    for (const at of i.at) ids.add(byId(caseStudies, at) ? 'museum' : at);
  }
  return [...ids];
}
const interestsFor = (id) => state.interests.map((x) => byId(interests, x)).filter((i) => i && i.at.includes(id));
const exhibitsFor = () => caseStudies.filter((cs) => interestsFor(cs.id).length);

// ── HUD ──
const $ = (s) => document.querySelector(s);
function renderKit() {
  const kit = $('#kit');
  kit.hidden = !hasKit();
  $('#shots').textContent = SHOTS - state.photos.length;
  $('#camera').setAttribute('aria-label', `Disposable camera: ${SHOTS - state.photos.length} shots left`);
  const n = Object.keys(state.stamps).length;
  $('#stamp-count').textContent = n ? n : '';
}
function bump(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

// ── Stamps ──
const INKS = ['#2453c8', '#c8302a', '#1f7a4f', '#5b3fc4'];
const STAMP_SLOTS = [
  ...caseStudies.map((cs, i) => ({ id: cs.id, label: cs.short || cs.title, color: INKS[i % INKS.length] })),
  { id: 'cv', label: 'CV', color: '#1d1b1e' },
  { id: 'talks', label: 'Talks', color: '#c8302a' },
  { id: 'post', label: 'Post office', color: '#2453c8' },
];

function stampSVG(slot, date, tilt = 0) {
  const [y, m, d] = (date || today()).split('-');
  const words = slot.label.toUpperCase().split(' ');
  const lines = words.length > 1 ? words : [slot.label.toUpperCase()];
  const text = lines.map((w, i) => `<text x="50" y="${50 + (i - (lines.length - 1) / 2) * 15 + 4}" text-anchor="middle" font-size="${w.length > 8 ? 11 : 14}">${esc(w)}</text>`).join('');
  return `<svg class="stamp-ink" viewBox="0 0 100 100" style="--tilt:${tilt}deg; --ink:${slot.color}" aria-hidden="true">
    <g filter="url(#stamp-rough)">
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width="4"/>
      <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" stroke-width="1.6"/>
      <text x="50" y="22" text-anchor="middle" font-size="8" letter-spacing="2">ART ISLANDS</text>
      ${text}
      <text x="50" y="84" text-anchor="middle" font-size="8" letter-spacing="1">${d}.${m}.${y.slice(2)}</text>
    </g>
  </svg>`;
}

function stamp(id) {
  if (!hasKit() || state.stamps[id]) return;
  state.stamps[id] = today();
  save();
  renderKit();
  const slot = byId(STAMP_SLOTS, id);
  const thunk = $('#thunk');
  thunk.innerHTML = `<div class="thunk-page">${stampSVG(slot, state.stamps[id], -8 + Math.random() * 16)}<p>Stamped in your passport</p></div>`;
  thunk.classList.remove('go');
  try {
    if (thunk.matches(':popover-open')) thunk.hidePopover();
    thunk.showPopover();
  } catch {}
  void thunk.offsetWidth;
  thunk.classList.add('go');
  clearTimeout(stamp.timer);
  stamp.timer = setTimeout(() => {
    try {
      thunk.hidePopover();
    } catch {}
  }, 1800);
  try {
    navigator.vibrate?.(25);
  } catch {}
  bump($('#passport'));
}

// ── Panels ──
function show(kicker, title, html, accent) {
  stopPreview();
  api.showPanel(kicker, title, html, accent);
}

function intro() {
  const route = sharedRoute.map((id) => byId(interests, id).label);
  show(
    'Welcome to the islands',
    site.name,
    `<p class="lede">${esc(site.tagline)}.</p>
     <p>This portfolio is a small art festival on a few islands. My work hangs in the museum, my CV and talks have islands of their own, and there\'s a post office for saying hello.</p>
     ${route.length ? `<p class="from-postcard">Someone sent you a postcard. They came looking for <strong>${route.map(esc).join(', ')}</strong>, and those places are circled on your map.</p>` : ''}
     <div class="actions">
       <button type="button" class="btn primary" data-act="hop">Hop off the ferry</button>
       <button type="button" class="btn" data-act="exhibits">Straight to the exhibits</button>
     </div>
     <p class="small"><span class="for-keys">Walk with the arrow keys or click where you want to go.</span><span class="for-touch">Tap where you want to go, or hold to keep walking.</span></p>`,
    '#f5a623',
  );
  state.introSeen = true;
  save();
  if (route.length) {
    onClose = () => {
      marks = { start: performance.now() / 1000 + 1.2 };
      api.overview(2.4 + circled().length * 0.4);
    };
  }
}

// Info stand: build your avatar, pick what you came to see, get the kit.
function standLook() {
  if (!state.look) state.look = { ...DEFAULT_LOOK };
  const row = (key, label) =>
    `<div class="opt-row"><span class="opt-label">${label}</span><div class="opts">${looks[key]
      .map((o) => `<button type="button" class="opt" data-look="${key}" data-val="${o.id}" aria-pressed="${state.look[key] === o.id}">${esc(o.label)}</button>`)
      .join('')}</div></div>`;
  show(
    'Festival info · 1 of 2',
    'Who\'s visiting?',
    `<p class="speech">“Welcome! First, the passport photo. How do you look today?”</p>
     <div class="builder">
       <canvas class="avatar-preview" width="150" height="150" aria-label="Your avatar"></canvas>
       <div>
         ${row('creature', 'Creature')}
         ${row('hat', 'On your head')}
         ${row('shoes', 'On your feet')}
         <div class="opt-row"><span class="opt-label">Colour</span><div class="opts">${looks.color
           .map((c) => `<button type="button" class="swatch" data-look="color" data-val="${c}" style="--sw:${c}" aria-label="Colour ${c}" aria-pressed="${state.look.color === c}"></button>`)
           .join('')}</div></div>
       </div>
     </div>
     <div class="actions">
       <button type="button" class="btn" data-act="random">Surprise me</button>
       <button type="button" class="btn primary" data-act="to-interests">Looks good</button>
     </div>`,
    '#f5a623',
  );
  startPreview();
}

function startPreview() {
  const cv = document.querySelector('.avatar-preview');
  if (!cv) return;
  const tick = (now) => {
    drawPortrait(cv, look(), 150, now / 1000, true);
    previewRaf = requestAnimationFrame(tick);
  };
  previewRaf = requestAnimationFrame(tick);
}
function stopPreview() {
  cancelAnimationFrame(previewRaf);
}

function standInterests() {
  const groups = interestGroups
    .map(
      (g) => `<fieldset class="chips"><legend>${esc(g)}</legend>${interests
        .filter((i) => i.group === g)
        .map((i) => `<button type="button" class="pick" data-interest="${i.id}" aria-pressed="${state.interests.includes(i.id)}">${esc(i.label)}</button>`)
        .join('')}</fieldset>`,
    )
    .join('');
  show(
    'Festival info · 2 of 2',
    'What did you come to see?',
    `<p class="speech">“Pick up to three and I'll circle them on your map.”</p>
     ${groups}
     <div class="actions">
       <button type="button" class="btn" data-act="just-looking">Just looking around</button>
       <button type="button" class="btn primary" data-act="circle" ${state.interests.length ? '' : 'disabled'}>Circle them on my map</button>
     </div>`,
    '#f5a623',
  );
  syncPicks();
}

function syncPicks() {
  const full = state.interests.length >= 3;
  for (const b of document.querySelectorAll('.pick')) {
    const on = state.interests.includes(b.dataset.interest);
    b.setAttribute('aria-pressed', on);
    b.disabled = full && !on;
  }
  const go = document.querySelector('[data-act="circle"]');
  if (go) go.disabled = !state.interests.length;
}

function standHandover() {
  state.standDone = true;
  save();
  const spots = circled();
  const ex = exhibitsFor();
  const where = spots
    .map((id) => (id === 'museum' ? `the museum (${ex.length} ${ex.length === 1 ? 'exhibit' : 'exhibits'})` : byId(places, id).title))
    .map(esc);
  const img = portrait(look(), 96).toDataURL();
  show(
    'Festival info',
    'Here you go!',
    `<div class="handover">
       <div class="passport-mini"><img src="${img}" alt="Your passport photo"><span>Festival<br>passport</span></div>
       <div class="camera-mini" aria-hidden="true">${cameraSVG()}<span>${SHOTS}</span></div>
     </div>
     <p class="speech">“Your festival passport, and a disposable camera with ${SHOTS} shots. Every exhibit stamps the passport. Snap anything curious, and get the film developed at the post office.”</p>
     ${where.length ? `<p class="speech">“I've circled ${where.join(', ')} on your map.”</p>` : '<p class="speech">“No plan? The best way to see the islands.”</p>'}
     <div class="actions"><button type="button" class="btn primary" data-act="close">Thanks!</button></div>`,
    '#f5a623',
  );
  renderKit();
  onClose = () => {
    if (!spots.length) return;
    marks = { start: performance.now() / 1000 + 1.2 };
    api.overview(2.4 + spots.length * 0.4);
  };
}

function standAgain() {
  const mine = state.interests.map((id) => byId(interests, id)?.label).filter(Boolean);
  show(
    'Festival info',
    'Welcome back!',
    `<p class="speech">“${mine.length ? `Still hunting for ${esc(mine.join(', '))}?` : 'Enjoying the islands?'} Anything I can do?”</p>
     <div class="actions">
       <button type="button" class="btn" data-act="look">New passport photo</button>
       <button type="button" class="btn" data-act="to-interests">Change my route</button>
       <button type="button" class="btn primary" data-act="close">All good</button>
     </div>`,
    '#f5a623',
  );
}

// Museum: exhibits, tickets, case studies.
function museum(p) {
  const cards = caseStudies
    .map((cs) => {
      const mine = interestsFor(cs.id);
      const seen = !!state.stamps[cs.id];
      return `<article class="card" style="--card:${esc(cs.color)}">
        <img src="${esc(cs.image)}" alt="${esc(cs.imageAlt)}" loading="lazy">
        <div class="card-body">
          ${mine.length ? `<p class="on-route">Circled for you: ${mine.map((i) => esc(i.label)).join(', ')}</p>` : ''}
          <h3>${esc(cs.title)}</h3>
          <p class="meta">${[cs.year, ...cs.tags].map(esc).join(' · ')}</p>
          <p>${esc(cs.oneLiner)}</p>
          <button type="button" class="btn ${seen ? '' : 'primary'}" data-ticket="${cs.id}">${seen ? 'See it again' : 'Get a ticket'}</button>
        </div>
      </article>`;
    })
    .join('');
  show(p.area, p.title, `${p.body}<div class="cards">${cards}</div>`, p.color);
}

function ticket(cs) {
  if (state.stubs.includes(cs.id) || !hasKit()) return exhibit(cs);
  const no = String(1000 + ((cs.id.length * 97 + Object.keys(state.stamps).length * 13) % 9000)).padStart(6, '0');
  show(
    'Museum · ticket office',
    cs.title,
    `<div class="ticket" style="--card:${esc(cs.color)}">
       <div class="ticket-main">
         <small>Art islands museum · admit one</small>
         <strong>${esc(cs.title)}</strong>
         <span>${esc(cs.year)} · No. ${no}</span>
       </div>
       <button type="button" class="ticket-stub" data-tear="${cs.id}" aria-label="Tear off the stub and go in">
         <span>STUB</span><small>${no}</small>
       </button>
     </div>
     <p class="small center tear-hint">Tear off the stub to go in. <span class="for-touch">Tap or drag it.</span><span class="for-keys">Click or drag it.</span></p>`,
    cs.color,
  );
  const stubEl = document.querySelector('.ticket-stub');
  let from = null;
  stubEl.addEventListener('pointerdown', (e) => {
    from = { x: e.clientX, y: e.clientY };
    stubEl.setPointerCapture(e.pointerId);
  });
  stubEl.addEventListener('pointermove', (e) => {
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    stubEl.style.transform = `translate(${Math.max(0, dx) * 0.4}px, ${dy * 0.3}px) rotate(${Math.max(0, dx) * 0.15}deg)`;
    if (Math.hypot(dx, dy) > 60) tear(cs, stubEl);
  });
  stubEl.addEventListener('pointerup', () => {
    if (from) tear(cs, stubEl);
  });
  stubEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      tear(cs, stubEl);
    }
  });
}

function tear(cs, el) {
  if (el.classList.contains('torn')) return;
  el.classList.add('torn');
  el.style.transform = '';
  document.querySelector('.ticket')?.classList.add('torn');
  if (!state.stubs.includes(cs.id)) state.stubs.push(cs.id);
  save();
  try {
    navigator.vibrate?.(12);
  } catch {}
  setTimeout(() => exhibit(cs), 700);
}

function exhibit(cs) {
  const mine = interestsFor(cs.id).map((i) => i.id);
  const idx = caseStudies.indexOf(cs);
  const next = caseStudies[(idx + 1) % caseStudies.length];
  const sections = cs.sections
    .map((s) => {
      const hits = (s.interests || []).filter((i) => mine.includes(i)).map((i) => byId(interests, i).label);
      return `<section class="cs-part${hits.length ? ' hl' : ''}">
        ${hits.length ? `<p class="margin-note">You came for: ${hits.map(esc).join(', ')}</p>` : ''}
        <h3>${esc(s.title)}</h3>${s.html}</section>`;
    })
    .join('');
  show(
    `Museum · ${cs.year}`,
    cs.title,
    `<img class="cs-hero" src="${esc(cs.image)}" alt="${esc(cs.imageAlt)}">
     <p class="meta">${esc(cs.role)} · ${cs.tags.map(esc).join(' · ')}</p>
     <p class="lede">${esc(cs.oneLiner)}</p>
     ${sections}
     <p><a href="${esc(cs.link)}" target="_blank" rel="noopener">The full case study, with all the pictures →</a></p>
     <div class="actions">
       <button type="button" class="btn" data-act="museum">Back to the museum</button>
       <button type="button" class="btn primary" data-ticket="${next.id}">Next exhibit: ${esc(next.short || next.title)} →</button>
     </div>`,
    cs.color,
  );
  stamp(cs.id);
}

function simplePlace(p) {
  show(p.area, p.title, p.body, p.color);
  for (const li of document.querySelectorAll('#panel-body [data-interests]')) {
    if (li.dataset.interests.split(' ').some((i) => state.interests.includes(i))) li.classList.add('hl');
  }
  if (p.stamp) stamp(p.id);
}

// ── Camera ──
function cameraSVG() {
  return `<svg viewBox="0 0 40 28" class="cam-ico"><rect x="2" y="5" width="36" height="21" rx="3" fill="#f5a623" stroke="#1d1b1e" stroke-width="2.2"/><rect x="2" y="5" width="12" height="21" rx="2" fill="#2fa36b" stroke="#1d1b1e" stroke-width="2.2"/><circle cx="24" cy="15.5" r="6.5" fill="#fbf8f3" stroke="#1d1b1e" stroke-width="2.2"/><circle cx="24" cy="15.5" r="3" fill="#1d1b1e"/><rect x="29" y="1.5" width="6" height="4" fill="#fbf8f3" stroke="#1d1b1e" stroke-width="1.8"/></svg>`;
}

/** Called when a curiosity is poked. Returns a note for the speech bubble, if any. */
export function snap(q) {
  if (!hasKit()) {
    if (!snap.told) {
      snap.told = true;
      api.toast('Pick up a disposable camera at the festival info stand to snap this.');
    }
    return;
  }
  if (state.photos.some((ph) => ph.id === q.id) || state.photos.length >= SHOTS) return;
  state.photos.push({ id: q.id, date: today() });
  save();
  const flash = $('#flash');
  flash.classList.remove('go');
  try {
    if (!flash.matches(':popover-open')) flash.showPopover();
  } catch {}
  void flash.offsetWidth;
  flash.classList.add('go');
  clearTimeout(snap.timer);
  snap.timer = setTimeout(() => {
    try {
      flash.hidePopover();
    } catch {}
  }, 600);
  renderKit();
  bump($('#camera'));
}

function openCamera() {
  const left = SHOTS - state.photos.length;
  const frames = Array.from({ length: SHOTS }, (_, i) => `<i class="${i < state.photos.length ? 'used' : ''}"></i>`).join('');
  show(
    'Your kit',
    'Disposable camera',
    `<div class="camera-big" aria-hidden="true">${cameraSVG()}</div>
     <p><strong>${left} of ${SHOTS} shots left.</strong> It's film, so you won't see the photos until they're developed. The post office on the little island with the letter roof does it while you wait.</p>
     <div class="film" aria-label="${state.photos.length} frames used">${frames}</div>`,
    '#2fa36b',
  );
}

// Develop a photo: the curiosity's sprite, shot badly, with a date in the corner.
function develop(ph) {
  const q = byId(curiosities, ph.id);
  const W = 320;
  const H = 240;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  const flaw = q.photo?.flaw;
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#9cc9e8');
  sky.addColorStop(0.62, '#cfe3d6');
  sky.addColorStop(0.63, '#7fbf78');
  sky.addColorStop(1, '#5d9f5b');
  c.save();
  if (flaw === 'tilt') {
    c.translate(W / 2, H / 2);
    c.rotate(0.16);
    c.translate(-W / 2, -H / 2);
  }
  c.fillStyle = sky;
  c.fillRect(-40, -40, W + 80, H + 80);
  const sp = q.sprite;
  if (sp) {
    const k = Math.min((W * 0.62) / sp.w, (H * 0.72) / sp.h);
    const x = W / 2 - sp.ax * k + (flaw === 'tilt' ? 30 : 0);
    const y = H * 0.82 - sp.ay * k;
    if (flaw === 'blur') {
      c.globalAlpha = 0.45;
      c.filter = 'blur(2px)';
      c.drawImage(sp.img, x + 14, y - 3, sp.w * k, sp.h * k);
      c.globalAlpha = 1;
      c.filter = 'blur(2.5px)';
    }
    c.drawImage(sp.img, x, y, sp.w * k, sp.h * k);
    c.filter = 'none';
  }
  c.restore();
  if (flaw === 'flash') {
    const g = c.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.6);
    g.addColorStop(0, 'rgba(255,255,250,0.95)');
    g.addColorStop(0.5, 'rgba(255,255,245,0.55)');
    g.addColorStop(1, 'rgba(255,255,240,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  if (flaw === 'dark') {
    c.fillStyle = 'rgba(25,18,35,0.68)';
    c.fillRect(0, 0, W, H);
  }
  if (flaw === 'thumb') {
    c.save();
    c.filter = 'blur(10px)';
    c.fillStyle = '#e7a48a';
    c.beginPath();
    c.ellipse(20, H - 10, 70, 95, 0.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  // warm film cast, vignette, grain
  c.fillStyle = 'rgba(255,170,80,0.10)';
  c.fillRect(0, 0, W, H);
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.35)');
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) {
    c.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.12})`;
    c.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5);
  }
  // the orange date imprint
  const [y, m, d] = ph.date.split('-');
  c.font = 'bold 17px "Courier New", monospace';
  c.textAlign = 'right';
  c.shadowColor = 'rgba(255,120,20,0.9)';
  c.shadowBlur = 6;
  c.fillStyle = '#ff8a2a';
  c.fillText(`'${y.slice(2)} ${m} ${d}`, W - 14, H - 14);
  return cv.toDataURL('image/jpeg', 0.85);
}

// ── Post office ──
function postOffice(p) {
  const prints = state.photos
    .map((ph, i) => {
      const q = byId(curiosities, ph.id);
      return `<figure class="print" style="--tilt:${((i * 47) % 9) - 4}deg; --i:${i}">
        <img src="${develop(ph)}" alt="Photo of the ${esc(q.name.toLowerCase())}">
        <figcaption>${esc(q.photo?.caption || q.name)}</figcaption></figure>`;
    })
    .join('');
  const mine = state.interests.map((id) => byId(interests, id)).filter(Boolean);
  const found = mine
    .map((i) => {
      const where = i.at.map((at) => byId(caseStudies, at)?.short || byId(places, at)?.title).filter(Boolean);
      return `<li><strong>${esc(i.label)}</strong>: ${where.map(esc).join(', ')}</li>`;
    })
    .join('');
  const front = state.photos
    .slice(-6)
    .map((ph, i) => `<img src="${develop(ph)}" alt="" style="--i:${i}; --tilt:${((i * 53) % 13) - 6}deg">`)
    .join('');
  const stampImg = portrait(look(), 80).toDataURL();
  const date = today().split('-').reverse().join('.');

  show(
    p.area,
    p.title,
    `${state.photos.length
      ? `<p>The clerk takes your camera, disappears behind a curtain, and comes back with a little envelope.</p><div class="prints">${prints}</div>`
      : hasKit()
        ? '<p>“Nothing on the film yet? Snap a few curious things around the islands and bring the camera back.”</p>'
        : '<p>“Welcome to the post office! Write a postcard, or just say hello.”</p>'}
     <h3>Send a postcard</h3>
     <div class="postcard" id="postcard">
       <div class="pc-face pc-front">
         <div class="pc-photos">${front}</div>
         <p class="pc-title">Greetings from<br>the art islands</p>
       </div>
       <div class="pc-face pc-back">
         <div class="pc-msg">
           <p>Hi!</p>
           ${mine.length
             ? `<p>I visited Veronika's islands looking for:</p><ul>${found}</ul><p>Worth a look.</p>`
             : '<p>I visited Veronika\'s islands. Worth a look.</p>'}
         </div>
         <div class="pc-addr">
           <div class="pc-stamp"><img src="${stampImg}" alt="A postage stamp with your avatar"></div>
           <div class="pc-postmark"><span>ART ISLANDS</span><span>${date}</span></div>
           <i></i><i></i><i></i>
         </div>
       </div>
     </div>
     <div class="actions">
       <button type="button" class="btn" data-act="flip">Flip it over</button>
       <button type="button" class="btn primary" data-act="copy">Send it to a colleague</button>
     </div>
     <h3>Or write to me</h3>
     <ul class="links">
       <li><a href="mailto:${esc(site.email)}?subject=${encodeURIComponent('A postcard from your islands')}">Email</a></li>
       <li><a href="${esc(site.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>
       <li><a href="${esc(site.cv)}" target="_blank" rel="noopener">Download CV</a></li>
     </ul>`,
    p.color,
  );
  stamp('post');
}

function postcardLink() {
  const u = new URL(location.href);
  u.search = '';
  u.hash = state.interests.length ? `route-${state.interests.join('--')}` : '';
  return u.toString();
}

// ── Passport ──
function openPassport() {
  const img = portrait(look(), 110).toDataURL();
  const mine = state.interests.map((id) => byId(interests, id)?.label).filter(Boolean);
  const slots = STAMP_SLOTS.map((s, i) => {
    const d = state.stamps[s.id];
    return `<li class="slot${d ? ' has' : ''}">${d ? stampSVG(s, d, ((i * 41) % 17) - 8) : `<span>${esc(s.label)}</span>`}</li>`;
  }).join('');
  const stubs = state.stubs
    .map((id, i) => {
      const cs = byId(caseStudies, id);
      return `<li class="stub" style="--card:${esc(cs.color)}; --tilt:${((i * 29) % 11) - 5}deg"><span>${esc(cs.short || cs.title)}</span></li>`;
    })
    .join('');
  show(
    'Your kit',
    'Festival passport',
    `<div class="passport">
       <div class="pp-page pp-id">
         <img src="${img}" alt="Your passport photo">
         <dl>
           <dt>Holder</dt><dd>A curious visitor</dd>
           <dt>Here for</dt><dd>${mine.length ? mine.map(esc).join(', ') : 'Just looking around'}</dd>
           <dt>Valid</dt><dd>As long as the islands are</dd>
         </dl>
       </div>
       <div class="pp-page"><ul class="slots">${slots}</ul></div>
     </div>
     ${stubs ? `<h3>Ticket stubs</h3><ul class="stubs">${stubs}</ul>` : ''}
     <p class="small">Change your photo or your route at the festival info stand by the harbour.</p>`,
    '#2453c8',
  );
}

// ── Map marks: the stand circles your places in red marker ──
export function drawMarks(c, t) {
  if (!marks) return;
  const ids = circled();
  ids.forEach((id, n) => {
    const p = byId(places, id);
    if (!p?.bounds) return;
    const k = Math.max(0, Math.min(1, (t - marks.start - n * 0.4) / 0.8));
    if (!k) return;
    const cx = p.bounds.x + p.bounds.w / 2;
    const cy = p.bounds.y + p.bounds.h / 2 + 10;
    const rx = p.bounds.w / 2 + 22;
    const ry = p.bounds.h / 2 + 18;
    let seed = id.length * 31;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const turns = 1.12;
    const steps = Math.floor(70 * k);
    c.save();
    c.strokeStyle = MARKER;
    c.globalAlpha = 0.85;
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    const a0 = -2.2 + rnd() * 0.4;
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (i / 70) * Math.PI * 2 * turns;
      const wob = 1 + Math.sin(a * 3 + seed) * 0.03 + (i / 70) * 0.06;
      const x = cx + Math.cos(a) * rx * wob;
      const y = cy + Math.sin(a) * ry * wob;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    if (k === 1 && id === 'museum') {
      const n2 = exhibitsFor().length;
      c.globalAlpha = 1;
      c.font = '700 40px Gaegu, "Comic Sans MS", cursive';
      c.fillStyle = MARKER;
      c.textAlign = 'center';
      c.fillText(`${n2} for you!`, cx + rx * 0.55, cy - ry - 8);
    }
    c.restore();
  });
}

// ── Wiring ──
export function openPlace(p) {
  if (p.id === 'stand') return state.standDone ? standAgain() : standLook();
  if (p.id === 'museum') return museum(p);
  if (p.id === 'post') return postOffice(p);
  return simplePlace(p);
}
export function openExhibit(id) {
  const cs = byId(caseStudies, id);
  if (cs) exhibit(cs);
}

export function closed() {
  stopPreview();
  const f = onClose;
  onClose = null;
  f?.();
}

function onPanelClick(e) {
  const b = e.target.closest('button, a');
  if (!b) return;
  const d = b.dataset;
  if (d.look) {
    state.look = { ...look(), [d.look]: d.val };
    save();
    for (const o of document.querySelectorAll(`[data-look="${d.look}"]`)) o.setAttribute('aria-pressed', o.dataset.val === d.val);
    return;
  }
  if (d.interest) {
    const has = state.interests.includes(d.interest);
    state.interests = has ? state.interests.filter((x) => x !== d.interest) : [...state.interests, d.interest].slice(0, 3);
    save();
    return syncPicks();
  }
  if (d.ticket) return ticket(byId(caseStudies, d.ticket));
  switch (d.act) {
    case 'hop':
    case 'close':
      return api.close();
    case 'exhibits':
      api.close();
      return api.goTo('museum');
    case 'museum':
      return museum(byId(places, 'museum'));
    case 'random': {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      state.look = { creature: pick(looks.creature).id, hat: pick(looks.hat).id, shoes: pick(looks.shoes).id, color: pick(looks.color) };
      save();
      return standLook();
    }
    case 'look':
      return standLook();
    case 'to-interests':
      save();
      return standInterests();
    case 'just-looking':
      state.interests = [];
      return standHandover();
    case 'circle':
      return standHandover();
    case 'flip':
      return document.querySelector('#postcard')?.classList.toggle('flipped');
    case 'copy': {
      const link = postcardLink();
      const done = () => {
        b.textContent = 'Link copied. Paste it anywhere!';
      };
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        navigator.share({ title: 'A postcard from the art islands', url: link }).catch(() => {});
      } else {
        navigator.clipboard?.writeText(link).then(done, () => prompt('Copy this link:', link));
      }
      return;
    }
  }
}

export function initFestival(hooks) {
  api = hooks;
  document.querySelector('#panel-body').addEventListener('click', onPanelClick);
  $('#passport').addEventListener('click', openPassport);
  $('#camera').addEventListener('click', openCamera);
  renderKit();
}

/** First thing a visitor sees. */
export function welcome() {
  if (sharedExhibit) return openExhibit(sharedExhibit.id);
  if (!state.introSeen || sharedRoute.length) return intro();
  if (state.interests.length) marks = { start: performance.now() / 1000 + 0.4 };
}
