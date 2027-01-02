/* نقشهٔ نمونهٔ DXF برای آزمون‌ها: سه شیت با کادر، پلان، متن و یک نقطهٔ پرت. wall: جای یک دیوار، تا دو رویژن با هم فرق داشته باشند */
module.exports = (wallY = 6000) => {
const o = [], p = (...a) => a.forEach((x, i) => o.push(x));
const poly = (ly, V, cl) => { p(0, 'LWPOLYLINE', 8, ly, 90, V.length, 70, cl ? 1 : 0); V.forEach(v => p(10, v[0], 20, v[1])); }, line = (ly, a, b, c, d) => p(0, 'LINE', 8, ly, 10, a, 20, b, 11, c, 21, d), circ = (ly, x, y, r) => p(0, 'CIRCLE', 8, ly, 10, x, 20, y, 40, r), arc = (ly, x, y, r, a, b) => p(0, 'ARC', 8, ly, 10, x, 20, y, 40, r, 50, a, 51, b), text = (ly, x, y, h, t, rot) => p(0, 'TEXT', 8, ly, 10, x, 20, y, 40, h, 1, t, 50, rot || 0);
const box = (ly, x, y, w, h) => poly(ly, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 1);
p(0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LAYER'); [['FRAME', 7], ['WALL', 7], ['GRID', 8], ['DIM', 3], ['FURN', 9], ['DOOR', 5], ['TXT', 1]].forEach(l => p(0, 'LAYER', 2, l[0], 70, 0, 62, l[1])); p(0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES');
const sheet = (X, Y, title, no, k) => { box('FRAME', X, Y, 42000, 29700); box('FRAME', X + 700, Y + 700, 40600, 28300); box('FRAME', X + 30300, Y + 700, 11000, 3600); line('FRAME', X + 30300, Y + 2500, X + 41300, Y + 2500); text('TXT', X + 30800, Y + 3000, 700, title); text('TXT', X + 30800, Y + 1200, 800, no);
  const bx = X + 5000, by = Y + 7000, W = 24000, H = 16000, t = 250; for(let i = 0; i <= 6; i++){ const x = bx + i * 4000; line('GRID', x, by - 2200, x, by + H + 1500); circ('GRID', x, by - 2800, 600); text('GRID', x - 250, by - 3050, 600, String(i + 1)); line('DIM', x, by - 1400, x + (i < 6 ? 4000 : 0), by - 1400); if(i < 6) text('DIM', x + 1500, by - 1250, 350, '4.00'); }
  for(let j = 0; j <= 4; j++){ const y = by + j * 4000; line('GRID', bx - 2200, y, bx + W + 1500, y); circ('GRID', bx - 2800, y, 600); text('GRID', bx - 3000, y - 250, 600, 'ABCDE'[j]); }
  box('WALL', bx, by, W, H); box('WALL', bx + t, by + t, W - 2 * t, H - 2 * t);
  const wall = (x0, y0, x1, y1) => { if(x0 === x1) box('WALL', x0 - 75, y0, 150, y1 - y0); else box('WALL', x0, y0 - 75, x1 - x0, 150); };
  wall(bx + 8000, by + 250, bx + 8000, by + 10000); wall(bx + 16000, by + 250, bx + 16000, by + 15750); wall(bx + 250, by + 10000, bx + 7000, by + 10000); wall(bx + 8000, by + wallY, bx + 15000, by + wallY); wall(bx + 17000, by + 8000, bx + 23750, by + 8000); wall(bx + 12000, by + 6000, bx + 12000, by + 15750);
  [[8000, 10000, 0], [16000, 8000, 90], [15000, 6000, 180]].forEach(d => { arc('DOOR', bx + d[0], by + d[1], 1000, d[2], d[2] + 90); });
  for(let i = 0; i < 7; i++) for(let j = 0; j < 5; j++) box('WALL', bx + i * 4000 - 200, by + j * 4000 - 200, 400, 400);
  for(let i = 0; i < 5; i++){ box('FURN', bx + 1000 + i * 1300, by + 1000, 900, 2000); circ('FURN', bx + 1450 + i * 1300, by + 2400, 260); } box('FURN', bx + 18000, by + 10000, 2200, 900); box('FURN', bx + 18000, by + 13000, 1800, 2000);
  for(let i = 0; i < 18; i++) line('FURN', bx + 12600, by + 7000 + i * 280, bx + 15400, by + 7000 + i * 280);
  ['پذیرایی', 'اتاق خواب', 'آشپزخانه', 'پله'].slice(0, k ? 4 : 3).forEach((n, i) => text('TXT', bx + [3000, 18500, 9500, 13500][i], by + [6500, 4000, 3000, 13000][i], 450, n)); text('TXT', bx + 3000, by + 5700, 300, 'A = 32.50 m2'); };
sheet(0, 0, 'PLAN 2', 'A-302', 1); sheet(46000, 0, 'PLAN 3', 'A-303', 1); sheet(0, 34000, 'PLAN 1', 'A-301', 0); circ('GRID', 400000, 500000, 50);
p(0, 'ENDSEC', 0, 'EOF'); return o.join('\n');
};
