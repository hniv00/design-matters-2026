// Weather and time of day on the islands follow the visitor's own.
//
// Nobody is asked for their location: the browser's time zone (for example
// Europe/Berlin) gives a rough city, Open-Meteo gives that city's weather,
// and the visitor's clock gives the time of day. If anything fails, the
// islands get the weather near Naoshima instead.
//
// For trying it out: add #sky-rain, #sky-snow, #sky-fog, #sky-cloudy,
// #sky-night, #sky-dusk (or combine them, #sky-rain-night) to the address.

const NAOSHIMA = { lat: 34.46, lon: 133.99, name: 'the islands' };

// Time zone → a city in it. Rough on purpose.
const ZONES = {
  'Europe/Prague': [50.08, 14.44], 'Europe/Bratislava': [48.15, 17.11], 'Europe/Berlin': [52.52, 13.4],
  'Europe/Vienna': [48.21, 16.37], 'Europe/Warsaw': [52.23, 21.01], 'Europe/Budapest': [47.5, 19.04],
  'Europe/London': [51.51, -0.13], 'Europe/Dublin': [53.35, -6.26], 'Europe/Paris': [48.86, 2.35],
  'Europe/Amsterdam': [52.37, 4.9], 'Europe/Brussels': [50.85, 4.35], 'Europe/Zurich': [47.38, 8.54],
  'Europe/Madrid': [40.42, -3.7], 'Europe/Lisbon': [38.72, -9.14], 'Europe/Rome': [41.9, 12.5],
  'Europe/Copenhagen': [55.68, 12.57], 'Europe/Stockholm': [59.33, 18.07], 'Europe/Oslo': [59.91, 10.75],
  'Europe/Helsinki': [60.17, 24.94], 'Europe/Tallinn': [59.44, 24.75], 'Europe/Riga': [56.95, 24.11],
  'Europe/Vilnius': [54.69, 25.28], 'Europe/Kyiv': [50.45, 30.52], 'Europe/Kiev': [50.45, 30.52],
  'Europe/Bucharest': [44.43, 26.1], 'Europe/Sofia': [42.7, 23.32], 'Europe/Athens': [37.98, 23.73],
  'Europe/Istanbul': [41.01, 28.98], 'Europe/Belgrade': [44.79, 20.45], 'Europe/Zagreb': [45.81, 15.98],
  'Europe/Ljubljana': [46.06, 14.51],
  'America/New_York': [40.71, -74.01], 'America/Toronto': [43.65, -79.38], 'America/Chicago': [41.88, -87.63],
  'America/Denver': [39.74, -104.99], 'America/Phoenix': [33.45, -112.07], 'America/Los_Angeles': [34.05, -118.24],
  'America/Vancouver': [49.28, -123.12], 'America/Mexico_City': [19.43, -99.13], 'America/Sao_Paulo': [-23.55, -46.63],
  'America/Argentina/Buenos_Aires': [-34.6, -58.38], 'America/Bogota': [4.71, -74.07],
  'Asia/Tokyo': [35.68, 139.69], 'Asia/Seoul': [37.57, 126.98], 'Asia/Shanghai': [31.23, 121.47],
  'Asia/Hong_Kong': [22.32, 114.17], 'Asia/Singapore': [1.35, 103.82], 'Asia/Kolkata': [28.61, 77.21],
  'Asia/Calcutta': [28.61, 77.21], 'Asia/Dubai': [25.2, 55.27], 'Asia/Jerusalem': [31.77, 35.21],
  'Asia/Bangkok': [13.76, 100.5], 'Asia/Jakarta': [-6.21, 106.85], 'Asia/Manila': [14.6, 120.98],
  'Australia/Sydney': [-33.87, 151.21], 'Australia/Melbourne': [-37.81, 144.96], 'Pacific/Auckland': [-36.85, 174.76],
  'Africa/Cairo': [30.04, 31.24], 'Africa/Johannesburg': [-26.2, 28.05], 'Africa/Lagos': [6.52, 3.38],
};

// Open-Meteo weather codes → what we draw
const KIND = (code) =>
  code == null ? 'clear'
  : code <= 1 ? 'clear'
  : code <= 3 ? 'cloudy'
  : code <= 48 ? 'fog'
  : code <= 67 || (code >= 80 && code <= 82) || code >= 95 ? 'rain'
  : 'snow';

const LABEL = { clear: 'Clear sky', cloudy: 'Cloudy', fog: 'Foggy', rain: 'Rain', snow: 'Snow' };

export const sky = { kind: 'clear', phase: 'day', label: '', forced: false };

function phaseOf(h) {
  if (h >= 21 || h < 5) return 'night';
  if (h >= 18 || h < 7) return 'dusk';
  return 'day';
}

