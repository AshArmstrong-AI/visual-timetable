/* Original visual-schedule drawings: soft white figures with blank round heads, simple coloured objects,
   thin clean outlines. Each entry is SVG markup for a 120 x 120 view box. */
(function () {
  var K = '#3F3F3F', W = 2.3, SH = '#CFE2F1';
  var C = { red: '#E35D4F', orange: '#F29A45', yellow: '#F6CF52', green: '#72C17A', dgreen: '#3E9B57', teal: '#3FB0A5', blue: '#4C97DB',
    sky: '#B5DCF4', purple: '#9C80D6', brown: '#A9774F', tan: '#E6C7A0', pink: '#F2A7B8', grey: '#BDB8AF', light: '#EEEBE5', white: '#FFFFFF', cream: '#FFF4D8', dark: '#5B5B5B' };
  function st(fill, w) { return ' fill="' + (fill || 'none') + '" stroke="' + K + '" stroke-width="' + (w === undefined ? W : w) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function P(d, fill, w) { return '<path d="' + d + '"' + st(fill, w) + '/>'; }
  function R(x, y, w, h, r, fill, sw) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '"' + st(fill, sw) + '/>'; }
  function O(x, y, r, fill, w) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + st(fill, w) + '/>'; }
  function E(x, y, rx, ry, fill, w) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + st(fill, w) + '/>'; }
  function L(pts, w) { return '<polyline points="' + pts + '"' + st('none', w) + '/>'; }
  function shadow(x, y, rx) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="3" fill="#000" fill-opacity="0.07"/>'; }
  /* A rounded white limb with a dark outline. pts = "x,y x,y ..." */
  function limb(pts, t) {
    t = t || 9.4;
    return '<polyline points="' + pts + '" fill="none" stroke="' + K + '" stroke-width="' + t + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polyline points="' + pts + '" fill="none" stroke="#FFFFFF" stroke-width="' + (t - 3.6) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  /* A blank round head with soft blue shading on one side. */
  function head(x, y, r) {
    return O(x, y, r, C.white, 0) + '<path d="M' + (x + r * 0.25) + ' ' + (y - r * 0.97) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r * 0.25) + ' ' + (y + r * 0.97) +
      'A' + r * 0.8 + ' ' + r + ' 0 0 0 ' + (x + r * 0.25) + ' ' + (y - r * 0.97) + 'z" fill="' + SH + '"/>' + O(x, y, r, 'none');
  }
  function rel(x, y, a) { return a.length === 4 ? (x + a[0]) + ',' + (y + a[1]) + ' ' + (x + a[2]) + ',' + (y + a[3]) : (x + a[0]) + ',' + (y + a[1]); }
  /* A figure. hx,hy = head centre. a = two arms, g = two legs; each [endX,endY] or [elbowX,elbowY,endX,endY], relative to the shoulder or hip. */
  function fig(hx, hy, a, g, opt) {
    opt = opt || {}; var r = opt.r || 10, top = hy + r - 1, len = opt.body || 24, hip = top + len - 4, sh = top + 5, out = '';
    if (g) out += limb((hx - 3) + ',' + hip + ' ' + rel(hx - 3, hip, g[0])) + limb((hx + 3) + ',' + hip + ' ' + rel(hx + 3, hip, g[1]));
    out += R(hx - 9, top, 18, len, 8, C.white) + '<path d="M' + (hx + 3) + ' ' + (top + 4) + 'h4v' + (len - 8) + 'h-4z" fill="' + SH + '"/>';
    if (a && !opt.noArms) out += limb((hx - 4) + ',' + sh + ' ' + rel(hx, sh, a[0])) + limb((hx + 4) + ',' + sh + ' ' + rel(hx, sh, a[1]));
    return out + head(hx, hy, r);
  }
  function arms(hx, hy, a, opt) { opt = opt || {}; var r = opt.r || 10, sh = hy + r + 4; return limb((hx - 4) + ',' + sh + ' ' + rel(hx, sh, a[0])) + limb((hx + 4) + ',' + sh + ' ' + rel(hx, sh, a[1])); }
  function tshirt(x, y, s, fill) {
    return P('M' + (x - 7 * s) + ' ' + y + 'l-11 ' + 5 * s + ' 4 ' + 9 * s + ' 6-' + 2 * s + 'v' + 20 * s + 'h' + 16 * s + 'v-' + 20 * s + 'l6 ' + 2 * s + ' 4-' + 9 * s + '-11-' + 5 * s + 'q-' + 7 * s + ' ' + 5 * s + '-' + 14 * s + ' 0z', fill);
  }
  function star(x, y, r, fill, w) {
    var d = '', i, t; for (i = 0; i < 10; i++) { t = Math.PI / 5 * i - Math.PI / 2; d += (i ? 'L' : 'M') + (x + Math.cos(t) * (i % 2 ? r * 0.45 : r)).toFixed(1) + ' ' + (y + Math.sin(t) * (i % 2 ? r * 0.45 : r)).toFixed(1); }
    return P(d + 'z', fill, w);
  }
  function shoe(x, y, fill) { return P('M' + x + ' ' + (y + 14) + 'c0-8 4-14 10-14h10c3 6 10 9 18 10l8 2c4 1 6 4 6 8v4H' + x + 'z', fill) + L(x + ',' + (y + 20) + ' ' + (x + 52) + ',' + (y + 20), 1.6); }
  function window_(x, y, w, h) { return R(x, y, w, h, 2, C.sky) + L((x + w / 2) + ',' + y + ' ' + (x + w / 2) + ',' + (y + h), 1.8) + L(x + ',' + (y + h / 2) + ' ' + (x + w) + ',' + (y + h / 2), 1.8); }
  function bubble(x, y, r) { return O(x, y, r, C.white, 1.6) + '<circle cx="' + (x - r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.25 + '" fill="' + SH + '"/>'; }

  window.ICONS = {
    get_up: window_(46, 8, 30, 26) + O(61, 21, 5, C.yellow, 1.6) +
      R(104, 54, 8, 50, 3, C.brown) + R(56, 76, 50, 12, 3, C.white) + E(92, 72, 9, 5, C.white) + P('M56 76h32c6 0 10 4 10 12H56z', C.teal) + L('58,88 58,104', 3) + L('104,88 104,104', 3) +
      fig(28, 22, [[-6, -8, -12, -22], [6, -8, 12, -22]], [[-7, 36], [7, 36]], { body: 30 }) + shadow(28, 106, 14),
    toilet: R(36, 12, 48, 26, 5, C.white) + R(52, 8, 16, 5, 2, C.grey) + P('M22 44h76c0 20-14 32-28 34l4 22H46l4-22C36 76 22 64 22 44z', C.white) + E(60, 44, 38, 7, C.sky) +
      '<path d="M88 46c0 14-8 24-18 28" fill="none" stroke="' + SH + '" stroke-width="5" stroke-linecap="round"/>' + shadow(60, 104, 24),
    wash_hands: fig(46, 24, [[10, 14, 22, 30], [14, 10, 30, 28]], null, { body: 40 }) +
      P('M10 70h100v6c0 16-20 26-50 26S10 92 10 76z', C.white) + E(60, 70, 50, 6, C.sky) + R(90, 50, 8, 18, 2, C.grey) + P('M98 52h-24v7h24z', C.grey) +
      '<path d="M76 60v8" stroke="' + C.blue + '" stroke-width="3" stroke-linecap="round"/>' + bubble(66, 54, 4) + bubble(58, 50, 3) + bubble(72, 46, 2.5),
    dressed: fig(60, 18, [[-18, 4, -26, 22], [18, 4, 26, 22]], [[-6, 36], [6, 36]], { body: 30 }) + tshirt(60, 32, 1.15, C.orange) +
      P('M49 66h22l3 32h-10l-4-20-4 20H46z', C.blue) + E(51, 102, 7, 3, C.dark) + E(69, 102, 7, 3, C.dark),
    breakfast: P('M12 58h64c0 22-14 36-32 36S12 80 12 58z', C.blue) + E(44, 58, 32, 7, C.cream) + O(32, 56, 3, C.yellow, 1.4) + O(44, 54, 3, C.orange, 1.4) + O(55, 57, 3, C.yellow, 1.4) +
      '<path d="M66 64c-2 12-8 20-16 24" fill="none" stroke="#3B7CC0" stroke-width="4" stroke-linecap="round"/>' + L('60,20 49,56', 3.4) + E(61, 18, 4, 6, C.grey, 1.8) +
      P('M82 32h26l-4 62H86z', C.orange) + '<path d="M84 46h22l-3 46H87z" fill="#F7B96E"/>' + P('M82 32h26l-4 62H86z', 'none') + shadow(44, 98, 28) + shadow(96, 98, 12),
    teeth: P('M18 92h84v6c0 8-8 12-16 12H34c-8 0-16-4-16-12z', C.white) + E(60, 92, 42, 5, C.sky) +
      fig(48, 30, [[-12, 18, -14, 40], [18, 18, 14, 2]], null, { r: 15, body: 40 }) + P('M60 34l30-10 2 5-30 10z', C.green) + R(56, 30, 8, 9, 2, C.white, 1.6) + bubble(70, 44, 3) + bubble(76, 40, 2.4),
    hair: fig(52, 40, [[14, -6, 14, -28], [-14, 18, -16, 36]], null, { r: 16, body: 40 }) + P('M37 36c2-16 14-22 26-18s14 10 12 16c-8-6-26-8-38 2z', C.brown) +
      R(58, 10, 34, 12, 5, C.purple) + R(88, 12, 22, 8, 3, C.purple) + L('62,22 62,27 68,22 68,27 74,22 74,27 80,22 80,27 86,22 86,27', 1.4),
    shoes: O(60, 7, 3, C.grey, 1.8) + P('M48 12h24l6 4 10 24-7 3-5-10v35H52V33l-5 10-7-3 10-24z', C.red) + L('54,12 60,22 66,12', 1.8) +
      O(60, 34, 1.6, K, 0) + O(60, 46, 1.6, K, 0) + O(60, 58, 1.6, K, 0) + shoe(8, 78, C.blue) + shoe(62, 78, C.blue) + shadow(34, 104, 26) + shadow(88, 104, 26),
    bag: P('M40 30v-6a20 20 0 0 1 40 0v6', 'none', 3.4) + R(24, 30, 72, 70, 14, C.red) + R(36, 62, 48, 28, 8, '#F07A62') + L('36,72 84,72', 1.8) + R(54, 42, 12, 8, 2, C.yellow) +
      '<path d="M88 40v50" stroke="#C94A3D" stroke-width="5" stroke-linecap="round"/>' + shadow(60, 104, 34),
    car: P('M8 78l6-18c2-6 8-8 14-8h8l12-14h36c6 0 10 2 14 8l10 14h4c6 0 10 4 10 10v8H8z', C.blue) + P('M52 42h18v18H40z', C.sky) + P('M76 42h10c4 0 6 2 8 4l8 14H76z', C.sky) +
      head(62, 51, 6) + L('8,70 112,70', 1.4) + O(32, 88, 11, C.dark) + O(32, 88, 4, C.grey, 1.6) + O(88, 88, 11, C.dark) + O(88, 88, 4, C.grey, 1.6) + R(104, 64, 6, 4, 1, C.yellow, 1.4) + shadow(60, 100, 46),
    school: P('M10 46L60 18l50 28v56H10z', C.cream) + P('M4 48L60 16l56 32', 'none', 3) + R(48, 72, 24, 30, 2, C.red) + O(60, 46, 9, C.white) + L('60,40 60,46 65,48', 1.8) +
      window_(20, 60, 18, 16) + window_(82, 60, 18, 16) + L('60,16 60,4', 2.4) + P('M60 4l14 4-14 4', C.red, 2) + shadow(60, 104, 52),
    home: P('M14 52L60 20l46 32v50H14z', C.tan) + P('M8 56L60 18l52 38', 'none', 3) + R(76, 22, 10, 18, 1, C.brown) + R(50, 72, 20, 30, 2, C.teal) + O(65, 88, 1.6, K, 0) +
      window_(24, 60, 18, 16) + window_(78, 60, 18, 16) + P('M52 102l-6 10h28l-6-10', C.light, 1.8),
    go_out: R(60, 12, 42, 92, 2, C.light) + P('M60 12l-14 6v92l14-6z', C.brown) + R(64, 16, 34, 84, 0, C.sky, 0) + '<path d="M64 70h34v30H64z" fill="' + C.green + '"/>' + R(60, 12, 42, 92, 2, 'none') +
      fig(44, 30, [[-8, 10, -12, 24], [8, 10, 16, 20]], [[-6, 14, -12, 32], [6, 14, 12, 30]], { body: 28 }) + shadow(44, 108, 14),
    snack: P('M40 52c-8-8-30-6-30 14 0 18 12 30 22 30 4 0 6-2 8-2s4 2 8 2c10 0 22-12 22-30 0-20-22-22-30-14z', C.red) +
      '<path d="M22 62c0 8 2 14 6 18" fill="none" stroke="#F28B7F" stroke-width="4" stroke-linecap="round"/>' + P('M42 48c0-10 6-16 14-16 0 10-6 16-14 16z', C.green, 2) +
      P('M68 30c2 30 16 46 42 48 2-6-2-9-6-9-20-2-28-16-30-38z', C.yellow) + R(64, 24, 8, 8, 2, C.brown) + shadow(40, 100, 24) + shadow(92, 84, 16),
    dinner: O(60, 64, 40, C.white) + O(60, 64, 30, C.light, 1.6) + E(48, 56, 12, 9, C.tan) + O(68, 74, 4, C.green, 1.4) + O(76, 70, 4, C.green, 1.4) + O(72, 80, 4, C.green, 1.4) +
      P('M64 48c8-4 16 0 18 8-6 4-14 4-18-8z', C.yellow, 2) + L('10,24 10,104', 2.6) + L('6,24 6,40 14,40 14,24', 2) + P('M110 24c-6 6-6 24 0 30v50', 'none', 2.6),
    play: R(14, 70, 30, 30, 3, C.red) + R(44, 70, 30, 30, 3, C.blue) + R(28, 40, 30, 30, 3, C.yellow) + P('M24 76l10 0-5 9zM52 78h14v14H52z', C.white, 1.6) + O(43, 55, 5, C.white, 1.6) +
      O(94, 84, 16, C.green) + P('M78 84q16-10 32 0M94 68v32', 'none', 2) + shadow(54, 104, 46),
    toy: O(60, 74, 26, C.brown) + E(60, 80, 14, 12, C.tan) + O(34, 72, 9, C.brown) + O(86, 72, 9, C.brown) + O(44, 100, 10, C.brown) + O(76, 100, 10, C.brown) +
      O(60, 36, 20, C.brown) + O(42, 20, 8, C.brown) + O(78, 20, 8, C.brown) + O(42, 20, 4, C.tan, 1.4) + O(78, 20, 4, C.tan, 1.4) + E(60, 42, 9, 7, C.tan) +
      '<circle cx="53" cy="32" r="2" fill="' + K + '"/><circle cx="67" cy="32" r="2" fill="' + K + '"/>' + E(60, 39, 3, 2, K, 0),
    drawing: R(12, 22, 72, 62, 3, C.white) + O(36, 44, 9, C.yellow, 2) + P('M20 76l18-14 14 8 14-12 12 18z', C.green, 2) +
      R(70, 76, 40, 9, 3, C.red) + P('M70 76l-10 4.5 10 4.5z', C.red, 1.8) + R(80, 92, 32, 9, 3, C.blue) + P('M80 92l-10 4.5 10 4.5z', C.blue, 1.8),
    reading: fig(60, 22, [[-14, 22, -4, 40], [14, 22, 4, 40]], [[-14, 6, -16, 40], [14, 6, 16, 40]], { body: 30 }) +
      P('M60 64c-8-5-20-6-30-4v32c10-2 22-1 30 4z', C.red) + P('M60 64c8-5 20-6 30-4v32c-10-2-22-1-30 4z', C.red) + L('60,64 60,96', 1.6) + shadow(60, 108, 26),
    music: head(60, 46, 22) + P('M34 46a26 26 0 0 1 52 0', 'none', 4.4) + R(30, 40, 12, 22, 5, C.purple) + R(78, 40, 12, 22, 5, C.purple) +
      R(48, 70, 24, 34, 10, C.white) + P('M20 16v18a5 5 0 1 1-3-4V16z', K, 0) + P('M98 10l10-3v16a5 5 0 1 1-3-4V12z', K, 0),
    tv: R(10, 18, 100, 66, 6, C.dark) + R(18, 26, 84, 50, 3, C.sky) + O(44, 46, 8, C.yellow, 1.8) + P('M18 76l26-20 18 12 16-10 24 18z', C.green, 2) + L('50,84 44,100', 2.6) + L('70,84 76,100', 2.6) + L('36,102 84,102', 2.6),
    tablet: R(28, 10, 64, 100, 10, C.dark) + R(34, 20, 52, 78, 3, C.white) + R(40, 28, 12, 12, 3, C.red) + R(56, 28, 12, 12, 3, C.green) + R(72, 28, 8, 12, 3, C.blue) +
      R(40, 46, 12, 12, 3, C.yellow) + R(56, 46, 12, 12, 3, C.purple) + R(72, 46, 8, 12, 3, C.orange) + O(60, 104, 3, C.grey, 1.4),
    tidy: R(14, 62, 64, 40, 4, C.tan) + L('14,74 78,74', 1.8) + O(36, 54, 11, C.blue) + R(50, 44, 18, 18, 3, C.red) + O(24, 58, 6, C.yellow, 2) +
      fig(96, 26, [[-10, 12, -24, 16], [-6, 14, -18, 24]], [[-8, 34], [6, 34]], { body: 30 }) + shadow(60, 106, 46),
    park: L('48,30 112,30', 3.4) + L('52,30 44,104', 3) + L('108,30 116,104', 3) + L('70,30 70,80', 1.8) + L('92,30 92,80', 1.8) + R(64, 80, 34, 6, 2, C.red) +
      O(24, 46, 18, C.green) + R(20, 62, 8, 42, 2, C.brown) + O(18, 40, 2.4, C.red, 1.2) + O(30, 50, 2.4, C.red, 1.2) + shadow(60, 106, 52),
    walk: P('M4 106c30-10 76-10 112 0', 'none', 2) + fig(52, 16, [[-8, 12, -14, 26], [8, 12, 16, 22]], [[-6, 16, -14, 34], [6, 16, 14, 32]], { body: 30 }) +
      O(98, 42, 14, C.green) + R(95, 54, 6, 44, 2, C.brown),
    swimming: limb('38,62 26,50 16,52') + head(46, 58, 10) + limb('54,64 72,52 90,56') +
      P('M4 70c10-8 18-8 26 0s18 8 26 0 18-8 26 0 18 8 26 0 8-4 8-4v44H4z', C.sky) + P('M4 70c10-8 18-8 26 0s18 8 26 0 18-8 26 0 18 8 26 0', 'none', 2.4) + E(92, 76, 10, 5, C.yellow) + bubble(30, 88, 3) + bubble(70, 94, 2.5),
    shop: P('M14 28h92v14H14z', C.red) + L('30,28 30,42', 1.8) + L('46,28 46,42', 1.8) + L('62,28 62,42', 1.8) + L('78,28 78,42', 1.8) + L('94,28 94,42', 1.8) +
      P('M24 54h74l-8 32H32z', C.sky) + L('10,48 22,48 32,86 90,86', 2.6) + O(40, 98, 6, C.grey) + O(84, 98, 6, C.grey) + O(48, 50, 8, C.orange, 2) + R(60, 40, 14, 18, 2, C.green),
    doctor: fig(52, 20, [[-12, 18, -14, 34], [12, 18, 14, 34]], [[-6, 36], [6, 36]], { body: 32 }) + P('M42 36h20l6 38H36z', C.white) + L('52,36 52,74', 1.6) +
      P('M46 38c-4 14 4 20 6 20s10-6 6-20', 'none', 2) + O(52, 60, 3.4, C.grey, 1.6) + R(80, 72, 30, 24, 4, C.red) + P('M92 76h6v7h7v6h-7v7h-6v-7h-7v-6h7z', C.white, 1.4) + shadow(60, 108, 34),
    bath: head(40, 44, 14) + limb('28,62 18,52') + P('M6 58h108v10c0 18-14 30-34 30H40C20 98 6 86 6 68z', C.white) + E(60, 58, 54, 6, C.sky) +
      bubble(64, 52, 7) + bubble(78, 48, 9) + bubble(94, 53, 6) + E(24, 54, 8, 5, C.yellow) + O(20, 47, 5, C.yellow, 2) + L('28,98 24,108', 2.6) + L('92,98 96,108', 2.6),
    pyjamas: L('14,14 106,14', 2.6) + tshirt(38, 22, 1.05, C.purple) + star(38, 44, 5, C.yellow, 1.6) + R(64, 22, 36, 14, 2, C.purple) + P('M64 36h36l-2 62H84l-2-44-2 44H66z', C.purple) + star(90, 60, 4, C.yellow, 1.4) + star(72, 80, 4, C.yellow, 1.4),
    story: P('M60 30C46 22 26 20 10 26v62c16-6 36-4 50 4z', C.white) + P('M60 30c14-8 34-10 50-4v62c-16-6-36-4-50 4z', C.white) +
      O(34, 46, 8, C.yellow, 1.8) + P('M18 76l14-12 12 8 10-6v14q-18-6-36 2z', C.green, 1.8) + L('70,44 100,42', 1.8) + L('70,54 100,52', 1.8) + L('70,64 100,62', 1.8) + L('70,74 92,73', 1.8),
    cuddle: fig(46, 18, null, [[-7, 38], [7, 38]], { body: 36, r: 11 }) + fig(80, 46, [[-10, 6, -26, 2], [-12, 12, -22, 14]], [[-6, 26], [6, 26]], { r: 9, body: 22 }) +
      arms(46, 18, [[14, 14, 40, 12], [16, 24, 40, 22]], { r: 11 }) + P('M66 14c4-6 12-2 8 4l-8 8-8-8c-4-6 4-10 8-4z', C.pink, 2) + shadow(60, 108, 36),
    sleep: R(8, 46, 12, 56, 3, C.brown) + R(100, 64, 12, 38, 3, C.brown) + R(20, 72, 80, 16, 3, C.white) + E(36, 66, 14, 8, C.white) + head(36, 58, 9) +
      P('M46 64h54v24H40c0-12 2-20 6-24z', C.blue) + P('M46 64h54v6H46z', '#7DB3E8', 1.6) + P('M86 10a14 14 0 1 0 14 20a11 11 0 1 1-14-20z', C.yellow, 2) +
      '<text x="56" y="38" font-family="Andika, sans-serif" font-weight="700" font-size="15" fill="' + K + '">z z</text>',
    wait: R(18, 56, 40, 8, 2, C.brown) + L('22,64 22,100', 2.6) + L('54,64 54,100', 2.6) + R(18, 20, 6, 40, 2, C.brown) +
      fig(38, 22, [[8, 12, 16, 20], [10, 10, 18, 18]], [[14, 0, 14, 26], [16, 0, 16, 26]], { body: 28 }) +
      P('M80 24h28v4c0 12-10 16-10 22s10 10 10 22v4H80v-4c0-12 10-16 10-22s-10-10-10-22z', C.white) + P('M86 70c4-6 12-6 16 0v6H86z', C.tan, 1.6) + P('M88 34h12l-6 8z', C.tan, 1.6),
    change: R(8, 20, 44, 36, 4, C.white) + O(22, 34, 6, C.yellow, 1.6) + P('M12 52l12-8 8 4 16-10v14z', C.green, 1.6) + R(68, 64, 44, 36, 4, C.white) + R(80, 74, 20, 18, 3, C.red, 1.6) +
      P('M66 32c18 0 28 8 30 24', 'none', 3.4) + P('M90 50l6 8 6-8', 'none', 3.4) + P('M54 88c-18 0-28-8-30-24', 'none', 3.4) + P('M30 70l-6-8-6 8', 'none', 3.4),
    star: star(60, 60, 50, C.yellow, 2.6)
  };
})();
