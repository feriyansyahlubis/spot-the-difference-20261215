// paint.js — every carriage of The Night Train is drawn procedurally on canvas.
// Each scene painter receives the set of difference ids that are "altered" in
// the right-hand panel; the left panel is painted with an empty set.  A
// difference is therefore data, not a second copy of the artwork: flip one id
// and exactly one fair, clearly-visible detail changes (a missing bottle, a
// recoloured lamp, a moved lever...).  Panel space is 600 x 470 units.

export const PW = 600, PH = 470;

// ---------- tiny drawing helpers ----------
const TAU = Math.PI * 2;
export function rr(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
export function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } }
export function ell(g, x, y, rx, ry, fill, rot = 0) {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
}
export function poly(g, pts, fill) {
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); }
}
export function line(g, x1, y1, x2, y2, stroke, w = 2) {
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
  g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.stroke();
}
export function txt(g, s, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, serif') {
  g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'middle';
  g.font = `${weight} ${size}px ${font}`; g.fillText(s, x, y);
}
function gradV(g, x, y, w, h, stops) {
  const gr = g.createLinearGradient(x, y, x, y + h);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  g.fillStyle = gr; g.fillRect(x, y, w, h);
}
function glow(g, x, y, r, color) {
  const gr = g.createRadialGradient(x, y, 2, x, y, r);
  gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
// deterministic pseudo-random from a seed, so both panels share every star
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// ---------- shared carriage furniture ----------
function shell(g, wall, wallDark, trim, floorA, floorB) {
  gradV(g, 0, 0, PW, PH, [[0, wall], [0.72, wallDark], [1, wallDark]]);
  // ceiling cove + brass rail
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, 0, PW, 26);
  g.fillStyle = trim; g.fillRect(0, 26, PW, 4);
  // wall panelling
  g.strokeStyle = 'rgba(255,255,255,0.10)'; g.lineWidth = 2;
  for (let x = 18; x < PW; x += 74) { rr(g, x, 42, 60, 300, 8); g.stroke(); }
  // wainscot
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 344, PW, 34);
  g.fillStyle = trim; g.fillRect(0, 344, PW, 3);
  // floor planks in perspective
  gradV(g, 0, 378, PW, PH - 378, [[0, floorA], [1, floorB]]);
  g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 2;
  for (let i = 0; i <= 10; i++) line(g, i * 60, 378, i * 60 - 40 + (i * 8), PH, 'rgba(0,0,0,0.30)', 2);
  line(g, 0, 404, PW, 404, 'rgba(0,0,0,0.22)', 2);
  line(g, 0, 436, PW, 436, 'rgba(0,0,0,0.22)', 2);
  // rivets along the ceiling rail
  for (let x = 16; x < PW; x += 34) circ(g, x, 15, 3, 'rgba(255,220,150,0.55)');
}
function rug(g, x, y, w, base, accent, diamond) {
  ell(g, x, y, w / 2, 30, base);
  ell(g, x, y, w / 2 - 14, 23, accent);
  ell(g, x, y, w / 2 - 30, 16, base);
  poly(g, [[x, y - 13], [x + 26, y], [x, y + 13], [x - 26, y]], diamond);
  circ(g, x, y, 5, accent);
  for (const dx of [-w / 3, w / 3]) poly(g, [[x + dx, y - 8], [x + dx + 15, y], [x + dx, y + 8], [x + dx - 15, y]], diamond);
}
function nightWindow(g, x, y, w, h, seed, opts = {}) {
  const r = rng(seed);
  // frame
  rr(g, x - 7, y - 7, w + 14, h + 14, 16); g.fillStyle = opts.frame || '#5a3d22'; g.fill();
  rr(g, x - 3, y - 3, w + 6, h + 6, 12); g.fillStyle = '#c9a45c'; g.fill();
  g.save(); rr(g, x, y, w, h, 10); g.clip();
  gradV(g, x, y, w, h, [[0, '#0b1533'], [0.65, '#1b2c5e'], [1, '#33507e']]);
  for (let i = 0; i < 42; i++) {
    const sx = x + r() * w, sy = y + r() * h * 0.75, sr = 0.8 + r() * 1.7;
    circ(g, sx, sy, sr, `rgba(255,246,200,${0.45 + r() * 0.55})`);
  }
  if (opts.moon !== false) {
    glow(g, x + w * 0.72, y + h * 0.28, 44, 'rgba(255,240,190,0.5)');
    circ(g, x + w * 0.72, y + h * 0.28, 17, '#f7e8b0');
    circ(g, x + w * 0.72 - 6, y + h * 0.28 - 4, 3.4, '#e3cf8d');
    circ(g, x + w * 0.72 + 5, y + h * 0.28 + 7, 2.6, '#e3cf8d');
  }
  if (opts.shooting) {
    line(g, x + w * 0.18, y + h * 0.16, x + w * 0.46, y + h * 0.34, '#fff3c4', 3);
    circ(g, x + w * 0.47, y + h * 0.35, 3.4, '#fff8d8');
  }
  // passing hills + pine silhouettes + a far village light or two
  poly(g, [[x, y + h], [x, y + h * 0.78], [x + w * 0.3, y + h * 0.66], [x + w * 0.62, y + h * 0.8], [x + w, y + h * 0.7], [x + w, y + h]], '#101d38');
  for (let i = 0; i < 6; i++) {
    const px = x + 8 + r() * (w - 16), ph = 16 + r() * 20, py = y + h - 4;
    poly(g, [[px, py - ph], [px - 7, py], [px + 7, py]], '#0a1428');
  }
  circ(g, x + w * 0.22, y + h * 0.86, 2.6, '#ffd98a');
  circ(g, x + w * 0.84, y + h * 0.9, 2.2, '#ffd98a');
  // glass sheen
  poly(g, [[x + w * 0.12, y + h], [x + w * 0.42, y], [x + w * 0.58, y], [x + w * 0.28, y + h]], 'rgba(255,255,255,0.07)');
  g.restore();
  line(g, x + w / 2, y, x + w / 2, y + h, opts.frame || '#5a3d22', 5);
  line(g, x, y + h / 2, x + w, y + h / 2, opts.frame || '#5a3d22', 4);
}
function curtain(g, x, y, w, h, color, short = false) {
  const hh = short ? h * 0.55 : h;
  for (let i = 0; i < 4; i++) {
    const cx = x + (w / 4) * i;
    gradV(g, cx, y, w / 4, hh, [[0, color], [1, 'rgba(0,0,0,0.35)']]);
    g.fillStyle = color; g.globalAlpha = 0.92;
    g.beginPath();
    g.moveTo(cx, y); g.quadraticCurveTo(cx + w / 8, y + hh * 0.5, cx + 2, y + hh);
    g.lineTo(cx + w / 4 - 2, y + hh);
    g.quadraticCurveTo(cx + w / 8, y + hh * 0.5, cx + w / 4, y);
    g.closePath(); g.fill(); g.globalAlpha = 1;
  }
  g.fillStyle = '#c9a45c'; g.fillRect(x - 3, y + hh - 4, w + 6, 5);
}
function pendantLamp(g, x, y, shade) {
  line(g, x, 26, x, y, '#2c2118', 3);
  glow(g, x, y + 26, 74, 'rgba(255,196,96,0.42)');
  poly(g, [[x - 30, y + 24], [x + 30, y + 24], [x + 13, y - 4], [x - 13, y - 4]], shade);
  ell(g, x, y + 24, 30, 6, 'rgba(0,0,0,0.25)');
  circ(g, x, y + 27, 8, '#ffe6a8');
  circ(g, x, y - 7, 5, '#c9a45c');
}
function wallClock(g, x, y, r, hourAngle, minAngle) {
  circ(g, x, y, r + 5, '#5a3d22'); circ(g, x, y, r, '#f6ecd4');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    line(g, x + Math.sin(a) * (r - 6), y - Math.cos(a) * (r - 6), x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2), '#4a3826', i % 3 ? 1.6 : 3);
  }
  line(g, x, y, x + Math.sin(hourAngle) * r * 0.52, y - Math.cos(hourAngle) * r * 0.52, '#33241a', 4);
  line(g, x, y, x + Math.sin(minAngle) * r * 0.78, y - Math.cos(minAngle) * r * 0.78, '#33241a', 2.6);
  circ(g, x, y, 3.6, '#b03a2e');
}
function person(g, x, y, s, coat, skin, opts = {}) {
  // seated traveller silhouette, side-ish view
  ell(g, x, y + 62 * s, 34 * s, 10 * s, 'rgba(0,0,0,0.25)');
  poly(g, [[x - 20 * s, y + 62 * s], [x - 14 * s, y + 6 * s], [x + 16 * s, y + 6 * s], [x + 24 * s, y + 62 * s]], coat);
  circ(g, x + 1 * s, y - 12 * s, 15 * s, skin);
  // hair / hat
  if (opts.hat) {
    ell(g, x + 1 * s, y - 22 * s, 24 * s, 6 * s, opts.hat);
    rr(g, x - 13 * s, y - 40 * s, 28 * s, 19 * s, 5 * s); g.fillStyle = opts.hat; g.fill();
    g.fillStyle = '#c9a45c'; g.fillRect(x - 13 * s, y - 26 * s, 28 * s, 4 * s);
  } else {
    g.beginPath(); g.arc(x + 1 * s, y - 15 * s, 15 * s, Math.PI, TAU); g.fillStyle = opts.hair || '#3a2a1c'; g.fill();
    circ(g, x - 12 * s, y - 24 * s, 7 * s, opts.hair || '#3a2a1c'); // bun
  }
  // arm reaching forward
  line(g, x + 10 * s, y + 22 * s, x + 38 * s, y + 40 * s, coat, 11 * s);
  circ(g, x + 40 * s, y + 41 * s, 6 * s, skin);
  // scarf / collar
  poly(g, [[x - 10 * s, y + 2 * s], [x + 14 * s, y + 2 * s], [x + 2 * s, y + 20 * s]], opts.scarf || '#e8dcc0');
}
function chair(g, x, y, color, flip = 1) {
  rr(g, x - 24, y - 58, 48, 62, 10); g.fillStyle = color; g.fill();
  rr(g, x - 17, y - 50, 34, 46, 8); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fill();
  g.fillStyle = '#4a3220'; g.fillRect(x - 26, y + 2, 52, 8);
  g.fillRect(x - 22, y + 10, 7, 44); g.fillRect(x + 15, y + 10, 7, 44);
  circ(g, x - 18, y - 58, 5, '#c9a45c'); circ(g, x + 18, y - 58, 5, '#c9a45c');
  void flip;
}
function plantPot(g, x, y, s, leaf, flower) {
  poly(g, [[x - 16 * s, y], [x + 16 * s, y], [x + 11 * s, y + 26 * s], [x - 11 * s, y + 26 * s]], '#a5522f');
  g.fillStyle = '#c46a3d'; g.fillRect(x - 18 * s, y - 6 * s, 36 * s, 8 * s);
  const r = rng(Math.round(x * 7 + y));
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.7, len = (30 + r() * 26) * s;
    const ex = x + Math.cos(a) * len, ey = y - 4 * s + Math.sin(a) * len;
    line(g, x, y - 4 * s, ex, ey, leaf, 3.4 * s);
    ell(g, ex, ey, 9 * s, 4.6 * s, leaf, a);
  }
  if (flower) for (let i = 0; i < 5; i++) {
    const fx = x + (r() - 0.5) * 44 * s, fy = y - (26 + r() * 26) * s;
    for (let p = 0; p < 5; p++) circ(g, fx + Math.cos(p / 5 * TAU) * 5 * s, fy + Math.sin(p / 5 * TAU) * 5 * s, 4.4 * s, flower);
    circ(g, fx, fy, 3.4 * s, '#ffd94d');
  }
}
function cat(g, x, y, s, fur, opts = {}) {
  ell(g, x, y + 16 * s, 30 * s, 8 * s, 'rgba(0,0,0,0.25)');
  ell(g, x, y + 4 * s, 26 * s, 15 * s, fur);                       // body
  circ(g, x + 24 * s, y - 8 * s, 13 * s, fur);                      // head
  poly(g, [[x + 14 * s, y - 16 * s], [x + 18 * s, y - 30 * s], [x + 24 * s, y - 18 * s]], fur);
  poly(g, [[x + 26 * s, y - 18 * s], [x + 34 * s, y - 30 * s], [x + 36 * s, y - 14 * s]], fur);
  circ(g, x + 28 * s, y - 9 * s, 2.2 * s, '#1c1c22');
  circ(g, x + 36 * s, y - 5 * s, 2 * s, '#e58aa0');
  if (!opts.noTail) {
    g.beginPath(); g.moveTo(x - 24 * s, y + 6 * s);
    g.quadraticCurveTo(x - 46 * s, y - 6 * s, x - 40 * s, y - 28 * s);
    g.strokeStyle = fur; g.lineWidth = 7 * s; g.lineCap = 'round'; g.stroke();
    circ(g, x - 40 * s, y - 28 * s, 4.6 * s, opts.tailTip || fur);
  }
  g.fillStyle = fur; g.fillRect(x - 16 * s, y + 12 * s, 8 * s, 12 * s); g.fillRect(x + 12 * s, y + 12 * s, 8 * s, 12 * s);
  // collar + bell
  line(g, x + 15 * s, y + 2 * s, x + 33 * s, y + 3 * s, '#c0392b', 4 * s);
  circ(g, x + 25 * s, y + 7 * s, 3.6 * s, '#ffd94d');
}
function suitcase(g, x, y, w, h, body, strap, sticker) {
  ell(g, x + w / 2, y + h + 5, w / 2, 7, 'rgba(0,0,0,0.28)');
  rr(g, x, y, w, h, 9); g.fillStyle = body; g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2; rr(g, x, y, w, h, 9); g.stroke();
  g.fillStyle = strap; g.fillRect(x + w * 0.18, y, 9, h); g.fillRect(x + w * 0.74, y, 9, h);
  rr(g, x + w / 2 - 17, y - 11, 34, 13, 6); g.strokeStyle = strap; g.lineWidth = 5; g.stroke();
  circ(g, x + w * 0.18 + 4, y + h / 2, 5, '#d9b45f'); circ(g, x + w * 0.74 + 4, y + h / 2, 5, '#d9b45f');
  if (sticker) { circ(g, x + w * 0.5, y + h * 0.42, 11, sticker); txt(g, '★', x + w * 0.5, y + h * 0.43, 15, '#fff6da'); }
}
function bookRow(g, x, y, w, seed, gapAt = -1) {
  const r = rng(seed); const cols = ['#b03a2e', '#2471a3', '#1e8449', '#b7950b', '#6c3483', '#ca6f1e', '#117a65', '#922b21'];
  let cx = x; let i = 0;
  while (cx < x + w - 12) {
    const bw = 11 + r() * 9, bh = 40 + r() * 18;
    if (i !== gapAt) {
      g.fillStyle = cols[Math.floor(r() * cols.length)];
      g.fillRect(cx, y - bh, bw, bh);
      g.fillStyle = 'rgba(255,235,180,0.75)'; g.fillRect(cx + 2, y - bh + 6, bw - 4, 3);
      g.fillRect(cx + 2, y - 10, bw - 4, 3);
    } else { r(); }
    cx += bw + 2.5; i++;
  }
  g.fillStyle = '#4a3220'; g.fillRect(x - 5, y, w + 10, 7);
}
function bottle(g, x, y, s, glass, label) {
  rr(g, x - 9 * s, y - 34 * s, 18 * s, 34 * s, 5 * s); g.fillStyle = glass; g.fill();
  g.fillStyle = glass; g.fillRect(x - 4 * s, y - 50 * s, 8 * s, 18 * s);
  g.fillStyle = '#c9a45c'; g.fillRect(x - 4.6 * s, y - 54 * s, 9.2 * s, 6 * s);
  rr(g, x - 7 * s, y - 26 * s, 14 * s, 15 * s, 2 * s); g.fillStyle = label; g.fill();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x - 6 * s, y - 46 * s, 3.4 * s, 40 * s);
}
function cupSaucer(g, x, y, s, cup) {
  ell(g, x, y + 3 * s, 17 * s, 5 * s, '#e9e2d2');
  poly(g, [[x - 12 * s, y - 13 * s], [x + 12 * s, y - 13 * s], [x + 8 * s, y + 2 * s], [x - 8 * s, y + 2 * s]], cup);
  ell(g, x, y - 13 * s, 12 * s, 3.6 * s, '#5a3820');
  g.beginPath(); g.arc(x + 14 * s, y - 7 * s, 6 * s, -1.2, 1.2); g.strokeStyle = cup; g.lineWidth = 3 * s; g.stroke();
  // steam curls
  g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineWidth = 2.2 * s;
  for (const dx of [-5, 4]) {
    g.beginPath(); g.moveTo(x + dx * s, y - 18 * s);
    g.quadraticCurveTo(x + (dx - 5) * s, y - 28 * s, x + dx * s, y - 38 * s); g.stroke();
  }
}
function poster(g, x, y, w, h, bg, draw) {
  rr(g, x - 4, y - 4, w + 8, h + 8, 4); g.fillStyle = '#3c2a18'; g.fill();
  g.fillStyle = bg; g.fillRect(x, y, w, h);
  draw(x, y, w, h);
}
function garland(g, x1, x2, y, sag, seed, bulbOverride) {
  const r = rng(seed);
  g.beginPath(); g.moveTo(x1, y);
  g.quadraticCurveTo((x1 + x2) / 2, y + sag * 2, x2, y);
  g.strokeStyle = 'rgba(30,24,18,0.8)'; g.lineWidth = 2; g.stroke();
  const cols = ['#ffcf5c', '#ff8a7a', '#8ae0c8', '#9ec5ff', '#ffb3d9'];
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
    const rolled = cols[Math.floor(r() * cols.length)];   // always roll: overriding must not reshuffle later bulbs
    const c = bulbOverride && i === 6 ? bulbOverride : rolled;
    glow(g, bx, by + 8, bulbOverride && i === 6 ? 30 : 17, 'rgba(255,205,110,0.35)');
    circ(g, bx, by + 8, bulbOverride && i === 6 ? 9 : 5, c);
    line(g, bx, by, bx, by + 4, '#2c2118', 2);
  }
}

