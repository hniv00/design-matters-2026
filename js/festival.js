// The festival layer: info stand, passport and stamp stations, the museum
// (shoes off, tickets, audio guide, night tours), the studio with its
// business card, and the post office that really delivers a message.
// main.js runs the world; this file owns what the visitor carries.

import { site, places, studio, caseStudies, interests, interestGroups, looks, curiosities } from './content.js';
import { DEFAULT_LOOK, drawPortrait, portrait } from './avatar.js';
import { sky, isNight } from './sky.js';

const KEY = 'islands-festival:v1';
const MARKER = '#F04A23';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const byId = (list, id) => list.find((x) => x.id === id);
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// ── Saved state (per browser) ──
const fresh = () => ({ look: null, interests: [], prints: {}, stubs: [], cards: [], meishi: false, introSeen: false, standDone: false, lights: false });
export const state = (() => {
  try {
    const s = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY)) };
    delete s.photos; // the old disposable camera
    delete s.stamps;
    return s;
  } catch {
    return fresh();
  }
})();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {}
};

// A postcard link carries the sender's route: ?route=research,accessibility
// (or #route-research--accessibility, for hosts that only pass a hash)
const params = new URLSearchParams(location.search);
const hash = location.hash.slice(1);
const hashRoute = hash.startsWith('route-') ? hash.slice(6).split('--') : [];
const sharedRoute = (params.get('route') ? params.get('route').split(',') : hashRoute).filter((id) => byId(interests, id));
const sharedExhibit = byId(caseStudies, params.get('exhibit') || (hash.startsWith('exhibit-') ? hash.slice(8) : ''));
if (sharedRoute.length && !state.interests.length) state.interests = sharedRoute.slice(0, 3);

export const look = () => state.look || DEFAULT_LOOK;
const hasKit = () => !!state.look && state.standDone;

let api;
let marks = null; // { start } while the circles are being drawn on the map
let onClose = null;
let previewRaf = 0;
let shoesOff = false; // in the museum, in slippers
let museumVisits = 0;

// ── Which places and exhibits match the visitor's interests ──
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
const STATIONS = curiosities.filter((q) => q.stamp);
const stamped = () => STATIONS.filter((q) => state.prints[q.id]?.length).length;
function renderKit() {
  $('#kit').hidden = !hasKit();
  const n = stamped();
  $('#stamp-count').textContent = n ? `${n}/${STATIONS.length}` : '';
}
function bump(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}
function pop(el, ms) {
  try {
    if (el.matches(':popover-open')) el.hidePopover();
    el.showPopover();
  } catch {}
  clearTimeout(el.timer);
  if (ms) el.timer = setTimeout(() => unpop(el), ms);
}
function unpop(el) {
  try {
    el.hidePopover();
  } catch {}
}

