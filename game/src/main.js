// Double Take — Spot the Difference
// A colourful two-panel spot-the-difference game. Every scene is drawn
// procedurally on canvas; the right panel is the same scene with a handful
// of deliberate changes. Click either panel where the two pictures differ.

                                                               
              
               
                   
                        
                 
                
                                                        
  

// Panel geometry (design space 1200x760, scaled to fit the window).
const W = 1200, H = 760;
const PANEL = { w: 560, h: 560, y: 150, x0: 24, x1: 616 };
const CLICK_R = 46; // generous hit radius in design units

const canvas = document.createElement('canvas');
canvas.width = W; canvas.height = H;
canvas.style.cssText = 'display:block;margin:0 auto;max-width:100vw;max-height:100vh;touch-action:manipulation;cursor:pointer;border-radius:14px;box-shadow:0 18px 50px rgba(0,0,0,.45)';
document.body.style.cssText = 'margin:0;background:radial-gradient(1200px 700px at 50% 0%,#2b3a67,#141b33 70%);font-family:ui-rounded,system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;align-items:center;min-height:100vh';
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d') ;

// ---------- tiny drawing helpers ----------
function rr(c                          , x        , y        , w        , h        , r        ) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function circ(c                          , x        , y        , r        , fill        ) {
  c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
function ell(c                          , x        , y        , rx        , ry        , fill        ) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function tri(c                          , x        , y        , w        , h        , fill        ) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.closePath(); c.fill();
}
function rect(c                          , x        , y        , w        , h        , fill        ) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
}
function sun(c                          , x        , y        , r        ) {
  circ(c, x, y, r + 14, 'rgba(255,214,64,.35)'); circ(c, x, y, r, '#ffd93b');
  circ(c, x - r * .35, y - r * .1, r * .1, '#8a5a00'); circ(c, x + r * .35, y - r * .1, r * .1, '#8a5a00');
  c.strokeStyle = '#8a5a00'; c.lineWidth = 4; c.beginPath(); c.arc(x, y + r * .15, r * .45, .15 * Math.PI, .85 * Math.PI); c.stroke();
}
function cloud(c                          , x        , y        , s        , fill = '#ffffff') {
  ell(c, x, y, 46 * s, 24 * s, fill); ell(c, x - 34 * s, y + 8 * s, 32 * s, 18 * s, fill); ell(c, x + 36 * s, y + 8 * s, 34 * s, 19 * s, fill);
}
function tree(c                          , x        , y        , s        , leaf = '#2e9e4f') {
  rect(c, x - 7 * s, y - 52 * s, 14 * s, 52 * s, '#7a4a21');
  circ(c, x, y - 92 * s, 42 * s, leaf); circ(c, x - 34 * s, y - 64 * s, 30 * s, leaf); circ(c, x + 34 * s, y - 64 * s, 30 * s, leaf);
}
function flower(c                          , x        , y        , petal        ) {
  c.strokeStyle = '#2e9e4f'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 26); c.stroke();
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; circ(c, x + Math.cos(a) * 11, y - 34 + Math.sin(a) * 11, 9, petal); }
  circ(c, x, y - 34, 7, '#ffd93b');
}
function house(c                          , x        , y        , w        , h        , wall        , roof        , door = '#8a5a2b') {
  rect(c, x - w / 2, y - h, w, h, wall);
  tri(c, x, y - h + 4, w + 36, h * .62, roof);
  rect(c, x - 16, y - 62, 32, 62, door); circ(c, x + 9, y - 32, 4, '#ffd93b');
  rect(c, x - w / 2 + 16, y - h + 26, 34, 34, '#bfe9ff'); rect(c, x + w / 2 - 50, y - h + 26, 34, 34, '#bfe9ff');
  c.strokeStyle = '#ffffff'; c.lineWidth = 4;
  c.strokeRect(x - w / 2 + 16, y - h + 26, 34, 34); c.strokeRect(x + w / 2 - 50, y - h + 26, 34, 34);
}
function bird(c                          , x        , y        , s        , col = '#33415c') {
  c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 13 * s, y, 13 * s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.beginPath(); c.arc(x + 13 * s, y, 13 * s, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
}
function star(c                          , x        , y        , r        , fill = '#ffe66d') {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * .45 : r; const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad; i ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.closePath(); c.fill();
}
function lantern(c                          , x        , y        , col        ) {
  c.strokeStyle = '#3a2b1c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 44); c.lineTo(x, y - 24); c.stroke();
  ell(c, x, y, 24, 30, col); ell(c, x, y, 13, 30, 'rgba(255,255,255,.28)');
  rect(c, x - 10, y - 34, 20, 8, '#d4a017'); rect(c, x - 10, y + 26, 20, 8, '#d4a017');
}
function boat(c                          , x        , y        , s        , sail = '#ffffff', hull = '#e4572e') {
  tri(c, x + 6 * s, y - 8 * s, 64 * s, 96 * s, sail);
  tri(c, x - 26 * s, y - 8 * s, 40 * s, 70 * s, '#ffd93b');
  c.fillStyle = hull; c.beginPath();
  c.moveTo(x - 62 * s, y); c.lineTo(x + 62 * s, y); c.lineTo(x + 42 * s, y + 30 * s); c.lineTo(x - 42 * s, y + 30 * s); c.closePath(); c.fill();
}
function pine(c                          , x        , y        , s        , snow = false) {
  rect(c, x - 6 * s, y - 30 * s, 12 * s, 30 * s, '#6b4226');
  tri(c, x, y - 26 * s, 84 * s, 78 * s, '#1f7a4d'); tri(c, x, y - 74 * s, 64 * s, 66 * s, '#27a35f'); tri(c, x, y - 116 * s, 44 * s, 54 * s, '#35c26e');
  if (snow) { tri(c, x, y - 140 * s, 26 * s, 26 * s, '#ffffff'); ell(c, x - 22 * s, y - 62 * s, 16 * s, 6 * s, '#ffffff'); ell(c, x + 24 * s, y - 96 * s, 13 * s, 5 * s, '#ffffff'); }
}
function cat(c                          , x        , y        , s        , col = '#f4a259') {
  ell(c, x, y, 34 * s, 22 * s, col); circ(c, x + 32 * s, y - 18 * s, 19 * s, col);
  tri(c, x + 20 * s, y - 30 * s, 16 * s, 16 * s, col); tri(c, x + 44 * s, y - 30 * s, 16 * s, 16 * s, col);
  circ(c, x + 38 * s, y - 20 * s, 3 * s, '#222'); circ(c, x + 48 * s, y - 14 * s, 3.4 * s, '#e4572e');
  c.strokeStyle = col; c.lineWidth = 9 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 32 * s, y - 4 * s); c.quadraticCurveTo(x - 58 * s, y - 30 * s, x - 44 * s, y - 52 * s); c.stroke();
}