// ================= Scene 1 — The Dining Car =================
function paintDining(g, A) {
  shell(g, '#175e63', '#0e3f46', '#c9a45c', '#7a5230', '#4e3319');
  nightWindow(g, 52, 58, 128, 150, 11);
  nightWindow(g, 236, 58, 128, 150, 22, { moon: !A.has('moon') });
  nightWindow(g, 420, 58, 128, 150, 33);
  curtain(g, 44, 50, 26, 168, '#8e2f38');
  curtain(g, 162, 50, 26, 168, '#8e2f38');
  curtain(g, 412, 50, 26, 168, '#8e2f38');
  curtain(g, 530, 50, 26, 168, A.has('curtain') ? '#2e6da4' : '#8e2f38', A.has('curtain'));
  // menu board between windows (left) + clock (right)
  poster(g, 196, 66, 34, 96, '#20312c', (x, y) => {
    txt(g, 'MENU', x + 17, y + 14, 11, '#f2d492');
    for (let i = 0; i < 5; i++) line(g, x + 6, y + 30 + i * 13, x + 28, y + 30 + i * 13, 'rgba(240,230,200,0.75)', 2.4);
    if (!A.has('menustar')) { circ(g, x + 17, y + 86, 12, 'rgba(255,217,77,0.22)'); txt(g, '★', x + 17, y + 86, 29, '#ffd94d'); }
  });
  wallClock(g, 392, 92, 25, A.has('clock') ? 5.6 : 3.35, A.has('clock') ? 0.4 : 5.5);
  pendantLamp(g, 116, 44, A.has('lamp') ? '#1e8449' : '#b03a2e');
  pendantLamp(g, 300, 44, '#b03a2e');
  pendantLamp(g, 484, 44, '#b03a2e');
  rug(g, 300, 434, 470, '#7b2d3b', '#a34a56', '#e8c87a');
  // two dressed tables with diners
  const table = (cx, vaseFlower, withBottle, cake) => {
    ell(g, cx, 392, 96, 15, 'rgba(0,0,0,0.3)');
    poly(g, [[cx - 88, 306], [cx + 88, 306], [cx + 72, 382], [cx - 72, 382]], '#f3ead6');
    poly(g, [[cx - 88, 306], [cx + 88, 306], [cx + 84, 326], [cx - 84, 326]], '#e3d3ae');
    g.fillStyle = '#8e2f38'; g.fillRect(cx - 88, 300, 176, 9);
    for (let i = -3; i <= 3; i++) line(g, cx + i * 24, 330, cx + i * 20, 378, 'rgba(160,130,90,0.35)', 3);
    g.fillStyle = 'rgba(142,47,56,0.85)'; g.fillRect(cx - 74, 368, 148, 6);
    for (let i = 0; i < 9; i++) circ(g, cx - 64 + i * 16, 358, 3, 'rgba(201,164,92,0.8)');
    // plates + food
    for (const dx of [-46, 46]) {
      ell(g, cx + dx, 318, 26, 8, '#ffffff'); ell(g, cx + dx, 316, 19, 6, '#e8ddc4');
      circ(g, cx + dx - 6, 314, 6, '#d98a3d'); circ(g, cx + dx + 7, 315, 5, '#7fae4c'); circ(g, cx + dx + 1, 311, 4.6, '#c0392b');
    }
    cupSaucer(g, cx - 70, 330, 0.8, '#2471a3');
    cupSaucer(g, cx + 72, 330, 0.8, '#b03a2e');
    // vase of flowers
    poly(g, [[cx - 9, 306], [cx + 9, 306], [cx + 5, 278], [cx - 5, 278]], '#2e6da4');
    for (let i = -2; i <= 2; i++) {
      line(g, cx, 282, cx + i * 13, 256 - Math.abs(i) * -4, '#2e7d46', 2.6);
      for (let p = 0; p < 5; p++) circ(g, cx + i * 13 + Math.cos(p / 5 * TAU) * 6, 252 + Math.abs(i) * 5 + Math.sin(p / 5 * TAU) * 6, 5.4, vaseFlower);
      circ(g, cx + i * 13, 252 + Math.abs(i) * 5, 3.8, '#fff3c4');
    }
    if (withBottle) bottle(g, cx + 34, 306, 0.95, '#14532d', '#f2d492');
    bottle(g, cx - 34, 306, 0.8, '#6c1f2e', '#e8dcc0');
    if (cake) {
      line(g, cx - 58, 306, cx - 58, 288, '#c9a45c', 4);
      ell(g, cx - 58, 288, 24, 6, '#d9b45f');
      rr(g, cx - 76, 264, 36, 22, 5); g.fillStyle = '#f7d9e3'; g.fill();
      g.fillStyle = '#e58aa0'; g.fillRect(cx - 76, 264, 36, 7);
      circ(g, cx - 66, 260, 5, '#c0392b'); circ(g, cx - 52, 260, 5, '#c0392b');
    }
  };
  chair(g, 58, 330, '#7b2d3b'); chair(g, 542, 330, '#7b2d3b');
  person(g, 86, 252, 1.0, '#31456e', '#e8b48c', { hair: '#241812', scarf: '#e8c87a' });
  person(g, 512, 252, 1.0, '#5b3a6e', '#c98a5e', { hat: A.has('hat') ? null : '#8e2f5e', hair: '#120d0a', scarf: '#8ae0c8' });
  table(168, A.has('flowers') ? '#ffd94d' : '#ef7fa8', true, !A.has('cake'));
  table(432, '#ef7fa8', !A.has('bottle'), true);
  if (!A.has('cat')) cat(g, 452, 408, 0.9, '#e08a3c', { tailTip: '#fff3e0' });
  plantPot(g, 300, 372, 0.95, '#2e7d46', '#ef7fa8');
  // luggage rack with a case + hatbox
  g.fillStyle = '#4a3220'; g.fillRect(232, 222, 136, 7);
  suitcase(g, 240, 182, 74, 40, '#8a5a2b', '#4a3220', '#2471a3');
  circ(g, 342, 202, 21, '#7b2d3b'); circ(g, 342, 202, 21, null);
  g.strokeStyle = '#c9a45c'; g.lineWidth = 3; g.beginPath(); g.arc(342, 202, 21, 0, TAU); g.stroke();
}