// ── Rubber stamps ──
const INKS = ['#1F3FD1', '#F04A23', '#1A1A1A', '#1F3FD1'];
const inkOf = (q) => INKS[STATIONS.indexOf(q) % INKS.length];
const S = 'fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
const MOTIF = {
  cat: `<path ${S} d="M33 66c0-14 6-22 17-22s17 8 17 22c-6 4-28 4-34 0z"/><path ${S} d="M36 50l2-14 9 9M64 50l-2-14-9 9"/><circle cx="44" cy="56" r="2.2" fill="currentColor"/><circle cx="56" cy="56" r="2.2" fill="currentColor"/>`,
  pumpkin: `<ellipse ${S} cx="50" cy="56" rx="18" ry="14"/><path ${S} d="M50 42c-6 6-6 22 0 28M50 42c6 6 6 22 0 28M50 42v-6l5-3"/>`,
  dots: `<ellipse ${S} cx="50" cy="56" rx="18" ry="14"/><path ${S} d="M50 42v-6"/>${[[42, 50], [52, 48], [60, 56], [46, 60], [56, 64], [40, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="currentColor"/>`).join('')}`,
  heart: `<path ${S} d="M50 68C30 56 32 40 42 40c4 0 7 3 8 6 1-3 4-6 8-6 10 0 12 16-8 28z"/><path ${S} d="M28 56h8l3-6 4 10 3-4h4"/>`,
  ogre: `<circle ${S} cx="50" cy="56" r="15"/><path ${S} d="M40 44l-4-10 8 6M60 44l4-10-8 6M43 61c4 4 10 4 14 0"/><circle cx="44" cy="53" r="2.2" fill="currentColor"/><circle cx="56" cy="53" r="2.2" fill="currentColor"/>`,
  can: `<rect ${S} x="40" y="38" width="20" height="32" rx="4"/><path ${S} d="M40 48h20M40 60h20M46 34h8"/>`,
  lighthouse: `<path ${S} d="M43 70l3-26h8l3 26zM44 44h12l-2-8h-8zM50 30v6M36 36l-6-3M64 36l6-3"/><path ${S} d="M45 56h10"/>`,
  gate: `<path ${S} d="M32 40c12 3 24 3 36 0M36 48h28M40 40v30M60 40v30"/>`,
  olive: `<path ${S} d="M34 68C44 56 52 46 66 36"/>${[[42, 56, -30], [50, 48, 30], [56, 44, -30], [62, 38, 30]].map(([x, y, r]) => `<ellipse ${S} cx="${x}" cy="${y}" rx="7" ry="3.5" transform="rotate(${r} ${x} ${y})"/>`).join('')}`,
  cup: `<path ${S} d="M36 50h26v8c0 8-6 12-13 12s-13-4-13-12zM62 52c6 0 6 8 0 8"/><path ${S} d="M44 44c-3-3 3-5 0-9M52 44c-3-3 3-5 0-9"/>`,
};

function stampSVG(q, date, { tilt = 0, ink = inkOf(q), o = 0.9, cls = '' } = {}) {
  const [y, m, d] = (date || today()).split('-');
  const name = q.name.toUpperCase();
  return `<svg class="stamp-ink ${cls}" viewBox="0 0 100 100" style="--tilt:${tilt}deg; --ink:${ink}; --o:${o}" aria-hidden="true">
    <g filter="url(#stamp-rough)">
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="3.6"/>
      <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="1.4"/>
      <text x="50" y="22" text-anchor="middle" font-size="7.5" letter-spacing="2">ART ISLANDS</text>
      ${MOTIF[q.stamp.motif] || MOTIF.heart}
      <text x="50" y="80" text-anchor="middle" font-size="${name.length > 13 ? 6.2 : 7.5}">${esc(name)}</text>
      <text x="50" y="88" text-anchor="middle" font-size="6">${d}.${m}.${y.slice(2)}</text>
    </g>
  </svg>`;
}

// Prints sit where the visitor pressed them, in % of the passport page.
function sheetHTML(fresh) {
  return STATIONS.flatMap((q) =>
    (state.prints[q.id] || []).map(
      (p, i) =>
        `<span class="print-at" style="left:${p.x}%; top:${p.y}%">${stampSVG(q, p.date, { tilt: p.tilt, o: p.o, cls: fresh === `${q.id}:${i}` ? 'fresh' : '' })}</span>`,
    ),
  ).join('');
}

// ── Panels ──
function show(kicker, title, html, accent, opts = {}) {
  stopPreview();
  api.showPanel(kicker, title, html, accent);
  const dlg = $('#panel');
  const dark = !!opts.night && isNight() && !state.lights;
  dlg.classList.toggle('night', dark);
  if (dark) pop($('#torch'));
  else unpop($('#torch'));
}

function intro() {
  const route = sharedRoute.map((id) => byId(interests, id).label);
  show(
    'Welcome to the islands',
    site.name,
    `<p class="lede">${esc(site.tagline)}.</p>
     <p>This portfolio is a small art festival on a few islands. My work hangs in the museum, my CV lives in a studio, there's a bench where I tell you how I think, and a post office if you want to write to me.</p>
     ${route.length ? `<p class="from-postcard">Someone sent you a postcard. They came looking for <strong>${route.map(esc).join(', ')}</strong>, and those places are circled on your map.</p>` : ''}
     <div class="actions">
       <button type="button" class="btn primary" data-act="hop">Hop off the ferry</button>
       <button type="button" class="btn" data-act="exhibits">Straight to the museum</button>
     </div>
     <p class="small"><span class="for-keys">Walk with the arrow keys or click where you want to go.</span><span class="for-touch">Tap where you want to go, or hold to keep walking.</span></p>`,
    '#F04A23',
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

// Info stand: passport photo, leaflets, then the passport.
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
    '#F04A23',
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

const GROUP_INK = { Craft: '#1F3FD1', 'How I work': '#F04A23', Industry: '#1A1A1A' };
function standInterests() {
  const rack = interestGroups
    .map(
      (g) => `<div class="rack-shelf" style="--band:${GROUP_INK[g] || '#F04A23'}"><span class="shelf-label">${esc(g)}</span><div class="leaflets">${interests
        .filter((i) => i.group === g)
        .map((i) => `<button type="button" class="leaflet" data-interest="${i.id}" aria-pressed="${state.interests.includes(i.id)}"><b></b><span>${esc(i.label)}</span></button>`)
        .join('')}</div></div>`,
    )
    .join('');
  show(
    'Festival info · 2 of 2',
    'The leaflet rack',
    `<p class="speech">“Take any leaflets that look interesting. Up to three, and I'll circle the places on your map.”</p>
     <div class="rack">${rack}</div>
     <p class="small" id="in-hand"></p>
     <div class="actions">
       <button type="button" class="btn" data-act="just-looking">I'm just looking around</button>
       <button type="button" class="btn primary" data-act="circle" ${state.interests.length ? '' : 'disabled'}>Circle them on my map</button>
     </div>`,
    '#F04A23',
  );
  syncPicks();
}

function syncPicks() {
  const full = state.interests.length >= 3;
  for (const b of document.querySelectorAll('.leaflet')) {
    const on = state.interests.includes(b.dataset.interest);
    b.setAttribute('aria-pressed', on);
    b.disabled = full && !on;
  }
  const go = document.querySelector('[data-act="circle"]');
  if (go) go.disabled = !state.interests.length;
  const hand = document.querySelector('#in-hand');
  if (hand) hand.textContent = state.interests.length ? `In your hand: ${state.interests.length} of 3` : 'Your hands are empty.';
}

function weatherWord() {
  if (sky.kind === 'rain') return ' Looks like rain today, there are umbrellas by the museum door.';
  if (sky.kind === 'snow') return ' Snow! Mind the steps.';
  if (isNight()) return ' It\'s late, so the museum is doing night tours.';
  return '';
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
     </div>
     <p class="speech">“Your festival passport. Around the islands there are stamp stations at the curious spots. You stamp it yourself!${weatherWord()}”</p>
     ${where.length ? `<p class="speech">“I've circled ${where.join(', ')} on your map.”</p>` : '<p class="speech">“No plan? The best way to see the islands.”</p>'}
     <div class="actions"><button type="button" class="btn primary" data-act="close">Thanks!</button></div>`,
    '#F04A23',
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
    `<p class="speech">“${mine.length ? `Still looking for ${esc(mine.join(', '))}?` : 'Enjoying the islands?'} Anything I can do?”</p>
     <div class="actions">
       <button type="button" class="btn" data-act="look">New passport photo</button>
       <button type="button" class="btn" data-act="to-interests">Swap my leaflets</button>
       <button type="button" class="btn primary" data-act="close">All good</button>
     </div>`,
    '#F04A23',
  );
}

// ── Museum ──
const shoeName = () => byId(looks.shoes, look().shoes)?.label.toLowerCase() || 'shoes';

const SV = (d, fill) => `<svg viewBox="0 0 60 30" aria-hidden="true"><g fill="${fill}" stroke="#1A1A1A" stroke-width="2.4" stroke-linejoin="round">${d}</g></svg>`;
const SHOES = {
  sneakers: SV('<path d="M4 24V14l10-2 6 5h12l10 4v3z"/><path d="M30 24V14l10-2 6 5h8l2 4v3z"/>', '#F6F2EA'),
  geta: SV('<rect x="4" y="14" width="22" height="6" rx="2"/><rect x="32" y="14" width="22" height="6" rx="2"/><path d="M8 20v6M22 20v6M36 20v6M50 20v6" fill="none"/>', '#1A1A1A'),
  boots: SV('<path d="M6 26V6h10v12h8v8z"/><path d="M32 26V6h10v12h8v8z"/>', '#1A1A1A'),
  slippers: SV('<path d="M4 22c0-6 4-8 10-8h10c2 0 2 8 0 8z"/><path d="M32 22c0-6 4-8 10-8h10c2 0 2 8 0 8z"/>', '#F04A23'),
};
SHOES.none = SHOES.slippers;

function shoeRack() {
  const cubbies = Array.from({ length: 8 }, (_, i) =>
    i === 5
      ? `<li class="mine" aria-label="Your ${esc(shoeName())}">${SHOES[look().shoes] || SHOES.slippers}<small>No. 6</small></li>`
      : `<li>${i % 3 === 0 ? '<i class="pair"></i>' : ''}</li>`,
  ).join('');
  return `<ul class="shoe-rack">${cubbies}</ul>`;
}

function museumDoor(p) {
  const barefoot = look().shoes === 'none';
  show(
    p.area,
    'Shoes off, please',
    `<p class="speech">“${barefoot ? 'Already barefoot? Slippers anyway, the floor is cold.' : `Welcome! Your ${esc(shoeName())} can wait in cubby number 6.`}${sky.kind === 'rain' ? ' And leave the umbrella in the stand, please.' : ''}”</p>
     ${shoeRack()}
     <div class="actions"><button type="button" class="btn primary" data-act="slippers">Put on the slippers</button></div>`,
    p.color,
  );
}

function museum(p) {
  if (!shoesOff && hasKit()) return museumDoor(p);
  museumVisits++;
  const cards = caseStudies
    .map((cs) => {
      const mine = interestsFor(cs.id);
      const seen = state.stubs.includes(cs.id);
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
  show(
    p.area,
    isNight() ? 'Museum · night tour' : p.title,
    `${nightBar()}
     <div class="museum-top">
       <p>${shoesOff ? 'You pad around in slippers. ' : ''}Four exhibits, newest first. Each has an audio guide.</p>
       <p class="no-shots" aria-label="Sign: no screenshots, please"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="13" y="7" width="14" height="26" rx="3" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="20" cy="20" r="16" fill="none" stroke="#F04A23" stroke-width="3"/><path d="M9 31L31 9" stroke="#F04A23" stroke-width="3"/></svg><span>No screenshots,<br>please</span></p>
     </div>
     <div class="cards">${cards}</div>`,
    p.color,
    { night: true },
  );
}

function nightBar() {
  if (!isNight()) return '';
  return `<p class="night-bar">${state.lights ? 'The lights are on.' : 'Night tour: the works light up where you look.'}
    <button type="button" class="btn" data-act="lights">${state.lights ? 'Back to the torch' : 'Turn the lights on'}</button></p>`;
}

function ticket(cs) {
  if (state.stubs.includes(cs.id) || !hasKit()) return exhibit(cs);
  const no = String(1000 + ((cs.id.length * 97 + state.stubs.length * 13) % 9000)).padStart(6, '0');
  show(
    'Museum · ticket office',
    cs.title,
    `<div class="ticket" style="--card:${esc(cs.color)}">
       <div class="ticket-main">
         <small>Art islands museum · admit one${isNight() ? ' · night tour' : ''}</small>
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