// ---------- levels ----------
// Panel-local coordinates: 0..560 x 0..560. Variant 1 = right picture.
const LEVELS          = [
  {
    name: 'Sunny Garden', subtitle: 'Level 1 · warm-up',
    sky: ['#7ec8ff', '#dff6ff'], ground: '#58c472',
    diffs: [
      { x: 472, y: 84, r: 44, label: 'the sun is missing its smile' },
      { x: 128, y: 318, r: 46, label: 'apples appeared on the tree' },
      { x: 392, y: 452, r: 44, label: 'the cat changed colour' },
      { x: 96, y: 500, r: 40, label: 'a flower changed colour' },
      { x: 300, y: 120, r: 42, label: 'a bird flew away' },
      { x: 508, y: 500, r: 42, label: 'the watering can moved' },
      { x: 262, y: 392, r: 42, label: 'the door changed colour' },
    ],
    draw(c, v) {
      cloud(c, 110, 78, 1); cloud(c, 330, 56, .8);
      if (v === 0) sun(c, 472, 84, 40); else { circ(c, 472, 84, 54, 'rgba(255,214,64,.35)'); circ(c, 472, 84, 40, '#ffd93b'); }
      bird(c, 210, 110, 1); if (v === 0) bird(c, 300, 120, .8);
      rect(c, 0, 400, 560, 160, '#58c472'); ell(c, 90, 420, 190, 44, '#6fd68a'); ell(c, 480, 430, 180, 40, '#6fd68a');
      house(c, 262, 412, 190, 150, '#fff3d6', '#e4572e', v === 0 ? '#8a5a2b' : '#2a9d8f');
      tree(c, 128, 420, 1.25);
      if (v === 1) [[96, 300], [150, 282], [128, 336], [168, 322], [92, 344]].forEach(([x, y]) => circ(c, x, y, 10, '#e63946'));
      tree(c, 452, 424, .95, '#35b558');
      flower(c, 96, 500, v === 0 ? '#ff6b9d' : '#7b61ff'); flower(c, 170, 522, '#ff9f1c'); flower(c, 330, 516, '#ff6b9d'); flower(c, 452, 528, '#ffffff');
      cat(c, 392, 452, 1, v === 0 ? '#f4a259' : '#5b5bd6');
      const canX = v === 0 ? 508 : 470;
      rect(c, canX - 22, 478, 44, 34, '#2a9d8f'); tri(c, canX + 34, 500, 26, 30, '#2a9d8f');
      c.strokeStyle = '#2a9d8f'; c.lineWidth = 7; c.beginPath(); c.arc(canX, 478, 20, Math.PI, 0); c.stroke();
    },
  },
  {
    name: 'Seaside Day', subtitle: 'Level 2 · beach hunt',
    sky: ['#5ec8f2', '#e8fbff'], ground: '#f7dc8a',
    diffs: [
      { x: 150, y: 300, r: 48, label: 'the sail changed colour' },
      { x: 430, y: 470, r: 46, label: 'the umbrella lost a stripe' },
      { x: 300, y: 512, r: 42, label: 'the beach ball changed' },
      { x: 84, y: 96, r: 42, label: 'a seagull is missing' },
      { x: 492, y: 150, r: 44, label: 'the lighthouse light is off' },
      { x: 210, y: 452, r: 42, label: 'a starfish appeared' },
      { x: 380, y: 352, r: 42, label: 'a wave crest vanished' },
    ],
    draw(c, v) {
      sun(c, 84, 80, 36); cloud(c, 250, 70, .9); cloud(c, 470, 58, .7);
      bird(c, 180, 120, .9, '#ffffff'); if (v === 0) bird(c, 84, 140, .75, '#ffffff');
      rect(c, 0, 250, 560, 150, '#1b9aaa');
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 6; c.lineCap = 'round';
      [286, 330, 372].forEach((y, i) => { for (let x = 30 + i * 40; x < 560; x += 110) { if (v === 1 && y === 372 && x > 330 && x < 440) continue; c.beginPath(); c.arc(x, y, 26, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } });
      boat(c, 150, 300, 1, v === 0 ? '#ffffff' : '#ff6b9d');
      // lighthouse
      rect(c, 472, 150, 40, 130, '#ffffff'); rect(c, 472, 182, 40, 26, '#e63946'); rect(c, 472, 234, 40, 26, '#e63946');
      rect(c, 464, 122, 56, 30, '#33415c'); circ(c, 492, 137, 11, v === 0 ? '#ffe66d' : '#8d99ae');
      if (v === 0) { c.fillStyle = 'rgba(255,230,109,.35)'; c.beginPath(); c.moveTo(492, 137); c.lineTo(380, 100); c.lineTo(380, 176); c.closePath(); c.fill(); }
      rect(c, 0, 400, 560, 160, '#f7dc8a'); ell(c, 280, 408, 320, 26, '#fbeec0');
      // umbrella
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 7; c.beginPath(); c.moveTo(430, 470); c.lineTo(430, 540); c.stroke();
      const cols = v === 0 ? ['#e63946', '#ffffff', '#e63946', '#ffffff', '#e63946'] : ['#e63946', '#ffffff', '#ffd93b', '#ffffff', '#e63946'];
      cols.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(430, 470); c.arc(430, 470, 96, Math.PI + i * Math.PI / 5, Math.PI + (i + 1) * Math.PI / 5); c.closePath(); c.fill(); });
      // beach ball
      circ(c, 300, 512, 34, '#ffffff');
      c.fillStyle = v === 0 ? '#e63946' : '#2a9d8f'; c.beginPath(); c.moveTo(300, 512); c.arc(300, 512, 34, -1.2, .4); c.closePath(); c.fill();
      c.fillStyle = '#ffd93b'; c.beginPath(); c.moveTo(300, 512); c.arc(300, 512, 34, 1.2, 2.6); c.closePath(); c.fill();
      if (v === 1) star(c, 210, 452, 26, '#ff9f1c');
      ell(c, 110, 500, 44, 14, '#ffb4a2'); ell(c, 500, 532, 36, 12, '#ffb4a2');
      cat(c, 120, 452, .8, '#ffffff');
    },
  },
];