// ================= Scene 2 — The Sleeper =================
function paintSleeper(g, A) {
  shell(g, '#3d2b5c', '#271a40', '#c9a45c', '#5e4630', '#3a2a18');
  nightWindow(g, 236, 52, 128, 158, 44, { shooting: !A.has('shooting') });
  curtain(g, 228, 44, 26, 176, '#274b73');
  curtain(g, 346, 44, 26, 176, '#274b73');
  garland(g, 40, 560, 40, 26, 7, A.has('garland') ? '#ff3b30' : null);
  poly(g, [[252, 210], [348, 210], [430, 400], [300, 400]], 'rgba(190,215,255,0.10)'); // moonlight spill
  poster(g, 58, 66, 74, 96, '#16294d', (x, y, w, h) => {
    if (A.has('poster')) { circ(g, x + w / 2, y + 36, 17, '#ffd94d'); for (let i = 0; i < 8; i++) line(g, x + w / 2 + Math.cos(i / 8 * TAU) * 21, y + 36 + Math.sin(i / 8 * TAU) * 21, x + w / 2 + Math.cos(i / 8 * TAU) * 28, y + 36 + Math.sin(i / 8 * TAU) * 28, '#ffd94d', 3); }
    else { circ(g, x + w / 2, y + 36, 16, '#f7e8b0'); circ(g, x + w / 2 + 8, y + 30, 13, '#16294d'); }
    txt(g, 'SLEEP', x + w / 2, y + 72, 15, '#e8dcc0');
    txt(g, 'TIGHT', x + w / 2, y + 89, 13, '#9ec5ff');
  });
  poster(g, 468, 66, 74, 96, '#4a1f2e', (x, y, w) => {
    poly(g, [[x + 12, y + 58], [x + w / 2, y + 16], [x + w - 12, y + 58]], '#e8c87a');
    g.fillStyle = '#31456e'; g.fillRect(x + 18, y + 58, w - 36, 22);
    txt(g, 'ALPINE', x + w / 2, y + 90, 12, '#f2d492');
  });
  const bunk = (x, blanket, stripe) => {
    // frame posts
    g.fillStyle = '#4a3220'; g.fillRect(x, 168, 10, 218); g.fillRect(x + 196, 168, 10, 218);
    [196, 322].forEach((by, bi) => {
      rr(g, x - 4, by, 214, 52, 9); g.fillStyle = blanket; g.fill();
      // only the UPPER bunk's stripe is the difference; the lower keeps its gold
      g.fillStyle = bi === 0 ? stripe : '#e8c87a'; g.fillRect(x - 4, by + 34, 214, 9);
      g.fillStyle = 'rgba(255,255,255,0.20)';
      for (let dx = 18; dx < 200; dx += 30) circ(g, x + dx, by + 18, 3.2, 'rgba(255,255,255,0.20)');
      g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x - 4, by, 214, 8);
      rr(g, x + 8, by - 16, 58, 30, 11); g.fillStyle = '#f6ecd4'; g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2; rr(g, x + 8, by - 16, 58, 30, 11); g.stroke();
      // safety rail
      line(g, x + 84, by - 22, x + 204, by - 22, '#c9a45c', 5);
      line(g, x + 100, by - 22, x + 100, by + 2, '#c9a45c', 4);
      line(g, x + 160, by - 22, x + 160, by + 2, '#c9a45c', 4);
    });
    // ladder
    line(g, x + 216, 210, x + 216, 392, '#6e4f2a', 6); line(g, x + 240, 210, x + 240, 392, '#6e4f2a', 6);
    for (let i = 0; i < 5; i++) line(g, x + 216, 238 + i * 36, x + 240, 238 + i * 36, '#8a6a3d', 5);
  };
  bunk(26, '#7b2d4e', A.has('blanket') ? '#2ecc71' : '#e8c87a');
  // right bunk drawn mirrored by hand (no ladder)
  g.fillStyle = '#4a3220'; g.fillRect(368, 168, 10, 218); g.fillRect(564, 168, 10, 218);
  for (const by of [196, 322]) {
    rr(g, 364, by, 214, 52, 9); g.fillStyle = '#274b73'; g.fill();
    g.fillStyle = '#e8c87a'; g.fillRect(364, by + 34, 214, 9);
    g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(364, by, 214, 8);
    rr(g, 500, by - 16, 58, 30, 11); g.fillStyle = '#f6ecd4'; g.fill();
    line(g, 372, by - 22, 492, by - 22, '#c9a45c', 5);
  }
  // teddy on the lower-left bunk
  if (!A.has('teddy')) {
    const tx = 168, ty = 300;
    circ(g, tx - 13, ty - 26, 9, '#a9713d'); circ(g, tx + 13, ty - 26, 9, '#a9713d');
    circ(g, tx - 13, ty - 26, 4.5, '#e8c8a0'); circ(g, tx + 13, ty - 26, 4.5, '#e8c8a0');
    circ(g, tx, ty - 14, 17, '#b9834a'); ell(g, tx, ty + 14, 17, 19, '#b9834a');
    ell(g, tx, ty + 16, 10, 12, '#e8c8a0');
    circ(g, tx - 6, ty - 17, 2.6, '#241812'); circ(g, tx + 6, ty - 17, 2.6, '#241812');
    ell(g, tx, ty - 8, 6, 4.4, '#e8c8a0'); circ(g, tx, ty - 10, 2.6, '#5a3820');
    ell(g, tx - 19, ty + 8, 7, 13, '#a9713d', 0.5); ell(g, tx + 19, ty + 8, 7, 13, '#a9713d', -0.5);
    poly(g, [[tx - 8, ty + 1], [tx + 8, ty + 1], [tx, ty + 12]], '#c0392b'); // bow
  }
  // sleeping traveller, upper right bunk (just a head + hair over the blanket)
  circ(g, 522, 196, 15, '#e8b48c');
  g.beginPath(); g.arc(522, 192, 15, Math.PI * 0.95, TAU * 1.02); g.fillStyle = '#3a2a1c'; g.fill();
  line(g, 514, 198, 521, 198, '#8a5a3d', 2); // closed eye
  // reading lamp + book stack on the centre table
  g.fillStyle = '#4a3220'; g.fillRect(268, 330, 64, 8); g.fillRect(294, 338, 12, 52);
  pendantLamp(g, 300, 258, '#274b73');
  const bookCols = A.has('books') ? ['#b03a2e', '#2471a3', '#2ecc71'] : ['#b03a2e', '#2471a3', '#b7950b']; // bottom..top
  bookCols.forEach((c, i) => { rr(g, 272 + i * 3, 318 - i * 13, 52 - i * 6, 12, 3); g.fillStyle = c; g.fill(); g.fillStyle = 'rgba(255,240,200,0.8)'; g.fillRect(276 + i * 3, 322 - i * 13, 30, 3); });
  cupSaucer(g, 318, 330, 0.75, '#6c3483');
  // alarm clock on the floor table
  const ax = 452, ay = 300;
  if (!A.has('alarm')) { circ(g, ax - 15, ay - 22, 9, '#d9b45f'); circ(g, ax + 15, ay - 22, 9, '#d9b45f'); }
  circ(g, ax, ay, 24, '#b03a2e'); circ(g, ax, ay, 19, '#f6ecd4');
  line(g, ax, ay, ax + 8, ay - 11, '#33241a', 3); line(g, ax, ay, ax - 12, ay + 3, '#33241a', 2.4);
  line(g, ax - 12, ay + 20, ax - 18, ay + 32, '#7a7a82', 4); line(g, ax + 12, ay + 20, ax + 18, ay + 32, '#7a7a82', 4);
  g.fillStyle = '#4a3220'; g.fillRect(420, 332, 64, 8); g.fillRect(446, 340, 12, 50);
  rug(g, 300, 440, 380, '#33245a', '#4a3678', '#e8c87a');
  // slippers + suitcase + pillow shape diff on upper-left
  const slipper = (x, y, c) => { ell(g, x, y, 22, 9, c); ell(g, x - 8, y - 5, 13, 8, c); ell(g, x - 8, y - 6, 8, 4.6, '#f6ecd4'); };
  slipper(120, 424, '#c0392b');
  if (!A.has('slipper')) slipper(172, 430, '#c0392b');
  suitcase(g, 402, 392, 96, 52, '#5b3a6e', '#33241a', A.has('sticker') ? null : '#e8c87a');
  if (A.has('pillow')) { // round bolster instead of the square pillow, upper-left bunk
    rr(g, 32, 177, 62, 24, 12); g.fillStyle = '#ef7fa8'; g.fill();
    circ(g, 38, 189, 8, '#d95f8c'); circ(g, 88, 189, 8, '#d95f8c');
  }
}