function audioGuide(cs) {
  const n = caseStudies.indexOf(cs) + 1;
  const script = cs.audioScript || `${cs.oneLiner} ${cs.sections.map((s) => s.title).join('. ')}.`;
  return `<div class="audio-guide">
      <button type="button" class="ag-play" data-act="audio" data-id="${cs.id}" ${cs.audio ? '' : 'disabled'} aria-label="Play the audio guide">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>
      </button>
      <div class="ag-text">
        <strong>Audio guide · No. ${String(n).padStart(2, '0')}</strong>
        <span>${cs.audio ? 'About a minute, in Veronika\'s own voice' : 'Veronika is still recording this one'}</span>
      </div>
      ${cs.audio ? `<audio preload="none" src="${esc(cs.audio)}"></audio>` : ''}
    </div>
    <details class="ag-transcript"><summary>Read the transcript</summary><p>${esc(script)}</p></details>`;
}

function exhibit(cs) {
  shoesOff = shoesOff || hasKit();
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
  const kept = state.cards.includes(cs.id);
  show(
    `Museum · ${cs.year}`,
    cs.title,
    `${nightBar()}
     ${audioGuide(cs)}
     <img class="cs-hero" src="${esc(cs.image)}" alt="${esc(cs.imageAlt)}">
     <p class="meta">${esc(cs.role)} · ${cs.tags.map(esc).join(' · ')}</p>
     <p class="lede">${esc(cs.oneLiner)}</p>
     ${sections}
     <p><a href="${esc(cs.link)}" target="_blank" rel="noopener">The full case study, with all the pictures →</a></p>
     <div class="shop">
       <p><strong>Museum shop.</strong> Postcards of this work, free. Send them to a colleague from the post office.</p>
       <button type="button" class="btn" data-act="take-card" data-id="${cs.id}" ${kept ? 'disabled' : ''}>${kept ? 'In your bag' : 'Take a postcard'}</button>
     </div>
     <div class="actions">
       <button type="button" class="btn" data-act="museum">Back to the hall</button>
       <button type="button" class="btn primary" data-ticket="${next.id}">Next exhibit: ${esc(next.short || next.title)} →</button>
     </div>`,
    cs.color,
    { night: true },
  );
}