LEVELS.push(
  {
    name: 'Little Town', subtitle: 'Level 3 · street scene',
    sky: ['#ffb26b', '#fff1d6'], ground: '#9b8ea6',
    diffs: [
      { x: 118, y: 300, r: 46, label: 'a window went dark' },
      { x: 430, y: 250, r: 46, label: 'the clock lost its hands' },
      { x: 286, y: 478, r: 48, label: 'the car changed colour' },
      { x: 500, y: 430, r: 42, label: 'the lamp is off' },
      { x: 70, y: 470, r: 42, label: 'a balloon appeared' },
      { x: 340, y: 140, r: 42, label: 'a cloud drifted away' },
      { x: 196, y: 392, r: 42, label: 'the shop sign changed' },
    ],
    draw(c, v) {
      sun(c, 76, 76, 34); cloud(c, 210, 66, .8, '#fff7ea'); if (v === 0) cloud(c, 340, 140, .65, '#fff7ea');
      house(c, 118, 420, 150, 210, '#ffd6a5', '#c75146');
      if (v === 1) rect(c, 59, 236, 34, 34, '#33415c');
      house(c, 262, 420, 140, 160, '#caffbf', '#2a9d8f');
      // clock tower
      rect(c, 396, 170, 68, 250, '#e8dcc8'); tri(c, 430, 176, 92, 66, '#7b61ff');
      circ(c, 430, 250, 34, '#ffffff'); c.strokeStyle = '#33415c'; c.lineWidth = 5; c.beginPath(); c.arc(430, 250, 34, 0, Math.PI * 2); c.stroke();
      if (v === 0) { c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(430, 250); c.lineTo(430, 226); c.moveTo(430, 250); c.lineTo(448, 258); c.stroke(); }
      circ(c, 430, 250, 5, '#e63946');
      house(c, 512, 420, 96, 130, '#a0c4ff', '#4361ee');
      // shop sign
      rr(c, 150, 372, 92, 40, 10); c.fillStyle = v === 0 ? '#e63946' : '#2a9d8f'; c.fill();
      c.fillStyle = '#fff'; c.font = 'bold 24px system-ui'; c.textAlign = 'center'; c.fillText(v === 0 ? 'CAFÉ' : 'BOOKS', 196, 400);
      rect(c, 0, 420, 560, 140, '#9b8ea6'); rect(c, 0, 420, 560, 18, '#cbb8d9');
      c.fillStyle = '#ffffff'; for (let x = 16; x < 560; x += 72) c.fillRect(x, 512, 40, 9);
      // car
      const carCol = v === 0 ? '#e63946' : '#4361ee';
      rr(c, 196, 452, 180, 44, 16); c.fillStyle = carCol; c.fill();
      rr(c, 232, 420, 104, 42, 14); c.fillStyle = carCol; c.fill();
      rect(c, 244, 428, 36, 26, '#bfe9ff'); rect(c, 288, 428, 36, 26, '#bfe9ff');
      circ(c, 238, 498, 22, '#22223b'); circ(c, 238, 498, 10, '#ced4da');
      circ(c, 334, 498, 22, '#22223b'); circ(c, 334, 498, 10, '#ced4da');
      circ(c, 368, 468, 8, '#ffe66d');
      // lamp
      rect(c, 496, 430, 8, 96, '#33415c'); circ(c, 500, 420, 17, v === 0 ? '#ffe66d' : '#8d99ae');
      if (v === 0) circ(c, 500, 420, 30, 'rgba(255,230,109,.35)');
      if (v === 1) { ell(c, 70, 452, 26, 32, '#ff6b9d'); c.strokeStyle = '#888'; c.lineWidth = 2; c.beginPath(); c.moveTo(70, 484); c.quadraticCurveTo(58, 510, 70, 534); c.stroke(); }
      tree(c, 452, 470, .7);
    },
  },
  {
    name: 'Night Market', subtitle: 'Level 4 · lantern light',
    sky: ['#1d2a5e', '#4a3a8c'], ground: '#3b2d5c',
    diffs: [
      { x: 120, y: 150, r: 44, label: 'a lantern changed colour' },
      { x: 300, y: 90, r: 42, label: 'the moon lost its crater' },
      { x: 452, y: 170, r: 44, label: 'a lantern went out' },
      { x: 180, y: 420, r: 48, label: 'the stall awning changed' },
      { x: 420, y: 440, r: 46, label: 'the fruit pile shrank' },
      { x: 80, y: 500, r: 42, label: 'the cat vanished' },
      { x: 500, y: 330, r: 42, label: 'a star is missing' },
    ],
    draw(c, v) {
      [[60, 60], [180, 40], [420, 60], [520, 110], [240, 130], [500, 330], [40, 240], [350, 180]].forEach(([x, y], i) => {
        if (v === 1 && x === 500 && y === 330) return;
        star(c, x, y, i % 2 ? 9 : 13);
      });
      circ(c, 300, 90, 42, '#f4f1de'); circ(c, 282, 76, 34, '#2a3570');
      if (v === 0) circ(c, 318, 104, 8, '#d9d4bd');
      // lantern strings
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 110); c.quadraticCurveTo(280, 190, 560, 100); c.stroke();
      lantern(c, 120, 150, v === 0 ? '#e63946' : '#2a9d8f');
      lantern(c, 240, 168, '#ff9f1c'); lantern(c, 360, 160, '#ff6b9d');
      if (v === 0) lantern(c, 452, 170, '#ffd93b'); else ell(c, 452, 170, 24, 30, '#5c5470');
      rect(c, 0, 440, 560, 120, '#3b2d5c'); ell(c, 280, 452, 320, 22, '#4a3a72');
      // left stall
      rect(c, 96, 420, 168, 96, '#8a5a2b'); rect(c, 96, 420, 168, 16, '#6b4226');
      const awn = v === 0 ? ['#e63946', '#ffffff'] : ['#2a9d8f', '#ffffff'];
      for (let i = 0; i < 6; i++) { c.fillStyle = awn[i % 2]; c.beginPath(); c.moveTo(84 + i * 32, 420); c.lineTo(100 + i * 32, 372); c.lineTo(132 + i * 32, 372); c.lineTo(116 + i * 32, 420); c.closePath(); c.fill(); }
      [[130, 452, '#ff9f1c'], [162, 452, '#e63946'], [194, 452, '#ffd93b'], [146, 478, '#e63946'], [178, 478, '#ff9f1c']].forEach(([x, y, col]) => circ(c, x          , y          , 15, col          ));
      // right stall
      rect(c, 336, 430, 168, 86, '#8a5a2b');
      for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#7b61ff'; c.beginPath(); c.moveTo(324 + i * 32, 430); c.lineTo(340 + i * 32, 382); c.lineTo(372 + i * 32, 382); c.lineTo(356 + i * 32, 430); c.closePath(); c.fill(); }
      const fruit                     = v === 0
        ? [[380, 462], [412, 462], [444, 462], [396, 438], [428, 438], [412, 416]]
        : [[380, 462], [444, 462], [412, 438]];
      fruit.forEach(([x, y]) => circ(c, x, y, 16, '#ff9f1c'));
      if (v === 0) cat(c, 80, 500, .85, '#22223b');
      lantern(c, 300, 500, '#e63946');
    },
  },
  {
    name: 'Snowy Peaks', subtitle: 'Level 5 · final hunt',
    sky: ['#a8d8ff', '#f2fbff'], ground: '#ffffff',
    diffs: [
      { x: 280, y: 130, r: 48, label: 'the peak lost its snowcap' },
      { x: 110, y: 420, r: 46, label: 'the snowman lost his scarf' },
      { x: 440, y: 460, r: 46, label: 'the sled changed colour' },
      { x: 170, y: 250, r: 44, label: 'a pine lost its snow' },
      { x: 486, y: 96, r: 42, label: 'the sun is hiding' },
      { x: 330, y: 500, r: 42, label: 'footprints appeared' },
      { x: 70, y: 120, r: 42, label: 'a snowflake grew' },
    ],
    draw(c, v) {
      if (v === 0) sun(c, 486, 96, 34); else cloud(c, 486, 96, 1);
      cloud(c, 150, 70, .8); cloud(c, 340, 52, .65);
      const flakes                             = [[70, 120, v === 0 ? 10 : 20], [200, 170, 9], [420, 200, 11], [120, 300, 8], [500, 280, 9], [300, 260, 8]];
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round';
      flakes.forEach(([x, y, r]) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } });
      tri(c, 130, 400, 300, 280, '#7fa8c9'); tri(c, 130, 196, 96, 76, '#ffffff');
      tri(c, 280, 420, 360, 330, '#5b84ad');
      if (v === 0) tri(c, 280, 168, 118, 78, '#ffffff');
      tri(c, 460, 410, 280, 240, '#7fa8c9'); tri(c, 460, 244, 88, 74, '#ffffff');
      rect(c, 0, 400, 560, 160, '#ffffff'); ell(c, 140, 420, 220, 34, '#e8f6ff'); ell(c, 440, 430, 200, 30, '#e8f6ff');
      pine(c, 170, 430, 1.1, v === 0); pine(c, 500, 440, .9, true); pine(c, 250, 452, .7, true);
      // snowman
      circ(c, 110, 478, 40, '#ffffff'); circ(c, 110, 414, 28, '#ffffff');
      c.strokeStyle = '#dbeafe'; c.lineWidth = 3; c.beginPath(); c.arc(110, 478, 40, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(110, 414, 28, 0, Math.PI * 2); c.stroke();
      circ(c, 100, 408, 4, '#222'); circ(c, 120, 408, 4, '#222');
      tri(c, 128, 422, 14, 26, '#ff9f1c');
      if (v === 0) { rr(c, 82, 434, 56, 14, 7); c.fillStyle = '#e63946'; c.fill(); rect(c, 124, 446, 14, 34, '#e63946'); }
      circ(c, 110, 468, 5, '#222'); circ(c, 110, 492, 5, '#222');
      // sled
      const sled = v === 0 ? '#e63946' : '#2a9d8f';
      rr(c, 376, 448, 128, 16, 8); c.fillStyle = sled; c.fill();
      c.strokeStyle = sled; c.lineWidth = 7; c.beginPath(); c.moveTo(384, 488); c.lineTo(512, 488); c.quadraticCurveTo(532, 488, 530, 468); c.stroke();
      rect(c, 396, 464, 8, 24, '#8a5a2b'); rect(c, 478, 464, 8, 24, '#8a5a2b');
      if (v === 1) [[300, 500], [330, 516], [362, 500], [392, 516]].forEach(([x, y]) => ell(c, x, y, 12, 7, '#cfe8ff'));
      cat(c, 300, 452, .75, '#33415c');
    },
  },
);