// ================= Scene 3 — The Library Car =================
function paintLibrary(g, A) {
  shell(g, '#5e2a2a', '#3f1c1c', '#c9a45c', '#6e4a2a', '#422a14');
  // big round observation window
  circ(g, 300, 138, 86, '#5a3d22'); circ(g, 300, 138, 78, '#c9a45c');
  g.save(); g.beginPath(); g.arc(300, 138, 72, 0, TAU); g.clip();
  gradV(g, 228, 66, 144, 144, [[0, '#0b1533'], [1, '#33507e']]);
  const r = rng(99);
  for (let i = 0; i < 50; i++) circ(g, 232 + r() * 136, 70 + r() * 100, 0.8 + r() * 1.6, 'rgba(255,246,200,0.9)');
  circ(g, 338, 104, 15, '#f7e8b0'); glow(g, 338, 104, 40, 'rgba(255,240,190,0.45)');
  poly(g, [[228, 210], [228, 178], [286, 158], [340, 182], [372, 166], [372, 210]], '#101d38');
  g.restore();
  line(g, 300, 66, 300, 210, '#5a3d22', 5); line(g, 228, 138, 372, 138, '#5a3d22', 5);
  // bookshelves both sides
  for (const sx of [22, 452]) {
    rr(g, sx, 52, 126, 292, 8); g.fillStyle = '#3c2413'; g.fill();
    rr(g, sx + 6, 58, 114, 280, 6); g.fillStyle = '#54341b'; g.fill();
    for (let sIdx = 0; sIdx < 4; sIdx++) {
      const sy = 128 + sIdx * 70;
      const gap = (sx === 22 && sIdx === 1 && A.has('bookgap')) ? 4 : -1;
      bookRow(g, sx + 12, sy, 102, sx * 3 + sIdx * 17, gap);
    }
  }
  // portrait above left shelf gap / on the wall centre-left
  poster(g, 168, 60, 52, 68, '#2c3e50', (x, y, w) => {
    circ(g, x + w / 2, y + 26, 13, '#e8b48c');
    poly(g, [[x + 8, y + 62], [x + w / 2, y + 38], [x + w - 8, y + 62]], '#31456e');
    if (!A.has('portrait')) { ell(g, x + w / 2, y + 15, 19, 5, '#20312c'); rr(g, x + w / 2 - 11, y - 2, 22, 16, 4); g.fillStyle = '#20312c'; g.fill(); }
    else { g.beginPath(); g.arc(x + w / 2, y + 22, 13, Math.PI, TAU); g.fillStyle = '#e8e2d2'; g.fill(); }
  });
  wallClock(g, 408, 92, 24, 3.35, 5.5);
  // fireplace centre
  rr(g, 248, 252, 104, 118, 8); g.fillStyle = '#6e3b2a'; g.fill();
  g.fillStyle = '#8a5a44';
  for (let yy = 258; yy < 364; yy += 16) for (let xx = 254; xx < 346; xx += 24) g.fillRect(xx + ((yy / 16) % 2) * 12, yy, 20, 11);
  rr(g, 238, 240, 124, 16, 5); g.fillStyle = '#4a3220'; g.fill();
  poly(g, [[268, 368], [276, 292], [324, 292], [332, 368]], '#1c1008');
  const flameH = A.has('fire') ? 26 : 52;
  glow(g, 300, 340, 66, 'rgba(255,150,60,0.5)');
  for (const [fx, fh, fc] of [[284, flameH * 0.8, '#e67e22'], [300, flameH, '#f39c2c'], [316, flameH * 0.85, '#e67e22'], [300, flameH * 0.55, '#ffd94d']]) {
    poly(g, [[fx - 11, 362], [fx, 362 - fh], [fx + 11, 362]], fc);
  }
  g.fillStyle = '#3a2413'; rr(g, 272, 356, 56, 11, 5); g.fill();
  // mantel objects: candlesticks + tiny clock
  for (const cx of [256, 344]) {
    line(g, cx, 240, cx, 222, '#d9b45f', 5);
    g.fillStyle = '#f6ecd4'; g.fillRect(cx - 4, 204, 8, 20);
    glow(g, cx, 198, 20, 'rgba(255,200,100,0.55)');
    ell(g, cx, 198, 4, 7, '#ffcf5c');
  }
  // brass medallion on the mantel shelf — turns blue in the changed panel
  circ(g, 300, 228, 17, A.has('medallion') ? '#2471a3' : '#c9a45c');
  circ(g, 300, 228, 12, A.has('medallion') ? '#5ec8d8' : '#e8c87a');
  txt(g, '★', 300, 229, 17, A.has('medallion') ? '#ffffff' : '#7b2d3b');
  line(g, 300, 245, 300, 252, '#5a3d22', 5);
  // globe left, telescope right
  line(g, 196, 372, 196, 322, '#4a3220', 7); ell(g, 196, 376, 30, 8, '#4a3220');
  g.save(); g.translate(196, 282); g.rotate(-0.32);
  circ(g, 0, 0, 40, A.has('globe') ? '#b03a2e' : '#2e6da4');
  g.fillStyle = A.has('globe') ? '#f2d492' : '#58a05c';
  ell(g, -14, -12, 17, 11, g.fillStyle, 0.4); ell(g, 16, 6, 13, 16, g.fillStyle, -0.3); ell(g, -4, 24, 15, 8, g.fillStyle, 0.2);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.6;
  for (const ry of [-22, 0, 22]) { g.beginPath(); g.ellipse(0, ry, Math.sqrt(1600 - ry * ry), 7, 0, 0, TAU); g.stroke(); }
  g.restore();
  g.beginPath(); g.arc(196, 282, 46, 0.4, Math.PI * 1.25); g.strokeStyle = '#c9a45c'; g.lineWidth = 4; g.stroke();
  // telescope aimed at the round window
  const tAng = A.has('telescope') ? 0.12 : -0.62;
  g.save(); g.translate(408, 330); g.rotate(tAng);
  rr(g, -8, -14, 104, 26, 12); g.fillStyle = '#8a6a3d'; g.fill();
  rr(g, 62, -17, 34, 32, 10); g.fillStyle = '#c9a45c'; g.fill();
  circ(g, 96, -1, 12, '#9ec5ff'); circ(g, -10, -1, 8, '#5a3d22');
  g.restore();
  line(g, 408, 336, 380, 392, '#4a3220', 6); line(g, 408, 336, 436, 392, '#4a3220', 6); line(g, 408, 336, 408, 394, '#4a3220', 6);
  circ(g, 408, 334, 9, '#c9a45c');
  // armchairs + chess table
  const armchair = (x, color, cushion) => {
    rr(g, x - 42, 292, 84, 78, 16); g.fillStyle = color; g.fill();
    rr(g, x - 32, 302, 64, 52, 12); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill();
    rr(g, x - 48, 330, 22, 44, 10); g.fillStyle = color; g.fill();
    rr(g, x + 26, 330, 22, 44, 10); g.fillStyle = color; g.fill();
    rr(g, x - 30, 344, 60, 24, 9); g.fillStyle = cushion; g.fill();
    g.fillStyle = '#3a2413'; g.fillRect(x - 36, 372, 9, 20); g.fillRect(x + 27, 372, 9, 20);
  };
  armchair(96, '#274b73', A.has('cushion') ? '#e67e22' : '#e8c87a');
  armchair(504, '#274b73', '#e8c87a');
  cat(g, 504, 330, 0.85, A.has('cat') ? '#3c3c46' : '#f0e6d2', { tailTip: '#c0392b' });
  // chess board on a side table, left of fireplace
  g.fillStyle = '#4a3220'; g.fillRect(140, 356, 66, 8); g.fillRect(166, 364, 12, 34);
  g.save(); g.translate(173, 344); g.transform(1, 0, -0.18, 0.52, 0, 0);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    g.fillStyle = (i + j) % 2 ? '#5a3d22' : '#e8dcc0';
    g.fillRect(-32 + i * 8, -32 + j * 8, 8, 8);
  }
  g.restore();
  const pawn = (x, y, c) => { circ(g, x, y - 16, 7, c); poly(g, [[x - 8, y], [x + 8, y], [x + 4, y - 12], [x - 4, y - 12]], c); ell(g, x, y + 1, 9, 3, c); };
  pawn(152, 348, '#f6ecd4'); pawn(168, 342, '#2c2118'); pawn(184, 348, '#f6ecd4');
  if (!A.has('chess')) pawn(196, 340, '#2c2118');
  cupSaucer(g, 128, 358, 0.8, '#b03a2e');
  plantPot(g, 556, 396, 0.9, '#2e7d46', A.has('plant') ? '#9ec5ff' : '#ef7fa8');
  rug(g, 300, 436, 430, '#4a1f2e', '#6e3049', '#e8c87a');
}