// ── Studio (CV) ──
function meishiHTML() {
  return `<div class="meishi-card">
      <strong>${esc(site.name)}</strong>
      <span>${esc(site.tagline)}</span>
      <small>${esc(site.email)}<br>${esc(site.linkedin.replace(/^https?:\/\/(www\.)?/, ''))}</small>
    </div>`;
}

function handCard(then) {
  const el = $('#meishi');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return then();
  el.innerHTML = `<div class="meishi-scene">
      <div class="meishi-held">${meishiHTML()}<i class="hand l"></i><i class="hand r"></i></div>
      <p>“Here's my card.”</p>
    </div>`;
  el.classList.remove('go');
  pop(el, 2300);
  void el.offsetWidth;
  el.classList.add('go');
  setTimeout(then, 1900);
}

function studioPlace(p) {
  const first = !state.meishi;
  state.meishi = true;
  save();
  const hl = (list) => (list || '').split(' ').some((i) => state.interests.includes(i)) ? ' hl' : '';
  const s = studio;
  const render = () =>
    show(
      p.area,
      p.title,
      `<p>${esc(s.intro)}</p>
       <div class="studio">
         <section class="obj desk">
           <h3>${esc(s.desk.title)}</h3><p class="obj-note">${esc(s.desk.note)}</p>
           <ul class="notes">${s.desk.items.map((it, i) => `<li class="note${hl(it.interests)}" style="--tilt:${[-3, 2, -1, 3][i % 4]}deg">${esc(it.text)}</li>`).join('')}</ul>
         </section>
         <section class="obj line">
           <h3>${esc(s.line.title)}</h3><p class="obj-note">${esc(s.line.note)}</p>
           <ol class="pegged">${s.line.roles
             .map((r, i) => `<li class="${hl(r.interests).trim()}" style="--tilt:${[2, -2, 1, -1][i % 4]}deg"><span class="when">${esc(r.when)}</span><strong>${esc(r.role)}</strong><em>${esc(r.where)}</em>${esc(r.line)}</li>`)
             .join('')}</ol>
         </section>
         <section class="obj jar">
           <h3>${esc(s.jar.title)}</h3><p class="obj-note">${esc(s.jar.note)}</p>
           <ul class="pencils">${s.jar.tools.map((t, i) => `<li style="--c:${['#F04A23', '#F04A23', '#A9B6EE', '#1A1A1A', '#A9B6EE'][i % 5]}">${esc(t)}</li>`).join('')}</ul>
         </section>
         <section class="obj sketchbook">
           <h3>${esc(s.sketchbook.title)}</h3><p class="obj-note">${esc(s.sketchbook.note)}</p>
           <ul>${s.sketchbook.items.map((it) => `<li class="${hl(it.interests).trim()}">${esc(it.text)}</li>`).join('')}</ul>
         </section>
         <section class="obj wall">
           <h3>${esc(s.wall.title)}</h3><p class="obj-note">${esc(s.wall.note)}</p>
           ${s.wall.items.map((it) => `<div class="frame"><span class="when">${esc(it.when)}</span><strong>${esc(it.text)}</strong><small>${esc(it.line)}</small></div>`).join('')}
         </section>
         <section class="obj drawer">
           <h3>The drawer</h3><p class="obj-note">The paper version</p>
           <a class="btn" href="${esc(site.cv)}" target="_blank" rel="noopener">Take the CV (PDF)</a>
         </section>
       </div>
       <h3>The card you got</h3>
       ${meishiHTML()}
       <ul class="links"><li><a href="${esc(site.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li></ul>`,
      p.color,
    );
  if (first) handCard(render);
  else render();
}