function forced() {
  const tokens = (location.hash.startsWith('#sky-') ? location.hash.slice(5) : new URLSearchParams(location.search).get('sky') || '').split('-');
  const out = {};
  for (const t of tokens) {
    if (LABEL[t]) out.kind = t;
    if (t === 'night' || t === 'dusk' || t === 'day') out.phase = t;
  }
  return out;
}

function tick() {
  const f = forced();
  sky.phase = f.phase || phaseOf(new Date().getHours());
  if (f.kind) sky.kind = f.kind;
  sky.forced = !!(f.kind || f.phase);
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  sky.label = `${LABEL[sky.kind]} · ${time}`;
}

export async function startSky(onChange) {
  tick();
  onChange?.();
  setInterval(() => {
    tick();
    onChange?.();
  }, 30000);
  addEventListener('hashchange', () => {
    tick();
    onChange?.();
  });
  if (forced().kind) return;
  let zone = '';
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {}
  const [lat, lon] = ZONES[zone] || [NAOSHIMA.lat, NAOSHIMA.lon];
  try {
    const ctrl = new AbortController();
    setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=weather_code`, { signal: ctrl.signal });
    const j = await r.json();
    sky.kind = KIND(j?.current?.weather_code);
  } catch {
    sky.kind = 'clear';
  }
  tick();
  onChange?.();
}

export const isNight = () => sky.phase === 'night' || (sky.phase === 'dusk' && new Date().getHours() >= 19);

// ── Drawing (screen space, over the world) ──
const drops = [];
let shade = null;

/**
 * lights: [{ x, y, r }] in screen pixels, places that glow at night.
 */
export function drawSky(c, w, h, dt, lights, reduced) {
  const { kind, phase } = sky;
  c.save();
  if (kind === 'cloudy' || kind === 'rain' || kind === 'snow') {
    c.fillStyle = kind === 'cloudy' ? 'rgba(110,120,140,0.16)' : 'rgba(80,95,125,0.24)';
    c.fillRect(0, 0, w, h);
  }
  if (kind === 'fog') {
    c.fillStyle = 'rgba(245,244,240,0.42)';
    c.fillRect(0, 0, w, h);
  }
  if (phase !== 'day') {
    // dark wash with warm holes where the lanterns are
    if (!shade || shade.width !== w || shade.height !== h) {
      shade = document.createElement('canvas');
      shade.width = w;
      shade.height = h;
    }
    const s = shade.getContext('2d');
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, w, h);
    s.fillStyle = phase === 'night' ? 'rgba(16,20,58,0.58)' : 'rgba(120,60,110,0.22)';
    s.fillRect(0, 0, w, h);
    if (phase === 'night') {
      s.globalCompositeOperation = 'destination-out';
      for (const l of lights) {
        const g = s.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, 'rgba(0,0,0,0.85)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        s.fillStyle = g;
        s.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }
    }
    c.drawImage(shade, 0, 0);
    if (phase === 'night') {
      c.globalCompositeOperation = 'lighter';
      for (const l of lights) {
        const g = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * 0.7);
        g.addColorStop(0, 'rgba(255,190,90,0.28)');
        g.addColorStop(1, 'rgba(255,190,90,0)');
        c.fillStyle = g;
        c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
      }
      c.globalCompositeOperation = 'source-over';
    }
    if (phase === 'dusk') {
      c.fillStyle = 'rgba(255,140,60,0.10)';
      c.fillRect(0, 0, w, h);
    }
  }
  // rain and snow
  if ((kind === 'rain' || kind === 'snow') && !reduced) {
    const want = Math.round((w * h) / (kind === 'rain' ? 5000 : 9000));
    while (drops.length < want) drops.push({ x: Math.random() * w, y: Math.random() * h, v: 0.6 + Math.random() * 0.6, p: Math.random() * 6 });
    drops.length = Math.min(drops.length, want);
    c.strokeStyle = 'rgba(235,242,255,0.6)';
    c.fillStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 1.4;
    c.beginPath();
    for (const d of drops) {
      if (kind === 'rain') {
        d.y += 900 * d.v * dt;
        d.x -= 120 * d.v * dt;
        c.moveTo(d.x, d.y);
        c.lineTo(d.x + 5, d.y - 16 * d.v);
      } else {
        d.y += 50 * d.v * dt;
        d.p += dt;
        d.x += Math.sin(d.p) * 20 * dt;
      }
      if (d.y > h + 20) {
        d.y = -20;
        d.x = Math.random() * (w + 100);
      }
      if (d.x < -20) d.x = w + 10;
    }
    c.stroke();
    if (kind === 'snow') {
      for (const d of drops) {
        c.beginPath();
        c.arc(d.x, d.y, 1.6 + d.v * 1.4, 0, Math.PI * 2);
        c.fill();
      }
    }
  }
  c.restore();
}