// ================= Scene 4 — The Kitchen Car =================
function paintKitchen(g, A) {
  shell(g, '#e8dcc0', '#cdbb96', '#b03a2e', '#8a8a92', '#5c5c64');
  // chequered floor
  for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) {
    g.fillStyle = (i + j) % 2 ? 'rgba(40,40,48,0.55)' : 'rgba(255,252,240,0.5)';
    poly(g, [[i * 60 - j * 8, 378 + j * 31], [(i + 1) * 60 - j * 8, 378 + j * 31], [(i + 1) * 60 - (j + 1) * 8, 378 + (j + 1) * 31], [i * 60 - (j + 1) * 8, 378 + (j + 1) * 31]], g.fillStyle);
  }
  nightWindow(g, 244, 56, 112, 132, 55, { frame: '#7a4a2a' });
  curtain(g, 236, 48, 24, 150, '#b03a2e'); curtain(g, 340, 48, 24, 150, '#b03a2e');
  poster(g, 420, 60, 120, 54, '#20312c', (x, y, w) => {
    txt(g, A.has('sign') ? 'DINER' : 'KITCHEN', x + w / 2, y + 20, 21, '#f2d492');
    txt(g, '★ EST. 1927 ★', x + w / 2, y + 41, 12, '#e8dcc0');
  });
  wallClock(g, 96, 92, 26, 3.35, 5.5);
  // shelf of jars (left)
  for (const sy of [168, 228]) {
    g.fillStyle = '#7a4a2a'; g.fillRect(30, sy, 168, 8);
    const jarCols = ['#c0392b', '#e67e22', '#f1c40f', '#27ae60', '#8e44ad', '#d35400'];
    for (let i = 0; i < 6; i++) {
      const jx = 46 + i * 27;
      let c = jarCols[(i + (sy > 200 ? 3 : 0)) % jarCols.length];
      if (A.has('jar') && sy === 168 && i === 2) c = '#2471a3';
      rr(g, jx - 11, sy - 34, 22, 34, 5); g.fillStyle = c; g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(jx - 8, sy - 30, 5, 26);
      g.fillStyle = '#5a3d22'; g.fillRect(jx - 12, sy - 40, 24, 7);
      rr(g, jx - 7, sy - 22, 14, 12, 2); g.fillStyle = '#f6ecd4'; g.fill();
    }
  }
  // hanging pans (right)
  line(g, 404, 140, 572, 140, '#5a3d22', 6);
  const pan = (x, r, body) => {
    line(g, x, 140, x, 158, '#3c3c46', 5);
    circ(g, x, 158 + r, r, body); circ(g, x, 158 + r, r - 7, 'rgba(255,255,255,0.22)');
    circ(g, x - r * 0.3, 158 + r * 0.7, r * 0.22, 'rgba(255,255,255,0.35)');
  };
  pan(428, 26, '#8a8a92');
  if (!A.has('pan')) pan(488, 31, '#b87333');
  pan(546, 24, '#5c5c64');
  // stove with pots
  rr(g, 36, 286, 190, 104, 10); g.fillStyle = '#3c3c46'; g.fill();
  g.fillStyle = '#2c2c34'; g.fillRect(36, 286, 190, 16);
  for (const bx of [76, 132, 188]) { circ(g, bx, 294, 17, '#1c1c22'); circ(g, bx, 294, 10, '#e67e22'); circ(g, bx, 294, 5, '#ffd94d'); }
  rr(g, 52, 318, 72, 58, 8); g.fillStyle = '#1c1c22'; g.fill();
  glow(g, 88, 347, 34, 'rgba(255,140,50,0.55)');
  rr(g, 140, 318, 72, 58, 8); g.fillStyle = '#23232b'; g.fill();
  for (let i = 0; i < 4; i++) circ(g, 58 + i * 22, 310, 6, '#c9a45c');
  // big pot with/without lid + steam
  rr(g, 104, 248, 58, 40, 8); g.fillStyle = '#9aa0a8'; g.fill();
  g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(112, 254, 9, 28);
  if (!A.has('lid')) { ell(g, 133, 248, 32, 9, '#c8ccd2'); circ(g, 133, 238, 7, '#3c3c46'); }
  else { ell(g, 133, 250, 27, 7, '#e67e22'); circ(g, 122, 248, 6, '#f39c2c'); circ(g, 142, 249, 5, '#27ae60'); }
  g.strokeStyle = 'rgba(90,90,100,0.75)'; g.lineWidth = 3.4;
  for (const dx of [-14, 2, 16]) {
    g.beginPath(); g.moveTo(133 + dx, 232);
    g.quadraticCurveTo(133 + dx - 9, 214, 133 + dx + 2, 198); g.stroke();
  }
  // kettle
  ell(g, 196, 272, 24, 19, '#b03a2e');
  poly(g, [[216, 262], [236, 244], [240, 252], [222, 274]], '#8e2f38');
  g.beginPath(); g.arc(196, 256, 17, Math.PI, TAU); g.strokeStyle = '#3c3c46'; g.lineWidth = 5; g.stroke();
  circ(g, 196, 252, 5, '#3c3c46');
  // chef
  const cx = 300;
  ell(g, cx, 402, 40, 10, 'rgba(0,0,0,0.25)');
  poly(g, [[cx - 30, 402], [cx - 24, 306], [cx + 24, 306], [cx + 30, 402]], '#f6f2e8');
  poly(g, [[cx - 24, 330], [cx + 24, 330], [cx + 28, 402], [cx - 28, 402]], '#31456e'); // apron
  line(g, cx, 306, cx, 330, '#c9c2ae', 3);
  circ(g, cx - 12, 318, 3.4, '#3c3c46'); circ(g, cx + 12, 318, 3.4, '#3c3c46');
  poly(g, [[cx - 13, 300], [cx + 13, 300], [cx, 320]], '#c0392b'); // neckerchief
  circ(g, cx, 282, 19, '#e8b48c');
  ell(g, cx, 296, 13, 7, '#5a4632'); // moustache
  circ(g, cx - 7, 278, 2.6, '#241812'); circ(g, cx + 7, 278, 2.6, '#241812');
  const hatH = A.has('chefhat') ? 16 : 34;
  rr(g, cx - 20, 262 - hatH, 40, hatH + 8, 7); g.fillStyle = '#ffffff'; g.fill();
  ell(g, cx, 262 - hatH, 25, 13, '#ffffff');
  ell(g, cx - 17, 268 - hatH, 13, 10, '#f0ead8'); ell(g, cx + 17, 268 - hatH, 13, 10, '#f0ead8');
  // arms: one holding a spoon, one a tray
  line(g, cx - 24, 322, cx - 56, 352, '#f6f2e8', 15);
  line(g, cx - 56, 352, cx - 74, 330, '#8a6a3d', 5);
  ell(g, cx - 78, 324, 8, 11, '#c8ccd2', -0.5);
  line(g, cx + 24, 322, cx + 58, 344, '#f6f2e8', 15);
  ell(g, cx + 72, 340, 34, 7, '#c8ccd2');
  rr(g, cx + 52, 318, 40, 20, 6); g.fillStyle = '#f7d9e3'; g.fill();
  if (!A.has('cherry')) { circ(g, cx + 72, 313, 9.5, '#c0392b'); circ(g, cx + 68, 309, 3, 'rgba(255,255,255,0.65)'); }
  line(g, cx + 72, 314, cx + 78, 304, '#2e7d46', 2.6);
  // prep table right: tomatoes, bread, utensil crock
  g.fillStyle = '#7a4a2a'; g.fillRect(392, 330, 184, 12);
  g.fillRect(402, 342, 12, 58); g.fillRect(554, 342, 12, 58);
  g.fillStyle = '#5e3a20'; g.fillRect(392, 366, 184, 8);
  // stack of plates on the under-shelf — turns blue in the changed panel
  for (let i = 0; i < 3; i++) {
    ell(g, 486, 362 - i * 7, 36 - i * 5, 9, A.has('plates') ? '#2471a3' : '#eef2f4');
    ell(g, 486, 359 - i * 7, 27 - i * 5, 6, A.has('plates') ? '#5ec8d8' : '#ffffff');
  }
  rr(g, 404, 312, 74, 18, 6); g.fillStyle = '#c9a45c'; g.fill(); // board
  const tomatoes = A.has('tomatoes') ? 2 : 4;
  for (let i = 0; i < tomatoes; i++) {
    const tx = 420 + i * 17;
    circ(g, tx, 308, 10, '#d63a2a'); poly(g, [[tx - 6, 300], [tx, 292], [tx + 6, 300]], '#27ae60');
    circ(g, tx - 3, 304, 3, 'rgba(255,255,255,0.5)');
  }
  ell(g, 522, 316, 34, 16, '#d99a4e'); // loaf
  for (let i = -1; i <= 1; i++) line(g, 522 + i * 16 - 6, 306, 522 + i * 16 + 4, 316, '#a9713d', 3.4);
  // hanging utensil left of the pans: a spoon that becomes a fork
  line(g, 380, 140, 404, 140, '#5a3d22', 6);
  line(g, 390, 140, 390, 176, '#8a6a3d', 5);
  if (A.has('utensil')) {
    for (let i = -1; i <= 1; i++) line(g, 390 + i * 9, 176, 390 + i * 9, 208, '#9aa0a8', 4.4);
    line(g, 381, 176, 399, 176, '#9aa0a8', 4.4);
  } else {
    ell(g, 390, 194, 13, 19, '#c9a45c');
    ell(g, 390, 194, 8, 13, '#e8c87a');
  }
  // fridge with magnets
  rr(g, 500, 196, 76, 118, 10); g.fillStyle = '#dfe6ea'; g.fill();
  line(g, 500, 238, 576, 238, '#9aa0a8', 3);
  line(g, 566, 206, 566, 230, '#7a828a', 5); line(g, 566, 248, 566, 282, '#7a828a', 5);
  rr(g, 512, 208, 30, 22, 3); g.fillStyle = '#fff8e0'; g.fill();
  for (let i = 0; i < 3; i++) line(g, 516, 214 + i * 6, 538, 214 + i * 6, '#b0a888', 2);
  circ(g, 527, 208, 5, '#c0392b');
  if (A.has('magnet')) txt(g, '★', 552, 262, 26, '#f1c40f');
  else { circ(g, 552, 262, 11, '#27ae60'); txt(g, '✓', 552, 263, 14, '#ffffff'); }
  circ(g, 522, 286, 8, '#2471a3'); circ(g, 552, 296, 8, '#e67e22');
  cat(g, 120, 424, 0.85, '#3c3c46', { tailTip: '#f0e6d2' });
}