function simplePlace(p) {
  show(p.area, p.title, p.body, p.color);
  for (const li of document.querySelectorAll('#panel-body [data-interests]')) {
    if (li.dataset.interests.split(' ').some((i) => state.interests.includes(i))) li.classList.add('hl');
  }
}

// ── Stamp stations ──
let stationFor = null;

/** Called when a curiosity is poked. */
export function station(q) {
  if (!q.stamp) return;
  if (!hasKit()) {
    if (!station.told) {
      station.told = true;
      api.toast('There\'s a stamp station here. Pick up a passport at the festival info by the harbour.');
    }
    return;
  }
  if (state.prints[q.id]?.length) return;
  clearTimeout(station.timer);
  station.timer = setTimeout(() => {
    if (!$('#panel').open) openStation(q);
  }, 1300);
}

function openStation(q, fresh) {
  stationFor = q;
  const n = state.prints[q.id]?.length || 0;
  show(
    'Stamp station',
    q.name,
    `<div class="station">
       <div class="stamp-tool" aria-hidden="true">
         <div class="handle"></div>
         <div class="rubber" style="--ink:${inkOf(q)}">${stampSVG(q, today(), { o: 1 })}</div>
         <div class="inkpad"></div>
       </div>
       <div class="pp-sheet" id="sheet" role="button" tabindex="0" aria-label="Your passport page. ${n ? 'Press again anywhere.' : 'Click where you want the stamp.'}">${sheetHTML(fresh)}</div>
     </div>
     <p class="small center" id="stamp-hint">${n === 0 ? 'Press the stamp anywhere on the page.' : n === 1 ? 'A bit faint. Press again, harder?' : 'That one came out nicely.'}</p>
     ${n ? `<p class="stamp-note">“${esc(q.stamp.note)}”</p>` : ''}
     <div class="actions"><button type="button" class="btn primary" data-act="close">${n ? 'Done' : 'Maybe later'}</button></div>`,
    inkOf(q),
  );
}