// ---------- game state ----------
const params = new URLSearchParams(location.search);
const DEMO = params.get('demo') === '1';
let levelIdx = Math.min(LEVELS.length - 1, Math.max(0, parseInt(params.get('level') || '0', 10) || 0));
let found = new Set        ();
let score = 0, totalScore = 0, hintsLeft = 3, mistakes = 0;
let timeLeft = 180, lastTick = performance.now();
let phase                                        = 'play';
let toast = '', toastUntil = 0;
let hintIdx = -1, hintUntil = 0;
let wrongMark                                                 = null;
let foundAnim = new Map                ();
let confetti                                                                               = [];

function startLevel(i        ) {
  levelIdx = i; found = new Set(); hintsLeft = 3; mistakes = 0;
  timeLeft = 180; phase = 'play'; hintIdx = -1; wrongMark = null; confetti = [];
  if (DEMO) { [0, 1, 3].forEach(d => found.add(d)); score = 300; hintIdx = 2; hintUntil = performance.now() + 1e9; timeLeft = 142; }
  else score = 0;
}
function fmtTime(s        ) { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function say(msg        ) { toast = msg; toastUntil = performance.now() + 2400; }

function burst(x        , y        ) {
  const cols = ['#ffd93b', '#ff6b9d', '#2a9d8f', '#7b61ff', '#ff9f1c'];
  for (let i = 0; i < 26; i++) confetti.push({ x, y, vx: (Math.random() - .5) * 9, vy: -Math.random() * 8 - 2, col: cols[i % cols.length], rot: Math.random() * 6 });
}

function clickPanel(px        , py        ) {
  const lvl = LEVELS[levelIdx];
  const hit = lvl.diffs.findIndex((d, i) => !found.has(i) && Math.hypot(px - d.x, py - d.y) <= Math.max(d.r, CLICK_R));
  if (hit >= 0) {
    found.add(hit); foundAnim.set(hit, performance.now());
    const gained = 100 + Math.round(timeLeft / 6);
    score += gained; hintIdx = -1;
    say(`Found it — ${lvl.diffs[hit].label}! +${gained}`);
    if (found.size === lvl.diffs.length) {
      phase = levelIdx === LEVELS.length - 1 ? 'done' : 'clear';
      totalScore += score + Math.round(timeLeft) * 2;
      burst(W / 2, 240);
    }
  } else {
    mistakes++; timeLeft = Math.max(0, timeLeft - 5); score = Math.max(0, score - 25);
    wrongMark = { x: px, y: py, until: performance.now() + 700 };
    say('Not there — −5 seconds');
    if (timeLeft <= 0) phase = 'timeout';
  }
}

                                                                                                          
function buttons()        {
  const b        = [];
  if (phase === 'play') {
    b.push({ x: 922, y: 34, w: 122, h: 52, label: `💡 Hint ×${hintsLeft}`, col: '#ff9f1c', action: () => {
      if (hintsLeft <= 0) { say('No hints left this level'); return; }
      const left = LEVELS[levelIdx].diffs.map((_, i) => i).filter(i => !found.has(i));
      if (!left.length) return;
      hintsLeft--; hintIdx = left[Math.floor(Math.random() * left.length)];
      hintUntil = performance.now() + 2600; score = Math.max(0, score - 40);
      say('Look at the pulsing ring…');
    } });
    b.push({ x: 1056, y: 34, w: 124, h: 52, label: '↻ Restart', col: '#4361ee', action: () => startLevel(levelIdx) });
  } else if (phase === 'clear') {
    b.push({ x: W / 2 - 130, y: 470, w: 260, h: 64, label: 'Next level →', col: '#2a9d8f', action: () => startLevel(levelIdx + 1) });
  } else if (phase === 'timeout') {
    b.push({ x: W / 2 - 130, y: 470, w: 260, h: 64, label: 'Try again', col: '#e63946', action: () => startLevel(levelIdx) });
  } else {
    b.push({ x: W / 2 - 150, y: 486, w: 300, h: 64, label: '▶ Play again', col: '#2a9d8f', action: () => { totalScore = 0; startLevel(0); } });
  }
  return b;
}

canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  for (const b of buttons()) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.action(); return; }
  if (phase !== 'play') return;
  for (const px0 of [PANEL.x0, PANEL.x1]) {
    if (x >= px0 && x <= px0 + PANEL.w && y >= PANEL.y && y <= PANEL.y + PANEL.h) { clickPanel(x - px0, y - PANEL.y); return; }
  }
});