// ================= Scene 5 — The Greenhouse Car =================
function paintGreenhouse(g, A) {
  gradV(g, 0, 0, PW, PH, [[0, '#123a4a'], [0.6, '#1d5c50'], [1, '#17453c']]);
  // glass dome arcs + night sky
  const r = rng(1234);
  for (let i = 0; i < 70; i++) circ(g, r() * PW, r() * 240, 0.8 + r() * 1.7, `rgba(255,246,200,${0.4 + r() * 0.6})`);
  glow(g, 492, 74, 70, 'rgba(255,240,190,0.5)');
  circ(g, 492, 74, 27, '#f7e8b0'); circ(g, 482, 66, 5, '#e3cf8d'); circ(g, 502, 84, 4, '#e3cf8d');
  g.strokeStyle = 'rgba(190,230,220,0.55)'; g.lineWidth = 5;
  for (const rad of [150, 240, 330]) { g.beginPath(); g.arc(300, 470, rad + 120, Math.PI, TAU); g.stroke(); }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    line(g, 300 + Math.cos(a) * 60, 470 + Math.sin(a) * 60, 300 + Math.cos(a) * 470, 470 + Math.sin(a) * 470, 'rgba(190,230,220,0.4)', 4);
  }
  // distant hills through the glass
  poly(g, [[0, 330], [0, 282], [140, 248], [300, 288], [460, 252], [600, 290], [600, 330]], 'rgba(10,30,34,0.75)');
  // floor: stone path + soil beds
  gradV(g, 0, 360, PW, 110, [[0, '#2c5c46'], [1, '#1c3d2e']]);
  poly(g, [[252, 470], [282, 362], [322, 362], [356, 470]], '#9a8f7a');
  for (let i = 0; i < 4; i++) ell(g, 302 + (i % 2) * 10 - 5, 386 + i * 24, 26 - i * 2, 9, '#b3a78e');
  // hanging baskets
  const basket = (x, y, flower) => {
    line(g, x, y - 74, x - 26, y, 'rgba(40,32,22,0.9)', 2.6);
    line(g, x, y - 74, x + 26, y, 'rgba(40,32,22,0.9)', 2.6);
    line(g, x, y - 74, x, y - 6, 'rgba(40,32,22,0.9)', 2.6);
    poly(g, [[x - 34, y], [x + 34, y], [x + 20, y + 26], [x - 20, y + 26]], '#8a5a2b');
    const rr2 = rng(Math.round(x));
    for (let i = 0; i < 12; i++) {
      const a = Math.PI + rr2() * Math.PI, len = 22 + rr2() * 22;
      ell(g, x + Math.cos(a) * len * 0.9, y + Math.sin(a) * len * 0.55, 10, 5, i % 3 ? '#2e8b57' : '#3fae6a', a);
    }
    for (let i = 0; i < 6; i++) circ(g, x + (rr2() - 0.5) * 58, y - 6 - rr2() * 16, 6, flower);
  };
  basket(96, 128, '#ef7fa8');
  basket(300, 104, A.has('basket') ? '#9ec5ff' : '#ffd94d');
  basket(504, 128, '#b388ff');
  // big monstera left / palm right
  const bigLeafPlant = (x, y, s, flip, flower) => {
    poly(g, [[x - 26 * s, y], [x + 26 * s, y], [x + 18 * s, y + 40 * s], [x - 18 * s, y + 40 * s]], '#a5522f');
    g.fillStyle = '#c46a3d'; g.fillRect(x - 29 * s, y - 8 * s, 58 * s, 10 * s);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + flip * (i - 3) * 0.34, len = (86 - Math.abs(i - 3) * 10) * s;
      const ex = x + Math.cos(a) * len, ey = y - 6 * s + Math.sin(a) * len;
      line(g, x, y - 6 * s, ex, ey, '#1e6b45', 4.4 * s);
      ell(g, ex, ey, 26 * s, 12 * s, i % 2 ? '#27ae60' : '#1e8b52', a);
      line(g, ex - Math.cos(a) * 20 * s, ey - Math.sin(a) * 20 * s, ex + Math.cos(a) * 20 * s, ey + Math.sin(a) * 20 * s, 'rgba(255,255,255,0.3)', 2);
    }
    if (flower) { circ(g, x + flip * 30 * s, y - 66 * s, 11 * s, flower); circ(g, x + flip * 30 * s, y - 66 * s, 5 * s, '#ffd94d'); }
  };
  bigLeafPlant(84, 352, 1.05, 1, '#ef7fa8');
  bigLeafPlant(516, 352, 1.05, -1, A.has('palmflower') ? null : '#ffb3d9');
  // rows of pots on benches
  const bench = (x, y, pots) => {
    g.fillStyle = '#5e3a20'; g.fillRect(x, y, 196, 10);
    g.fillRect(x + 10, y + 10, 10, 44); g.fillRect(x + 176, y + 10, 10, 44);
    pots.forEach((p, i) => plantPot(g, x + 34 + i * 46, y - 24, 0.72, p.leaf, p.flower));
  };
  bench(28, 316, [
    { leaf: '#2e8b57', flower: '#ef7fa8' }, { leaf: '#3fae6a', flower: '#ffd94d' },
    { leaf: '#27ae60', flower: A.has('benchflower') ? '#ff3b30' : '#b388ff' }, { leaf: '#2e8b57', flower: '#ff9a5c' },
  ]);
  bench(376, 316, [
    { leaf: '#3fae6a', flower: '#ff9a5c' }, { leaf: '#27ae60', flower: '#ef7fa8' },
    { leaf: '#2e8b57', flower: '#9ec5ff' }, { leaf: '#3fae6a', flower: '#ffd94d' },
  ]);
  // fountain centre-back
  ell(g, 300, 348, 62, 16, '#7a8a92'); ell(g, 300, 344, 54, 13, '#5ec8d8');
  line(g, 300, 344, 300, 306, '#7a8a92', 10);
  ell(g, 300, 304, 30, 9, '#7a8a92'); ell(g, 300, 301, 24, 7, '#5ec8d8');
  g.strokeStyle = 'rgba(160,230,245,0.85)'; g.lineWidth = 3;
  for (const dx of [-24, -10, 10, 24]) {
    g.beginPath(); g.moveTo(300, 292);
    g.quadraticCurveTo(300 + dx, 276, 300 + dx * 1.7, 340); g.stroke();
  }
  circ(g, 300, 288, 7, '#d9f4fb');
  // bench with cushion + book
  g.fillStyle = '#6e4a2a'; g.fillRect(228, 398, 144, 10);
  for (let i = 0; i < 3; i++) g.fillRect(228, 368 + i * 11, 144, 7);
  g.fillRect(238, 408, 10, 34); g.fillRect(352, 408, 10, 34);
  rr(g, 244, 384, 52, 16, 7); g.fillStyle = A.has('cushion') ? '#e67e22' : '#7b2d4e'; g.fill();
  rr(g, 312, 386, 36, 12, 3); g.fillStyle = '#2471a3'; g.fill();
  g.fillStyle = '#f6ecd4'; g.fillRect(316, 389, 28, 6);
  // watering can
  const wx = 150, wy = 428;
  if (!A.has('can')) {
    ell(g, wx, wy, 30, 22, '#c0392b');
    poly(g, [[wx + 24, wy - 8], [wx + 58, wy - 30], [wx + 64, wy - 20], [wx + 30, wy + 6]], '#a93226');
    ell(g, wx + 62, wy - 26, 10, 7, '#7a7a82', -0.6);
    g.beginPath(); g.arc(wx - 6, wy - 18, 22, Math.PI, TAU); g.strokeStyle = '#922b21'; g.lineWidth = 6; g.stroke();
    circ(g, wx, wy - 22, 8, '#922b21');
  } else {
    ell(g, wx, wy, 30, 22, '#2471a3');
    poly(g, [[wx + 24, wy - 8], [wx + 58, wy - 30], [wx + 64, wy - 20], [wx + 30, wy + 6]], '#1a5a8a');
    ell(g, wx + 62, wy - 26, 10, 7, '#7a7a82', -0.6);
    g.beginPath(); g.arc(wx - 6, wy - 18, 22, Math.PI, TAU); g.strokeStyle = '#1a5a8a'; g.lineWidth = 6; g.stroke();
  }
  // butterfly + bird + snail + mushrooms + lantern
  const bx = 196, by = 196, wing = A.has('butterfly') ? '#ff9a5c' : '#b388ff';
  ell(g, bx - 15, by - 8, 16, 10, wing, -0.6); ell(g, bx + 15, by - 8, 16, 10, wing, 0.6);
  ell(g, bx - 12, by + 9, 12, 8, wing, 0.5); ell(g, bx + 12, by + 9, 12, 8, wing, -0.5);
  ell(g, bx, by, 4.6, 15, '#2c2118');
  line(g, bx, by - 13, bx - 10, by - 26, '#2c2118', 2.2); line(g, bx, by - 13, bx + 10, by - 26, '#2c2118', 2.2);
  circ(g, bx - 11, by - 27, 3, '#ffd94d'); circ(g, bx + 11, by - 27, 3, '#ffd94d');
  { // the branch stays; only the bird flies off
    const px = 416, py = 212;
    line(g, px - 40, py + 18, px + 44, py + 8, '#5e3a20', 7);
    ell(g, px - 30, py + 8, 13, 6, '#2e8b57', -0.5); ell(g, px + 34, py + 2, 12, 6, '#3fae6a', 0.4);
    if (!A.has('bird')) {
    ell(g, px, py, 20, 14, '#e67e22', -0.25);
    circ(g, px + 17, py - 11, 10, '#f39c2c');
    poly(g, [[px + 26, py - 12], [px + 38, py - 8], [px + 26, py - 5]], '#c0392b');
    circ(g, px + 19, py - 13, 2.6, '#1c1c22');
    ell(g, px - 2, py - 2, 13, 8, '#ca6f1e', -0.4);
    poly(g, [[px - 18, py + 2], [px - 38, py + 14], [px - 14, py + 12]], '#a5522f');
    line(g, px + 2, py + 13, px + 2, py + 20, '#5a4632', 2.6); line(g, px + 10, py + 12, px + 10, py + 19, '#5a4632', 2.6);
    }
  }
  // snail on the path
  const sx = 452, sy = 442;
  ell(g, sx, sy, 24, 9, '#a8c686');
  circ(g, sx - 6, sy - 13, 16, A.has('snail') ? '#2471a3' : '#e67e22');
  g.beginPath(); g.arc(sx - 6, sy - 13, 9, 0, TAU); g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.arc(sx - 6, sy - 13, 4, 0, TAU); g.stroke();
  line(g, sx + 20, sy - 6, sx + 28, sy - 22, '#a8c686', 4); circ(g, sx + 29, sy - 24, 4, '#2c2118');
  // mushrooms
  for (const [mx, ms] of [[66, 1], [96, 0.7], [540, 0.9]]) {
    g.fillStyle = '#f0e6d2'; g.fillRect(mx - 5 * ms, 442 - 16 * ms, 10 * ms, 16 * ms);
    g.beginPath(); g.arc(mx, 442 - 16 * ms, 17 * ms, Math.PI, TAU);
    g.fillStyle = (mx === 66 && A.has('mushroom')) ? '#2471a3' : '#c0392b'; g.fill();
    circ(g, mx - 7 * ms, 442 - 24 * ms, 3.4 * ms, '#fff6da'); circ(g, mx + 6 * ms, 442 - 28 * ms, 2.8 * ms, '#fff6da');
  }
  // lantern on a post
  line(g, 556, 442, 556, 356, '#3c2a18', 7);
  glow(g, 556, 338, 46, 'rgba(255,196,96,0.5)');
  rr(g, 538, 316, 36, 44, 8); g.fillStyle = '#2c2118'; g.fill();
  rr(g, 544, 322, 24, 32, 6); g.fillStyle = A.has('lantern') ? '#8ae0c8' : '#ffcf5c'; g.fill();
  poly(g, [[534, 318], [578, 318], [556, 298]], '#2c2118');
}