function press(e) {
  const q = stationFor;
  const sheet = e.currentTarget;
  if (!q) return;
  const list = (state.prints[q.id] ||= []);
  if (list.length >= 2) return;
  const r = sheet.getBoundingClientRect();
  const x = e.clientX ? ((e.clientX - r.left) / r.width) * 100 : 20 + Math.random() * 60;
  const y = e.clientY ? ((e.clientY - r.top) / r.height) * 100 : 20 + Math.random() * 60;
  const prev = list[0];
  list.push({
    x: Math.max(8, Math.min(92, prev && Math.hypot(prev.x - x, prev.y - y) < 12 ? prev.x + 1.2 : x)),
    y: Math.max(8, Math.min(92, prev && Math.hypot(prev.x - x, prev.y - y) < 12 ? prev.y + 0.8 : y)),
    tilt: Math.round(-14 + Math.random() * 28),
    o: list.length ? 0.92 : 0.48,
    date: today(),
  });
  save();
  renderKit();
  bump($('#passport'));
  try {
    navigator.vibrate?.(25);
  } catch {}
  openStation(q, `${q.id}:${list.length - 1}`);
}

// ── Post office ──
const routeLink = () => {
  const u = new URL(location.href);
  u.search = '';
  u.hash = state.interests.length ? `route-${state.interests.join('--')}` : '';
  return u.toString();
};
const exhibitLink = (id) => {
  const u = new URL(location.href);
  u.search = '';
  u.hash = `exhibit-${id}`;
  return u.toString();
};