// ---------- rendering ----------
function drawPanel(x0        , v       , now        ) {
  const lvl = LEVELS[levelIdx];
  ctx.save();
  rr(ctx, x0, PANEL.y, PANEL.w, PANEL.h, 18); ctx.clip();
  ctx.translate(x0, PANEL.y);
  const g = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, lvl.sky[0]); g.addColorStop(1, lvl.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  lvl.draw(ctx, v);
  // found rings (both panels, animated pop)
  lvl.diffs.forEach((d, i) => {
    if (!found.has(i)) return;
    const t = Math.min(1, (now - (foundAnim.get(i) || 0)) / 350);
    const rad = d.r * (0.6 + 0.4 * t) + Math.sin(t * Math.PI) * 8;
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(d.x, d.y, rad + 5, 0, Math.PI * 2); ctx.stroke();
    circ(ctx, d.x + rad * .72, d.y - rad * .72, 15, '#22c55e');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center'; ctx.fillText('✓', d.x + rad * .72, d.y - rad * .72 + 7);
  });
  // hint pulse
  if (hintIdx >= 0 && now < hintUntil && !found.has(hintIdx)) {
    const d = lvl.diffs[hintIdx];
    const rad = d.r + 14 + Math.sin(now / 160) * 10;
    ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.arc(d.x, d.y, rad, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  // wrong mark
  if (wrongMark && now < wrongMark.until) {
    const { x, y } = wrongMark;
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 20, y - 20); ctx.lineTo(x + 20, y + 20); ctx.moveTo(x + 20, y - 20); ctx.lineTo(x - 20, y + 20); ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x0, PANEL.y, PANEL.w, PANEL.h, 18);
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.stroke();
  // panel tag
  rr(ctx, x0 + 14, PANEL.y + 14, 118, 36, 18); ctx.fillStyle = v === 0 ? '#4361ee' : '#e4572e'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(v === 0 ? 'ORIGINAL' : 'CHANGED', x0 + 73, PANEL.y + 39);
}

function draw(now        ) {
  const lvl = LEVELS[levelIdx];
  ctx.clearRect(0, 0, W, H);
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#2b3a67'); bg.addColorStop(1, '#141b33');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // header
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd93b';
  ctx.font = '900 44px ui-rounded, system-ui'; ctx.fillText('👀 DOUBLE TAKE', 28, 62);
  ctx.fillStyle = '#cdd7ff'; ctx.font = '600 21px system-ui';
  ctx.fillText('Spot the differences — click either picture!', 30, 94);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 27px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`${lvl.subtitle.split('·')[0].trim()} — ${lvl.name}`, 640, 56);
  // progress dots
  lvl.diffs.forEach((_, i) => {
    const x = 640 - (lvl.diffs.length - 1) * 26 + i * 52;
    circ(ctx, x, 92, 17, found.has(i) ? '#22c55e' : 'rgba(255,255,255,.22)');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px system-ui'; ctx.fillText(found.has(i) ? '✓' : '?', x, 99);
  });
  // timer + score pills
  const urgent = timeLeft <= 30 && phase === 'play';
  rr(ctx, 28, 108, 150, 34, 17); ctx.fillStyle = urgent ? '#e63946' : 'rgba(255,255,255,.16)'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 21px system-ui'; ctx.textAlign = 'left';
  ctx.fillText(`⏱ ${fmtTime(timeLeft)}`, 48, 132);
  rr(ctx, 192, 108, 190, 34, 17); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(`★ Score ${totalScore + (phase === 'play' || phase === 'timeout' ? score : 0)}`, 212, 132);
  ctx.textAlign = 'right'; ctx.fillStyle = '#cdd7ff'; ctx.font = '600 20px system-ui';
  ctx.fillText(`Found ${found.size}/${lvl.diffs.length}`, 1172, 132);

  drawPanel(PANEL.x0, 0, now);
  drawPanel(PANEL.x1, 1, now);

  // centre VS badge
  circ(ctx, W / 2, PANEL.y + PANEL.h / 2, 34, '#ffd93b');
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, PANEL.y + PANEL.h / 2, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#7a4a00'; ctx.font = '900 26px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('VS', W / 2, PANEL.y + PANEL.h / 2 + 9);

  // toast
  if (toast && now < toastUntil) {
    ctx.font = '700 24px system-ui';
    const w = ctx.measureText(toast).width + 48;
    rr(ctx, W / 2 - w / 2, H - 44, w, 38, 19); ctx.fillStyle = 'rgba(10,14,30,.88)'; ctx.fill();
    ctx.fillStyle = '#ffe66d'; ctx.textAlign = 'center'; ctx.fillText(toast, W / 2, H - 18);
  }

  // confetti
  confetti = confetti.filter(p => p.y < H + 20);
  confetti.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .22; p.rot += .12; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-6, -3, 12, 6); ctx.restore(); });

  // buttons
  for (const b of buttons()) {
    rr(ctx, b.x, b.y, b.w, b.h, 16); ctx.fillStyle = b.col; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 19px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 8);
  }

  // overlays
  if (phase !== 'play') {
    ctx.fillStyle = 'rgba(8,12,28,.62)'; ctx.fillRect(0, 0, W, H);
    rr(ctx, W / 2 - 320, 210, 640, 360, 26); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.textAlign = 'center';
    if (phase === 'clear') {
      ctx.font = '64px system-ui'; ctx.fillText('🎉', W / 2, 300);
      ctx.fillStyle = '#1d2a5e'; ctx.font = '900 42px system-ui'; ctx.fillText(`${lvl.name} cleared!`, W / 2, 362);
      ctx.fillStyle = '#5a6b8c'; ctx.font = '600 24px system-ui';
      ctx.fillText(`All ${lvl.diffs.length} differences · ${mistakes} mistakes · ${fmtTime(timeLeft)} left`, W / 2, 404);
      ctx.fillText(`Score so far: ${totalScore}`, W / 2, 440);
    } else if (phase === 'timeout') {
      ctx.font = '64px system-ui'; ctx.fillText('⏰', W / 2, 300);
      ctx.fillStyle = '#1d2a5e'; ctx.font = '900 42px system-ui'; ctx.fillText("Time's up!", W / 2, 362);
      ctx.fillStyle = '#5a6b8c'; ctx.font = '600 24px system-ui';
      ctx.fillText(`You found ${found.size} of ${lvl.diffs.length} in ${lvl.name}.`, W / 2, 404);
    } else {
      ctx.font = '64px system-ui'; ctx.fillText('🏆', W / 2, 296);
      ctx.fillStyle = '#1d2a5e'; ctx.font = '900 44px system-ui'; ctx.fillText('Eagle eyes!', W / 2, 358);
      ctx.fillStyle = '#5a6b8c'; ctx.font = '600 25px system-ui';
      ctx.fillText(`All ${LEVELS.length} scenes cleared`, W / 2, 400);
      ctx.fillStyle = '#e4572e'; ctx.font = '900 40px system-ui';
      ctx.fillText(`Final score ${totalScore}`, W / 2, 452);
    }
    for (const b of buttons()) {
      rr(ctx, b.x, b.y, b.w, b.h, 18); ctx.fillStyle = b.col; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 26px system-ui'; ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 9);
    }
  }
}

function frame(now        ) {
  const dt = (now - lastTick) / 1000; lastTick = now;
  if (phase === 'play' && !DEMO) {
    timeLeft -= dt;
    if (timeLeft <= 0) { timeLeft = 0; phase = 'timeout'; }
  }
  draw(now);
  requestAnimationFrame(frame);
}
startLevel(levelIdx);
if (DEMO) say(`Found it — ${LEVELS[levelIdx].diffs[1].label}! +128`);
requestAnimationFrame(frame);