// ================= Scene 6 — The Engine & Mail Car =================
function paintEngine(g, A) {
  shell(g, '#3a4149', '#262b32', '#e67e22', '#4a4a52', '#2e2e36');
  // front window with tracks rushing away
  rr(g, 196, 48, 208, 150, 18); g.fillStyle = '#1c1c22'; g.fill();
  g.save(); rr(g, 204, 56, 192, 134, 14); g.clip();
  gradV(g, 204, 56, 192, 134, [[0, '#0b1533'], [0.7, '#274b73'], [1, '#3d6a8a']]);
  const r = rng(777);
  for (let i = 0; i < 36; i++) circ(g, 210 + r() * 180, 60 + r() * 70, 0.8 + r() * 1.5, 'rgba(255,246,200,0.9)');
  circ(g, 258, 88, 14, '#f7e8b0'); glow(g, 258, 88, 36, 'rgba(255,240,190,0.45)');
  poly(g, [[204, 190], [204, 150], [268, 132], [332, 150], [396, 138], [396, 190]], '#101d38');
  // rails converging + sleepers
  line(g, 252, 190, 292, 148, '#c8ccd2', 4); line(g, 348, 190, 308, 148, '#c8ccd2', 4);
  for (let i = 0; i < 5; i++) {
    const t = i / 5, yy = 186 - t * 34, ww = 92 - t * 62;
    line(g, 300 - ww / 2, yy, 300 + ww / 2, yy, '#5e3a20', 5 - t * 2.4);
  }
  // signal light
  line(g, 368, 190, 368, 128, '#2c2c34', 6);
  rr(g, 356, 100, 24, 42, 6); g.fillStyle = '#1c1c22'; g.fill();
  circ(g, 368, 112, 7, A.has('signal') ? '#2ecc71' : '#ff3b30');
  circ(g, 368, 130, 7, A.has('signal') ? '#274b33' : '#5c2a24');
  g.restore();
  // boiler (left) with gauges, pipes, valve wheel
  rr(g, 24, 220, 196, 150, 26); g.fillStyle = '#565e68'; g.fill();
  gradV(g, 24, 220, 196, 60, [[0, 'rgba(255,255,255,0.28)'], [1, 'rgba(255,255,255,0)']]);
  for (const bx of [58, 110, 162]) { g.fillStyle = '#3c424a'; g.fillRect(bx, 220, 12, 150); }
  for (let i = 0; i < 8; i++) circ(g, 40 + i * 24, 234, 3.4, '#c8ccd2');
  circ(g, 76, 292, 34, '#2c2c34'); circ(g, 76, 292, 27, '#f6ecd4');
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * 0.75 + (i / 8) * Math.PI * 1.5;
    line(g, 76 + Math.cos(a) * 20, 292 + Math.sin(a) * 20, 76 + Math.cos(a) * 25, 292 + Math.sin(a) * 25, i > 6 ? '#c0392b' : '#4a3826', 2.6);
  }
  const needle = A.has('gauge') ? -0.5 : 2.4;
  line(g, 76, 292, 76 + Math.cos(needle) * 21, 292 + Math.sin(needle) * 21, '#c0392b', 4);
  circ(g, 76, 292, 5, '#2c2c34');
  txt(g, 'STEAM', 76, 334, 12, '#e8dcc0');
  circ(g, 152, 292, 26, '#2c2c34'); circ(g, 152, 292, 20, '#f6ecd4');
  line(g, 152, 292, 152 + 13, 292 - 11, '#2471a3', 3.4); circ(g, 152, 292, 4, '#2c2c34');
  txt(g, 'SPEED', 152, 326, 11, '#e8dcc0');
  // firebox door with flames
  rr(g, 96, 336, 72, 34, 9); g.fillStyle = '#1c1008'; g.fill();
  glow(g, 132, 353, 40, 'rgba(255,140,50,0.55)');
  for (const [fx, fh] of [[114, 22], [132, 28], [150, 20]]) poly(g, [[fx - 9, 368], [fx, 368 - fh], [fx + 9, 368]], '#f39c2c');
  // pipes + valve wheel
  g.strokeStyle = '#b87333'; g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(60, 220); g.lineTo(60, 168); g.lineTo(150, 168); g.stroke();
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(180, 220); g.lineTo(180, 184); g.stroke();
  const vx = 180, vy = 162, vc = A.has('valve') ? '#2471a3' : '#c0392b';
  circ(g, vx, vy, 24, null);
  g.strokeStyle = vc; g.lineWidth = 7; g.beginPath(); g.arc(vx, vy, 24, 0, TAU); g.stroke();
  for (let i = 0; i < 4; i++) line(g, vx, vy, vx + Math.cos(i / 4 * TAU + 0.4) * 24, vy + Math.sin(i / 4 * TAU + 0.4) * 24, vc, 6);
  circ(g, vx, vy, 7, '#2c2c34');
  // steam puffs from a joint
  if (!A.has('steam')) {
    for (const [px, py, pr] of [[238, 216, 12], [254, 196, 16], [272, 178, 20]]) {
      circ(g, px, py, pr, 'rgba(240,246,250,0.85)');
      circ(g, px + pr * 0.6, py + 4, pr * 0.7, 'rgba(240,246,250,0.7)');
    }
  }
  // levers
  const lever = (x, ang, knob) => {
    rr(g, x - 16, 368, 32, 26, 6); g.fillStyle = '#2c2c34'; g.fill();
    line(g, x, 374, x + Math.sin(ang) * 62, 374 - Math.cos(ang) * 62, '#9aa0a8', 7);
    circ(g, x + Math.sin(ang) * 62, 374 - Math.cos(ang) * 62, 11, knob);
  };
  lever(258, A.has('lever') ? 0.62 : -0.5, '#c0392b');
  lever(312, 0.3, '#e67e22');
  // conductor with lantern
  person(g, 392, 268, 1.12, '#274b73', '#c98a5e', { hat: '#1c2c44', scarf: '#e67e22' });
  circ(g, 392, 232, 9, A.has('badge') ? '#ff3b30' : '#ffd94d'); // cap badge
  g.strokeStyle = '#fff6da'; g.lineWidth = 2; g.beginPath(); g.arc(392, 232, 9, 0, TAU); g.stroke();
  txt(g, '★', 392, 233, 11, '#7a4a12');
  const lx = 452, ly = 330;
  glow(g, lx, ly, 52, 'rgba(255,196,96,0.5)');
  rr(g, lx - 17, ly - 24, 34, 48, 8); g.fillStyle = '#2c2118'; g.fill();
  rr(g, lx - 11, ly - 17, 22, 34, 6); g.fillStyle = '#ffcf5c'; g.fill();
  g.beginPath(); g.arc(lx, ly - 26, 13, Math.PI, TAU); g.strokeStyle = '#2c2118'; g.lineWidth = 5; g.stroke();
  // mail sacks + suitcase stack (right)
  const sack = (x, y, s, label) => {
    ell(g, x, y, 30 * s, 34 * s, '#b8a888');
    poly(g, [[x - 12 * s, y - 30 * s], [x + 12 * s, y - 30 * s], [x + 6 * s, y - 46 * s], [x - 6 * s, y - 46 * s]], '#a08c68');
    line(g, x - 13 * s, y - 28 * s, x + 13 * s, y - 28 * s, '#7a6248', 4 * s);
    txt(g, label, x, y + 2 * s, 15 * s, '#5e4a30');
  };
  sack(540, 392, 1.0, 'MAIL');
  sack(486, 404, 0.82, 'POST');
  suitcase(g, 452, 238, 104, 58, '#7a4a2a', A.has('strap') ? '#c0392b' : '#3c2413', '#e8c87a');
  suitcase(g, 470, 188, 80, 46, '#274b73', '#16294d', null);
  // timetable board (right wall) + hanging tools + floor grates
  poster(g, 448, 54, 124, 86, '#20312c', (x, y, w) => {
    txt(g, 'TIMETABLE', x + w / 2, y + 16, 14, '#f2d492');
    for (let i = 0; i < 4; i++) {
      txt(g, ['23:10', '00:40', '02:15', '04:05'][i], x + 30, y + 36 + i * 13, 12, '#e8dcc0');
      line(g, x + 56, y + 36 + i * 13, x + w - 14, y + 36 + i * 13, 'rgba(240,230,200,0.55)', 2.2);
    }
  });
  for (const [tx, kind] of [[352, 'wrench'], [376, 'keys']]) {
    circ(g, tx, 176, 4, '#c9a45c');
    if (kind === 'wrench') { line(g, tx, 180, tx + 4, 212, '#9aa0a8', 6); circ(g, tx + 5, 218, 8, '#9aa0a8'); circ(g, tx + 8, 214, 5, '#3a4149'); }
    else { line(g, tx, 180, tx, 196, '#c9a45c', 3); circ(g, tx - 6, 204, 7, null); g.strokeStyle = '#e8c87a'; g.lineWidth = 3.4; g.beginPath(); g.arc(tx - 6, 204, 7, 0, TAU); g.stroke(); line(g, tx + 2, 198, tx + 8, 214, '#e8c87a', 4); }
  }
  g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = 3;
  for (const gx of [250, 330, 410]) { rr(g, gx, 424, 64, 26, 5); g.stroke(); for (let i = 1; i < 5; i++) line(g, gx + i * 13, 426, gx + i * 13, 448, 'rgba(0,0,0,0.4)', 3); }
  // route map board (left wall)
  poster(g, 30, 56, 128, 92, '#e8dcc0', (x, y, w, h) => {
    txt(g, 'ROUTE', x + w / 2, y + 15, 14, '#4a3826');
    g.strokeStyle = '#b03a2e'; g.lineWidth = 3.4; g.setLineDash([7, 5]);
    g.beginPath(); g.moveTo(x + 16, y + h - 18);
    g.quadraticCurveTo(x + 48, y + 34, x + 76, y + 52);
    g.quadraticCurveTo(x + 96, y + 64, x + w - 16, y + 30); g.stroke();
    g.setLineDash([]);
    for (const [dx, dy] of [[16, h - 18], [76, 52], [w - 16, 30]]) { circ(g, x + dx, y + dy, 6, '#2471a3'); circ(g, x + dx, y + dy, 2.6, '#ffffff'); }
    if (!A.has('mapdot')) { circ(g, x + 48, y + 42, 10, '#e67e22'); txt(g, '★', x + 48, y + 43, 15, '#ffffff'); }
  });
  // coal pile + shovel
  for (let i = 0; i < 9; i++) {
    const px = 76 + (i % 5) * 20, py = 438 - Math.floor(i / 5) * 16 - (i % 2) * 5;
    poly(g, [[px - 13, py + 12], [px - 4, py - 8], [px + 10, py - 4], [px + 13, py + 12]], i % 2 ? '#23232b' : '#34343e');
    circ(g, px - 2, py, 2.6, 'rgba(255,255,255,0.35)');
  }
  if (!A.has('shovel')) {
    line(g, 168, 444, 202, 390, '#8a6a3d', 7);
    poly(g, [[152, 452], [172, 428], [186, 444], [166, 462]], '#9aa0a8');
    g.strokeStyle = '#8a6a3d'; g.lineWidth = 5; g.beginPath(); g.arc(204, 388, 8, 0, TAU); g.stroke();
  }
  // number plate
  circ(g, 300, 228, 25, '#b03a2e');
  g.strokeStyle = '#e8c87a'; g.lineWidth = 3.4; g.beginPath(); g.arc(300, 228, 25, 0, TAU); g.stroke();
  txt(g, A.has('number') ? '9' : '7', 300, 229, 32, '#fff6da');
}