function postOffice(p) {
  const full = stamped() === STATIONS.length;
  const cards = state.cards.map((id) => byId(caseStudies, id)).filter(Boolean);
  const mine = state.interests.map((id) => byId(interests, id)?.label).filter(Boolean);
  show(
    p.area,
    p.title,
    `${full ? `<details class="letter" open><summary>There's a letter waiting for you</summary><div class="letter-body">${site.letter}</div></details>` : ''}
     <h3>Write to Veronika</h3>
     <form class="pc-form" id="pc-form">
       <div class="pc-lines">
         <label>Your message<textarea name="message" rows="5" required placeholder="Hi Veronika,"></textarea></label>
         <label>Your name<input name="name" autocomplete="name" required></label>
         <label>Your email, for my reply<input name="email" type="email" autocomplete="email" required></label>
       </div>
       <div class="pc-side" aria-hidden="true">
         <div class="pc-stamp"><img src="${portrait(look(), 80).toDataURL()}" alt=""></div>
         <p>To: Veronika<br>The post office<br>Art islands</p>
       </div>
       <button class="btn primary" type="submit">Drop it in the postbox</button>
     </form>
     <p class="small" id="pc-status" role="status"></p>
     <h3>Send something to a colleague</h3>
     ${cards.length
       ? `<ul class="shop-cards">${cards
           .map((cs) => `<li style="--card:${esc(cs.color)}"><span>${esc(cs.short || cs.title)}</span><button type="button" class="btn" data-act="copy" data-link="${esc(exhibitLink(cs.id))}">Copy link</button></li>`)
           .join('')}</ul>`
       : '<p class="small">Postcards from the museum shop end up here.</p>'}
     ${mine.length ? `<p>Or send your whole route (${esc(mine.join(', '))}): <button type="button" class="btn" data-act="copy" data-link="${esc(routeLink())}">Copy route link</button></p>` : ''}
     <h3>Or find me</h3>
     <ul class="links">
       <li>${esc(site.email)}</li>
       <li><a href="${esc(site.linkedin)}" target="_blank" rel="noopener">LinkedIn</a></li>
       <li><a href="${esc(site.cv)}" target="_blank" rel="noopener">CV (PDF)</a></li>
     </ul>`,
    p.color,
  );
}

async function sendPostcard(form) {
  const status = $('#pc-status');
  const data = Object.fromEntries(new FormData(form));
  const btn = form.querySelector('[type=submit]');
  if (!site.formKey) {
    status.innerHTML = `This postbox isn't connected yet. Copy your message and email it to <strong>${esc(site.email)}</strong>. <button type="button" class="btn" data-act="copy-msg">Copy message</button>`;
    return;
  }
  btn.disabled = true;
  status.textContent = 'Posting…';
  try {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: site.formKey, subject: 'A postcard from your islands', from_name: data.name, ...data }),
    });
    const j = await r.json();
    if (!j.success) throw new Error(j.message);
    form.classList.add('posted');
    const t = new Date(Date.now() + 15 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    status.textContent = `Posted! The postman collects at ${t}. ${site.replyTime}`;
  } catch {
    btn.disabled = false;
    status.innerHTML = `The postbox jammed. Please email me at <strong>${esc(site.email)}</strong>. <button type="button" class="btn" data-act="copy-msg">Copy message</button>`;
  }
}

