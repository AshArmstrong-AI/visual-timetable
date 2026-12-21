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
    get_up: R(60, 10, 46, 34, 2, C.sky) + O(80, 26, 8, C.yellow, 1.8) + L('83,10 83,44', 1.8) + L('60,27 106,27', 1.8) + R(60, 10, 46, 34, 2, 'none') +
      P('M54 16l-6-4M54 30h-7M56 42l-5 4', 'none', 2) +
      R(8, 52, 10, 50, 3, C.brown) + R(102, 66, 10, 36, 3, C.brown) + R(18, 74, 84, 14, 3, C.white) + E(34, 68, 13, 7, C.white) +
      P('M62 74h40v14H62z', C.teal) + P('M62 74l12-10h28v10z', '#7FD0C6') + L('20,88 20,104', 3) + L('100,88 100,104', 3) + shadow(60, 106, 46),
    toilet: R(36, 12, 48, 26, 5, C.white) + R(52, 8, 16, 5, 2, C.grey) + P('M22 44h76c0 20-14 32-28 34l4 22H46l4-22C36 76 22 64 22 44z', C.white) + E(60, 44, 38, 7, C.sky) +
      '<path d="M88 46c0 14-8 24-18 28" fill="none" stroke="' + SH + '" stroke-width="5" stroke-linecap="round"/>' + shadow(60, 104, 24),
    wash_hands: P('M10 74h100v4c0 16-20 26-50 26S10 94 10 78z', C.white) + E(60, 74, 50, 6, C.sky) +
      R(52, 10, 34, 10, 4, C.grey) + R(52, 10, 10, 26, 4, C.grey) + R(52, 30, 10, 8, 2, C.grey) +
      '<path d="M57 40v14" stroke="' + C.blue + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 4"/>' +
      '<g transform="rotate(-12 60 70)">' + R(46, 46, 7, 24, 3.5, C.white) + R(53, 42, 7, 28, 3.5, C.white) + R(60, 42, 7, 28, 3.5, C.white) + R(67, 46, 7, 24, 3.5, C.white) + '<g transform="rotate(-40 44 70)">' + R(38, 58, 7, 20, 3.5, C.white) + '</g>' + R(45, 60, 30, 26, 10, C.white) + '<path d="M66 66v14" stroke="' + SH + '" stroke-width="4" stroke-linecap="round"/>' + '</g>' +
      bubble(36, 52, 5) + bubble(82, 50, 4) + bubble(88, 62, 3) + bubble(30, 64, 3) + R(86, 80, 20, 10, 4, C.pink, 1.8),
    dressed: fig(60, 18, [[-18, 4, -26, 22], [18, 4, 26, 22]], [[-6, 36], [6, 36]], { body: 30 }) + tshirt(60, 32, 1.15, C.orange) +
      P('M49 66h22l3 32h-10l-4-20-4 20H46z', C.blue) + E(51, 102, 7, 3, C.dark) + E(69, 102, 7, 3, C.dark),
    breakfast: P('M12 58h64c0 22-14 36-32 36S12 80 12 58z', C.blue) + E(44, 58, 32, 7, C.cream) + O(32, 56, 3, C.yellow, 1.4) + O(44, 54, 3, C.orange, 1.4) + O(55, 57, 3, C.yellow, 1.4) +
      '<path d="M66 64c-2 12-8 20-16 24" fill="none" stroke="#3B7CC0" stroke-width="4" stroke-linecap="round"/>' + L('60,20 49,56', 3.4) + E(61, 18, 4, 6, C.grey, 1.8) +
      P('M82 32h26l-4 62H86z', C.orange) + '<path d="M84 46h22l-3 46H87z" fill="#F7B96E"/>' + P('M82 32h26l-4 62H86z', 'none') + shadow(44, 98, 28) + shadow(96, 98, 12),
    teeth: R(10, 26, 66, 10, 5, C.teal) + R(72, 22, 34, 16, 6, C.teal) + R(76, 10, 26, 13, 2, C.white) +
      L('82,11 82,22', 1.4) + L('89,11 89,22', 1.4) + L('96,11 96,22', 1.4) +
      P('M75 11c2-6 8-6 10-1 3-5 9-5 12 0 3-3 7-1 7 2z', C.sky, 1.8) +
      P('M48 54c-12 0-18 9-16 20 2 9 7 14 9 22 1 5 7 5 8 0l3-11c1-3 5-3 6 0l3 11c1 5 7 5 8 0 2-8 7-13 9-22 2-11-4-20-16-20-5 0-7 2-10 2s-5-2-10-2z', C.white, 2.6) +
      '<path d="M44 62c-4 2-6 6-5 11" fill="none" stroke="' + SH + '" stroke-width="4" stroke-linecap="round"/>' +
      star(92, 62, 7, C.yellow, 1.8) + star(24, 86, 5, C.yellow, 1.6) + star(96, 92, 4, C.yellow, 1.4),
    hair: '<g transform="rotate(-28 46 62)">' + R(39, 62, 14, 46, 7, C.purple) + E(46, 38, 20, 26, C.purple) + E(46, 38, 14, 20, C.white, 1.8) +
      O(40, 28, 1.8, K, 0) + O(52, 28, 1.8, K, 0) + O(40, 38, 1.8, K, 0) + O(52, 38, 1.8, K, 0) + O(40, 48, 1.8, K, 0) + O(52, 48, 1.8, K, 0) + O(46, 33, 1.8, K, 0) + O(46, 43, 1.8, K, 0) + '</g>' +
      '<g transform="rotate(22 86 62)">' + R(76, 18, 12, 88, 4, C.orange) +
      [24, 31, 38, 45, 52, 59, 66, 73, 80, 87, 94].map(function (y) { return L('88,' + y + ' 98,' + y, 2.4); }).join('') + '</g>',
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
    go_out: R(34, 12, 60, 94, 2, C.light) + R(40, 18, 48, 88, 0, C.sky, 0) + O(72, 36, 8, C.yellow, 1.8) +
      '<path d="M40 72c14-4 34-4 48 0v34H40z" fill="' + C.green + '"/>' + '<path d="M58 106l3-30h6l3 30z" fill="' + C.tan + '"/>' +
      O(52, 56, 7, C.dgreen, 1.8) + L('52,63 52,74', 2.6) + R(40, 18, 48, 88, 0, 'none') + R(34, 12, 60, 94, 2, 'none') +
      P('M40 18L16 10v104l24-8z', C.brown) + O(22, 62, 2.6, C.yellow, 1.4) + shadow(64, 110, 36),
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
    reading: R(18, 84, 84, 16, 3, C.red) + R(94, 86, 6, 12, 1, C.white, 1.4) +
      R(26, 68, 74, 16, 3, C.blue) + R(92, 70, 6, 12, 1, C.white, 1.4) +
      R(14, 52, 80, 16, 3, C.yellow) + R(86, 54, 6, 12, 1, C.white, 1.4) +
      P('M60 30C50 24 34 22 22 26v22c12-4 28-2 38 4z', C.white) + P('M60 30c10-6 26-8 38-4v22c-12-4-28-2-38 4z', C.white) +
      L('30,34 52,36', 1.6) + L('30,40 52,42', 1.6) + L('68,36 90,34', 1.6) + L('68,42 90,40', 1.6) + shadow(60, 104, 44),
    music: P('M28 76a32 32 0 0 1 64 0', 'none', 5) + R(18, 66, 18, 34, 8, C.purple) + R(84, 66, 18, 34, 8, C.purple) +
      R(24, 72, 8, 22, 4, C.white, 1.6) + R(88, 72, 8, 22, 4, C.white, 1.6) +
      E(40, 34, 7, 5, C.dark) + L('46,34 46,12', 2.6) + P('M46 12c6 2 10 6 10 12', 'none', 2.6) +
      E(70, 30, 7, 5, C.dark) + E(90, 26, 7, 5, C.dark) + L('76,30 76,10', 2.6) + L('96,26 96,6', 2.6) + L('76,10 96,6', 4),
    tv: R(10, 18, 100, 66, 6, C.dark) + R(18, 26, 84, 50, 3, C.sky) + O(44, 46, 8, C.yellow, 1.8) + P('M18 76l26-20 18 12 16-10 24 18z', C.green, 2) + L('50,84 44,100', 2.6) + L('70,84 76,100', 2.6) + L('36,102 84,102', 2.6),
    tablet: R(28, 10, 64, 100, 10, C.dark) + R(34, 20, 52, 78, 3, C.white) + R(40, 28, 12, 12, 3, C.red) + R(56, 28, 12, 12, 3, C.green) + R(72, 28, 8, 12, 3, C.blue) +
      R(40, 46, 12, 12, 3, C.yellow) + R(56, 46, 12, 12, 3, C.purple) + R(72, 46, 8, 12, 3, C.orange) + O(60, 104, 3, C.grey, 1.4),
    tidy: R(18, 62, 84, 42, 4, C.tan) + L('18,74 102,74', 1.8) + R(52, 66, 16, 4, 2, C.brown, 1.4) +
      O(40, 46, 11, C.blue) + P('M40 35v22M29 46h22', 'none', 1.6) + R(58, 30, 18, 18, 3, C.red) + O(67, 39, 3, C.white, 1.4) +
      star(30, 22, 6, C.yellow, 1.6) +
      P('M88 18c12 8 14 24 4 34', 'none', 3) + P('M86 46l6 8 8-6', 'none', 3) + shadow(60, 106, 44),
    park: L('48,30 112,30', 3.4) + L('52,30 44,104', 3) + L('108,30 116,104', 3) + L('70,30 70,80', 1.8) + L('92,30 92,80', 1.8) + R(64, 80, 34, 6, 2, C.red) +
      O(24, 46, 18, C.green) + R(20, 62, 8, 42, 2, C.brown) + O(18, 40, 2.4, C.red, 1.2) + O(30, 50, 2.4, C.red, 1.2) + shadow(60, 106, 52),
    walk: P('M4 108c40-12 72-12 112 0', 'none', 2) + O(96, 34, 12, C.green) + L('96,46 96,96', 4) +
      '<g transform="rotate(-20 30 92)">' + E(30, 92, 6, 10, C.dark, 0) + O(27, 79, 2, C.dark, 0) + O(31, 78, 2, C.dark, 0) + O(35, 80, 2, C.dark, 0) + '</g>' +
      '<g transform="rotate(-20 44 74)">' + E(44, 74, 6, 10, C.dark, 0) + O(41, 61, 2, C.dark, 0) + O(45, 60, 2, C.dark, 0) + O(49, 62, 2, C.dark, 0) + '</g>' +
      '<g transform="rotate(-20 52 50)">' + E(52, 50, 6, 10, C.dark, 0) + O(49, 37, 2, C.dark, 0) + O(53, 36, 2, C.dark, 0) + O(57, 38, 2, C.dark, 0) + '</g>' +
      '<g transform="rotate(-20 68 32)">' + E(68, 32, 6, 10, C.dark, 0) + O(65, 19, 2, C.dark, 0) + O(69, 18, 2, C.dark, 0) + O(73, 20, 2, C.dark, 0) + '</g>',
    swimming: O(40, 58, 18, C.red) + O(40, 58, 8, C.white) +
      '<path d="M40 40v10M40 66v10M22 58h10M48 58h10" stroke="#FFFFFF" stroke-width="5"/>' + O(40, 58, 18, 'none') + O(40, 58, 8, 'none') +
      P('M8 64c10-6 20-6 30 0s20 6 30 0 20-6 30 0 14 4 18 2v40H8z', C.sky) + O(26, 86, 2.4, C.white, 1.4) + O(58, 92, 2.4, C.white, 1.4) +
      P('M80 74V30c0-8 10-8 10 0', 'none', 3) + P('M96 74V30c0-8 10-8 10 0', 'none', 3) + L('80,44 96,44', 2.4) + L('80,58 96,58', 2.4) +
      P('M8 64c10-6 20-6 30 0s20 6 30 0 20-6 30 0 14 4 18 2', 'none', 2.3),
    shop: P('M14 28h92v14H14z', C.red) + L('30,28 30,42', 1.8) + L('46,28 46,42', 1.8) + L('62,28 62,42', 1.8) + L('78,28 78,42', 1.8) + L('94,28 94,42', 1.8) +
      P('M24 54h74l-8 32H32z', C.sky) + L('10,48 22,48 32,86 90,86', 2.6) + O(40, 98, 6, C.grey) + O(84, 98, 6, C.grey) + O(48, 50, 8, C.orange, 2) + R(60, 40, 14, 18, 2, C.green),
    doctor: P('M44 50v-8a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v8', 'none', 3.6) + R(14, 50, 92, 54, 10, '#5A5A5A') +
      R(44, 60, 32, 34, 5, C.white) + P('M55 64h10v10h10v10H65v10H55V84H45V74h10z', C.red, 1.6) +
      L('14,66 44,66', 1.6) + L('76,66 106,66', 1.6) + shadow(60, 108, 46),
    bath: head(40, 44, 14) + limb('28,62 18,52') + P('M6 58h108v10c0 18-14 30-34 30H40C20 98 6 86 6 68z', C.white) + E(60, 58, 54, 6, C.sky) +
      bubble(64, 52, 7) + bubble(78, 48, 9) + bubble(94, 53, 6) + E(24, 54, 8, 5, C.yellow) + O(20, 47, 5, C.yellow, 2) + L('28,98 24,108', 2.6) + L('92,98 96,108', 2.6),
    pyjamas: L('14,14 106,14', 2.6) + tshirt(38, 22, 1.05, C.purple) + star(38, 44, 5, C.yellow, 1.6) + R(64, 22, 36, 14, 2, C.purple) + P('M64 36h36l-2 62H84l-2-44-2 44H66z', C.purple) + star(90, 60, 4, C.yellow, 1.4) + star(72, 80, 4, C.yellow, 1.4),
    story: P('M60 30C46 22 26 20 10 26v62c16-6 36-4 50 4z', C.white) + P('M60 30c14-8 34-10 50-4v62c-16-6-36-4-50 4z', C.white) +
      O(34, 46, 8, C.yellow, 1.8) + P('M18 76l14-12 12 8 10-6v14q-18-6-36 2z', C.green, 1.8) + L('70,44 100,42', 1.8) + L('70,54 100,52', 1.8) + L('70,64 100,62', 1.8) + L('70,74 92,73', 1.8),
    cuddle: P('M54 98C30 80 14 66 14 48c0-12 9-20 20-20 8 0 14 4 20 12 6-8 12-12 20-12 11 0 20 8 20 20 0 18-16 32-40 50z', C.pink) +
      '<path d="M26 46c0-6 4-10 9-10" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>' +
      P('M88 104c-12-9-20-16-20-25 0-6 4-10 10-10 4 0 7 2 10 6 3-4 6-6 10-6 6 0 10 4 10 10 0 9-8 16-20 25z', C.red),
    sleep: R(8, 46, 12, 56, 3, C.brown) + R(100, 64, 12, 38, 3, C.brown) + R(20, 72, 80, 16, 3, C.white) + E(36, 66, 14, 8, C.white) + head(36, 58, 9) +
      P('M46 64h54v24H40c0-12 2-20 6-24z', C.blue) + P('M46 64h54v6H46z', '#7DB3E8', 1.6) + P('M86 10a14 14 0 1 0 14 20a11 11 0 1 1-14-20z', C.yellow, 2) +
      '<text x="56" y="38" font-family="Andika, sans-serif" font-weight="700" font-size="15" fill="' + K + '">z z</text>',
    wait: R(30, 12, 60, 9, 3, C.brown) + R(30, 99, 60, 9, 3, C.brown) + L('36,21 36,99', 3) + L('84,21 84,99', 3) +
      P('M42 21h36c0 18-12 27-16 39 4 12 16 21 16 39H42c0-18 12-27 16-39-4-12-16-21-16-39z', C.white) +
      P('M48 32h24c-2 8-8 14-12 20-4-6-10-12-12-20z', C.tan, 1.6) + L('60,56 60,84', 2) + P('M46 98c4-9 9-13 14-14 5 1 10 5 14 14z', C.tan, 1.6),
    change: R(8, 20, 44, 36, 4, C.white) + O(22, 34, 6, C.yellow, 1.6) + P('M12 52l12-8 8 4 16-10v14z', C.green, 1.6) + R(68, 64, 44, 36, 4, C.white) + R(80, 74, 20, 18, 3, C.red, 1.6) +
      P('M66 32c18 0 28 8 30 24', 'none', 3.4) + P('M90 50l6 8 6-8', 'none', 3.4) + P('M54 88c-18 0-28-8-30-24', 'none', 3.4) + P('M30 70l-6-8-6 8', 'none', 3.4),
    star: star(60, 60, 50, C.yellow, 2.6)
  };
})();