// ================= scene registry: 6 carriages x 10 differences = 60 =================
export const SCENES = [
  {
    id: 'dining', name: 'The Dining Car', sub: 'Soup, stars & a stowaway cat', paint: paintDining, par: 150,
    accent: '#2ec4b6',
    diffs: [
      { id: 'moon', x: 328, y: 100, r: 30, label: 'the moon has left the middle window' },
      { id: 'lamp', x: 116, y: 60, r: 34, label: 'the left lamp shade turned green' },
      { id: 'clock', x: 392, y: 92, r: 32, label: 'the clock tells a different time' },
      { id: 'menustar', x: 213, y: 152, r: 26, label: 'the gold star vanished from the menu' },
      { id: 'flowers', x: 168, y: 256, r: 38, label: 'the table flowers changed colour' },
      { id: 'bottle', x: 466, y: 282, r: 30, label: 'a bottle is missing from the right table' },
      { id: 'cake', x: 110, y: 278, r: 34, label: 'the cake stand is empty' },
      { id: 'hat', x: 513, y: 222, r: 34, label: 'the diner lost her hat' },
      { id: 'curtain', x: 543, y: 120, r: 40, label: 'the right curtain shrank and turned blue' },
      { id: 'cat', x: 452, y: 404, r: 44, label: 'the stowaway cat has slipped away' },
    ],
  },
  {
    id: 'sleeper', name: 'The Sleeper', sub: 'Bunks, teddies & a ticking alarm', paint: paintSleeper, par: 160,
    accent: '#b388ff',
    diffs: [
      { id: 'shooting', x: 284, y: 94, r: 38, label: 'the shooting star fizzled out' },
      { id: 'garland', x: 300, y: 72, r: 30, label: 'one garland bulb glows red' },
      { id: 'poster', x: 95, y: 102, r: 40, label: 'the moon poster became a sun' },
      { id: 'blanket', x: 130, y: 234, r: 52, label: 'the blanket stripe turned green' },
      { id: 'pillow', x: 63, y: 189, r: 38, label: 'the square pillow became a pink bolster' },
      { id: 'teddy', x: 168, y: 300, r: 40, label: 'the teddy bear is missing' },
      { id: 'books', x: 296, y: 298, r: 34, label: 'the top book changed colour' },
      { id: 'alarm', x: 452, y: 280, r: 38, label: 'the alarm clock lost its bells' },
      { id: 'slipper', x: 172, y: 428, r: 34, label: 'one slipper has wandered off' },
      { id: 'sticker', x: 450, y: 414, r: 36, label: 'the suitcase star sticker peeled away' },
    ],
  },
  {
    id: 'library', name: 'The Library Car', sub: 'Firelight, chess & a telescope', paint: paintLibrary, par: 170,
    accent: '#ff9a5c',
    diffs: [
      { id: 'portrait', x: 194, y: 78, r: 36, label: 'the portrait sitter lost his hat' },
      { id: 'bookgap', x: 108, y: 170, r: 36, label: 'a book is missing from the shelf' },
      { id: 'globe', x: 196, y: 282, r: 48, label: 'the globe turned red' },
      { id: 'fire', x: 300, y: 332, r: 44, label: 'the fire has burned low' },
      { id: 'telescope', x: 452, y: 306, r: 52, label: 'the telescope swung level' },
      { id: 'cushion', x: 96, y: 356, r: 40, label: 'the armchair cushion turned orange' },
      { id: 'chess', x: 196, y: 338, r: 30, label: 'a chess pawn has been captured' },
      { id: 'cat', x: 504, y: 330, r: 46, label: 'the library cat turned black' },
      { id: 'plant', x: 556, y: 362, r: 42, label: 'the plant flowers turned blue' },
      { id: 'medallion', x: 300, y: 228, r: 34, label: 'the mantel medallion turned blue' },
    ],
  },
  {
    id: 'kitchen', name: 'The Kitchen Car', sub: 'Steam, pans & one proud chef', paint: paintKitchen, par: 160,
    accent: '#ffcf5c',
    diffs: [
      { id: 'sign', x: 480, y: 80, r: 52, label: 'the sign now says DINER' },
      { id: 'jar', x: 100, y: 150, r: 32, label: 'one preserve jar turned blue' },
      { id: 'pan', x: 488, y: 189, r: 44, label: 'the copper pan is missing' },
      { id: 'lid', x: 133, y: 244, r: 40, label: 'the pot lid came off' },
      { id: 'chefhat', x: 300, y: 240, r: 40, label: "the chef's hat shrank" },
      { id: 'cherry', x: 372, y: 314, r: 30, label: 'the cake lost its cherry' },
      { id: 'tomatoes', x: 456, y: 306, r: 40, label: 'two tomatoes rolled away' },
      { id: 'utensil', x: 390, y: 190, r: 38, label: 'a spoon became a fork' },
      { id: 'magnet', x: 552, y: 262, r: 32, label: 'the fridge magnet became a star' },
      { id: 'plates', x: 486, y: 354, r: 38, label: 'the shelf plates turned blue' },
    ],
  },
  {
    id: 'greenhouse', name: 'The Greenhouse Car', sub: 'Glass, ferns & a very calm snail', paint: paintGreenhouse, par: 170,
    accent: '#3fae6a',
    diffs: [
      { id: 'basket', x: 300, y: 92, r: 44, label: 'the middle basket flowers turned blue' },
      { id: 'butterfly', x: 196, y: 196, r: 40, label: 'the butterfly changed colour' },
      { id: 'bird', x: 416, y: 206, r: 44, label: 'the little bird flew off' },
      { id: 'benchflower', x: 154, y: 266, r: 36, label: 'one bench flower turned red' },
      { id: 'palmflower', x: 486, y: 284, r: 38, label: 'the palm flower is missing' },
      { id: 'cushion', x: 270, y: 392, r: 40, label: 'the bench cushion turned orange' },
      { id: 'can', x: 158, y: 418, r: 50, label: 'the watering can turned blue' },
      { id: 'snail', x: 446, y: 434, r: 40, label: "the snail's shell turned blue" },
      { id: 'mushroom', x: 66, y: 424, r: 34, label: 'one mushroom turned blue' },
      { id: 'lantern', x: 556, y: 338, r: 40, label: 'the lantern glows green' },
    ],
  },
  {
    id: 'engine', name: 'The Engine & Mail Car', sub: 'Steam gauges & the last stop', paint: paintEngine, par: 180,
    accent: '#ff8a5c',
    diffs: [
      { id: 'mapdot', x: 78, y: 98, r: 34, label: 'the star stop vanished from the route map' },
      { id: 'steam', x: 254, y: 196, r: 46, label: 'the steam puffs stopped' },
      { id: 'valve', x: 180, y: 162, r: 38, label: 'the valve wheel turned blue' },
      { id: 'signal', x: 368, y: 121, r: 34, label: 'the signal turned green' },
      { id: 'gauge', x: 76, y: 292, r: 42, label: 'the steam gauge needle dropped' },
      { id: 'number', x: 300, y: 228, r: 32, label: 'the engine number changed to 9' },
      { id: 'lever', x: 258, y: 336, r: 52, label: 'the red lever was thrown' },
      { id: 'badge', x: 392, y: 232, r: 30, label: "the conductor's cap badge turned red" },
      { id: 'strap', x: 504, y: 267, r: 52, label: 'the suitcase straps turned red' },
      { id: 'shovel', x: 184, y: 418, r: 46, label: 'the coal shovel is missing' },
    ],
  },
];

export function paintScene(g, scene, altered) {
  scene.paint(g, altered);
}