// ── Passport ──
function openPassport() {
  const img = portrait(look(), 110).toDataURL();
  const mine = state.interests.map((id) => byId(interests, id)?.label).filter(Boolean);
  const stubs = state.stubs
    .map((id, i) => {
      const cs = byId(caseStudies, id);
      return `<li class="stub" style="--card:${esc(cs.color)}; --tilt:${((i * 29) % 11) - 5}deg"><span>${esc(cs.short || cs.title)}</span></li>`;
    })
    .join('');
  const notes = STATIONS.filter((q) => state.prints[q.id]?.length)
    .map((q) => `<li><strong>${esc(q.name)}:</strong> ${esc(q.stamp.note)}</li>`)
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
           <dt>Stamps</dt><dd>${stamped()} of ${STATIONS.length} stations</dd>
         </dl>
       </div>
       <div class="pp-sheet">${sheetHTML() || '<p class="empty">No stamps yet. Look for stamp stations at the curious spots around the islands.</p>'}</div>
     </div>
     ${notes ? `<ul class="stamp-notes">${notes}</ul>` : ''}
     ${stubs ? `<h3>Ticket stubs</h3><ul class="stubs">${stubs}</ul>` : ''}
     ${state.meishi ? `<h3>In the back pocket</h3>${meishiHTML()}` : ''}
     <p class="small">Change your photo or your leaflets at the festival info by the harbour.</p>`,
    '#1F3FD1',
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
      c.font = '700 40px "Instrument Sans", "Helvetica Neue", Arial, sans-serif';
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
  if (p.id === 'cv') return studioPlace(p);
  if (p.id === 'post') return postOffice(p);
  return simplePlace(p);
}
export function openExhibit(id) {
  const cs = byId(caseStudies, id);
  if (cs) exhibit(cs);
}

export function closed() {
  stopPreview();
  unpop($('#torch'));
  $('#panel').classList.remove('night');
  stationFor = null;
  for (const a of document.querySelectorAll('#panel-body audio')) a.pause();
  if (shoesOff) {
    shoesOff = false;
    if (look().shoes !== 'none') api.toast(`You put your ${shoeName()} back on.`);
  }
  const f = onClose;
  onClose = null;
  f?.();
}

function copy(text, b, label) {
  const done = () => {
    b.textContent = label;
  };
  navigator.clipboard?.writeText(text).then(done, () => {
    b.textContent = 'Copy failed';
  });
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
    case 'slippers':
      shoesOff = true;
      return museum(byId(places, 'museum'));
    case 'lights': {
      state.lights = !state.lights;
      save();
      const cs = document.querySelector('[data-act="take-card"]')?.dataset.id;
      return cs ? exhibit(byId(caseStudies, cs)) : museum(byId(places, 'museum'));
    }
    case 'audio': {
      const a = document.querySelector('.audio-guide audio');
      if (!a) return;
      if (a.paused) a.play().catch(() => {});
      else a.pause();
      b.classList.toggle('playing', !a.paused);
      return;
    }
    case 'take-card':
      if (!state.cards.includes(d.id)) state.cards.push(d.id);
      save();
      b.textContent = 'In your bag';
      b.disabled = true;
      return;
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
    case 'copy':
      return copy(d.link, b, 'Link copied!');
    case 'copy-msg': {
      const f = document.querySelector('#pc-form');
      const v = f ? Object.fromEntries(new FormData(f)) : {};
      return copy(`${v.message || ''}\n\n${v.name || ''} ${v.email ? `<${v.email}>` : ''}`.trim(), b, 'Copied!');
    }
  }
}

export function initFestival(hooks) {
  api = hooks;
  const body = $('#panel-body');
  body.addEventListener('click', onPanelClick);
  body.addEventListener('click', (e) => {
    const sheet = e.target.closest('#sheet');
    if (sheet && stationFor) press({ currentTarget: sheet, clientX: e.clientX, clientY: e.clientY });
  });
  body.addEventListener('keydown', (e) => {
    const sheet = e.target.closest?.('#sheet');
    if (sheet && stationFor && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      press({ currentTarget: sheet });
    }
  });
  body.addEventListener('submit', (e) => {
    if (e.target.id !== 'pc-form') return;
    e.preventDefault();
    sendPostcard(e.target);
  });
  // The night-tour torch follows the pointer
  addEventListener('pointermove', (e) => {
    const t = $('#torch');
    t.style.setProperty('--mx', `${e.clientX}px`);
    t.style.setProperty('--my', `${e.clientY}px`);
  });
  $('#passport').addEventListener('click', openPassport);
  renderKit();
}

/** First thing a visitor sees. */
export function welcome() {
  if (sharedExhibit) return openExhibit(sharedExhibit.id);
  if (!state.introSeen || sharedRoute.length) return intro();
  if (state.interests.length) marks = { start: performance.now() / 1000 + 0.4 };
}
