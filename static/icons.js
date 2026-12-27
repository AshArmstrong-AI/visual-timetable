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


  /* ---- helpers for the larger picture set ---- */
  /* A big blank face for feelings: eyes and mouth only, same soft shading. */
  function face(feat, x, y, r) {
    x = x || 60; y = y || 62; r = r || 42;
    return head(x, y, r) + feat;
  }
  function dot(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 4) + '" fill="' + K + '"/>'; }
  function line(d, w, col) { return '<path d="' + d + '" fill="none" stroke="' + (col || K) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function cheeks() { return '<circle cx="36" cy="74" r="6" fill="' + C.pink + '" fill-opacity="0.6"/><circle cx="84" cy="74" r="6" fill="' + C.pink + '" fill-opacity="0.6"/>'; }
  /* Hair drawn round a blank head at x,y radius r. kind: long, short, bun, curly, pig. */
  function hairBack(x, y, r, kind, col) {
    if (kind === 'long') return P('M' + (x - r - 3) + ' ' + (y + r + 6) + 'V' + y + 'a' + (r + 3) + ' ' + (r + 3) + ' 0 0 1 ' + (2 * r + 6) + ' 0V' + (y + r + 6) + 'z', col, 1.8);
    if (kind === 'bun') return O(x, y - r - 2, r * 0.45, col, 1.8);
    if (kind === 'pig') return O(x - r - 3, y - 2, r * 0.4, col, 1.8) + O(x + r + 3, y - 2, r * 0.4, col, 1.8);
    return '';
  }
  function hairFront(x, y, r, kind, col) {
    if (!kind || kind === 'none') return '';
    if (kind === 'curly') return [-0.8, -0.4, 0, 0.4, 0.8].map(function (k) { return O(x + k * r, y - r * 0.8 + Math.abs(k) * r * 0.35, r * 0.32, col, 1.6); }).join('');
    return P('M' + (x - r - 0.5) + ' ' + (y - 1) + 'a' + (r + 0.5) + ' ' + (r + 0.5) + ' 0 0 1 ' + (2 * r + 1) + ' 0c-' + r * 0.5 + '-' + r * 0.35 + '-' + r * 1.2 + '-' + r * 0.45 + '-' + r * 1.6 + '-' + r * 0.2 + 'c-' + r * 0.2 + ' ' + r * 0.15 + '-' + r * 0.35 + ' ' + r * 0.3 + '-' + r * 0.4 + ' ' + r * 0.2 + 'z', col, 1.8);
  }
  /* A person: blank-head figure with hair and coloured clothes. o = {r, body, a, g, hair, hc, top, skirt, legs} */
  function person(x, y, o) {
    o = o || {}; var r = o.r || 10, len = o.body || 24, top = y + r - 1, out = hairBack(x, y, r, o.hair, o.hc || C.brown);
    out += fig(x, y, o.a || [[-10, 18], [10, 18]], o.g === null ? null : (o.g || [[-3, 22], [3, 22]]), { r: r, body: len });
    if (o.top) out += P('M' + (x - 9) + ' ' + (top + 8) + 'a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8v' + (len * 0.45) + 'H' + (x - 9) + 'z', o.top, 1.8);
    if (o.skirt) out += P('M' + (x - 9) + ' ' + (top + len * 0.5) + 'h18l5 ' + (len * 0.55) + 'H' + (x - 14) + 'z', o.skirt, 1.8);
    return out + head(x, y, r) + hairFront(x, y, r, o.hair, o.hc || C.brown);
  }
  function big(svg, k, cx, cy) { cx = cx || 60; cy = cy || 60; return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + k + ') translate(-' + cx + ' -' + cy + ')">' + svg + '</g>'; }
  function balloon(x, y, col) { return line('M' + x + ' ' + (y + 15) + 'q-4 12 2 24', 1.6) + E(x, y, 11, 14, col) + P('M' + (x - 3) + ' ' + (y + 16) + 'h6l-3-3z', col, 1.4) + '<ellipse cx="' + (x - 4) + '" cy="' + (y - 5) + '" rx="3" ry="4.5" fill="#fff" fill-opacity="0.6"/>'; }
  function tree(x, y, s) { s = s || 1; return R(x - 4 * s, y, 8 * s, 30 * s, 2, C.brown) + O(x, y - 6 * s, 18 * s, C.green) + O(x - 10 * s, y + 2 * s, 11 * s, C.green) + O(x + 10 * s, y + 2 * s, 11 * s, C.green) + '<circle cx="' + x + '" cy="' + (y - 4 * s) + '" r="' + 14 * s + '" fill="' + C.green + '"/>'; }
  function cup(x, y, col, fill) { return P('M' + x + ' ' + y + 'h30l-4 40h-22z', col || C.white) + (fill ? P('M' + (x + 2) + ' ' + (y + 12) + 'h26l-3 26h-20z', fill, 0) + P('M' + x + ' ' + y + 'h30l-4 40h-22z', 'none') : ''); }
  function wheel(x, y, r) { return O(x, y, r, C.dark) + O(x, y, r * 0.4, C.grey, 1.6); }
  function sun(x, y, r) { var o = ''; for (var i = 0; i < 8; i++) { var t = Math.PI / 4 * i; o += line('M' + (x + Math.cos(t) * (r + 4)).toFixed(1) + ' ' + (y + Math.sin(t) * (r + 4)).toFixed(1) + 'L' + (x + Math.cos(t) * (r + 10)).toFixed(1) + ' ' + (y + Math.sin(t) * (r + 10)).toFixed(1), 2.6, '#E0A92E'); } return o + O(x, y, r, C.yellow, 2); }
  function tick(x, y, s, col) { return line('M' + (x - 12 * s) + ' ' + y + 'l' + 9 * s + ' ' + 10 * s + 'l' + 18 * s + '-' + 22 * s, 9 * s, K) + line('M' + (x - 12 * s) + ' ' + y + 'l' + 9 * s + ' ' + 10 * s + 'l' + 18 * s + '-' + 22 * s, 5 * s, col || C.green); }
  function cross(x, y, s, col) { var d = 'M' + (x - 14 * s) + ' ' + (y - 14 * s) + 'l' + 28 * s + ' ' + 28 * s + 'M' + (x + 14 * s) + ' ' + (y - 14 * s) + 'l-' + 28 * s + ' ' + 28 * s; return line(d, 11 * s, K) + line(d, 6.5 * s, col || C.red); }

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
    playground: L('8,106 24,36', 3) + L('56,106 40,36', 3) + L('24,36 40,36', 3) + L('28,37 26,82', 1.8) + L('38,37 40,82', 1.8) + R(20, 80, 26, 6, 2.5, C.yellow) +
      P('M72 58C58 66 58 98 38 103l2 7c30-4 28-38 36-44z', C.red) + L('72,58 72,108', 3.4) + L('108,58 108,108', 3.4) + [72, 84, 96].map(function (y) { return L('90,' + y + ' 108,' + y, 2.4); }).join('') + L('90,60 90,108', 2.4) +
      fig(90, 34, [[-13, 6, -15, 12], [13, 6, 15, 12]], null, { r: 9, body: 20 }) + R(68, 56, 44, 8, 3, C.blue) + L('72,58 72,20', 3) + L('108,58 108,20', 3) + P('M64 22L90 4l26 18z', C.green) + shadow(60, 112, 54),
    trampoline_park: R(6, 30, 108, 52, 4, C.purple) + R(6, 30, 27, 52, 4, C.teal) + R(87, 30, 27, 52, 4, C.orange) + L('60,30 60,82', 1.8) +
      P('M20 80h80l16 28H4z', C.blue) + P('M27 85h28l-3 18H18z', C.dark, 1.8) + P('M65 85h28l9 18H68z', C.dark, 1.8) +
      fig(36, 34, [[-12, -6, -17, -15], [12, -6, 17, -15]], [[-7, 7, -11, 15], [7, 7, 11, 15]], { r: 10, body: 20 }) +
      fig(84, 18, [[-12, -6, -17, -15], [12, -6, 17, -15]], [[-11, 5, -5, 14], [11, 5, 5, 14]], { r: 10, body: 20 }) +
      line('M70 60q-4 6-2 12M98 60q4 6 2 12', 2.2, C.white) + shadow(60, 112, 56),
    scooter_park: P('M4 108V52h14c2 26 12 40 30 42h24c18-2 28-16 30-42h14v56z', C.orange) + P('M18 52c2 26 12 40 30 42h24c18-2 28-16 30-42', 'none', 3.4) + L('4,52 18,52', 3.4) + L('102,52 116,52', 3.4) + L('10,52 10,34', 2.4) + L('110,52 110,34', 2.4) + L('4,36 14,36', 2.4) + L('106,36 116,36', 2.4) +
      line('M76 80L69 40', 3.6) + line('M61 42h14', 4) + fig(52, 26, [[8, 8, 17, 6], [8, 6, 20, 4]], [[-2, 10, -3, 21], [5, 9, 5, 21]], { r: 11, body: 22 }) + P('M40 25a12 12 0 0 1 24 0z', C.blue) + L('38,25 67,25', 2.6) +
      R(42, 78, 36, 5, 2.5, C.red) + O(46, 88, 5, C.white, 2.4) + O(76, 88, 5, C.white, 2.4) + line('M30 40h-8M28 50h-6', 2.4, C.grey) + shadow(60, 112, 56),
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


    /* ---- Morning and self care ---- */
    wake_up: R(6, 48, 10, 58, 3, C.brown) + R(104, 70, 10, 36, 3, C.brown) + R(16, 82, 88, 14, 3, C.white) + L('22,96 22,108', 3) + L('98,96 98,108', 3) +
      fig(42, 42, [[-10, -10, -16, -24], [10, -10, 16, -24]], null, { r: 11, body: 22 }) + P('M24 70h80v14H22z', C.yellow) + P('M24 70q40-8 80 0', 'none', 1.8) + sun(94, 24, 10),
    coat: P('M48 14h24l20 10 10 60-14 4-4-40v54H36V48l-4 40-14-4 10-60z', C.blue) + P('M48 14c0 10 4 16 12 16s12-6 12-16', C.blue) + L('60,30 60,102', 1.8) +
      O(66, 44, 2.4, C.yellow, 1.4) + O(66, 60, 2.4, C.yellow, 1.4) + O(66, 76, 2.4, C.yellow, 1.4) + R(40, 70, 14, 12, 3, '#3B7CC0', 1.6) + shadow(60, 108, 30),
    shower: P('M18 108V20a10 10 0 0 1 10-10h40', 'none', 4) + P('M64 4h20l6 14H58z', C.grey) +
      '<path d="M62 24l-6 16M70 24l-2 18M78 24l2 18M86 24l6 16" stroke="' + C.blue + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 5"/>' +
      fig(74, 62, [[-12, -14, -8, -26], [12, -14, 8, -26]], [[-4, 30], [4, 30]], { r: 12, body: 26 }) + bubble(52, 74, 5) + bubble(96, 70, 4) + bubble(92, 86, 3) + P('M30 108h88', 'none', 2),
    wash_face: head(60, 56, 32) + '<path d="M60 20v10M44 26l3 8M76 26l-3 8" stroke="' + C.blue + '" stroke-width="3" stroke-linecap="round"/>' +
      '<g transform="rotate(20 30 74)">' + R(18, 56, 22, 34, 10, C.white) + '</g><g transform="rotate(-20 90 74)">' + R(80, 56, 22, 34, 10, C.white) + '</g>' +
      bubble(42, 92, 5) + bubble(76, 96, 6) + bubble(60, 100, 4) + P('M92 100c0 6-3 9-6 9s-6-3-6-9c0-4 6-10 6-10s6 6 6 10z', C.sky, 1.6),
    medicine: R(24, 22, 20, 10, 2, C.white) + P('M22 32h24v8c8 4 10 10 10 16v40c0 6-4 10-10 10H22c-6 0-10-4-10-10V56c0-6 2-12 10-16z', '#B5523F') +
      R(14, 60, 40, 26, 3, C.white, 1.8) + P('M31 64h6v7h7v6h-7v7h-6v-7h-7v-6h7z', C.red, 1.4) +
      E(86, 82, 14, 8, C.white) + E(86, 81, 9, 4, '#E58878', 1.4) + L('72,84 104,40', 3.4) + L('96,52 110,32', 6) + shadow(40, 108, 26) + shadow(86, 94, 16),
    blow_nose: P('M16 58h88v42c0 4-2 6-6 6H22c-4 0-6-2-6-6z', C.teal) + P('M16 58l8-14h72l8 14', C.teal) + E(60, 58, 16, 4, '#2F8C84', 1.6) +
      P('M46 58c-4-14 2-30 16-40 6 10 10 20 6 30 6-4 10-2 14 2-6 2-12 6-14 8z', C.white) + L('30,76 90,76', 1.4) + shadow(60, 110, 44),
    sun_cream: '<g transform="rotate(-18 56 66)">' + R(36, 28, 40, 70, 8, C.orange) + R(48, 14, 16, 16, 3, C.white) + R(44, 98, 24, 8, 2, C.white) + sun(56, 60, 9) + '</g>' + sun(96, 24, 8) + bubble(92, 84, 4) + bubble(100, 96, 3),
    haircut: '<g transform="rotate(-30 50 58)">' + O(34, 86, 10, C.white, 3) + O(56, 86, 10, C.white, 3) + P('M38 78L58 20l4 2-14 58zM52 78L40 20l-4 2 8 58z', C.grey, 2) + O(47, 62, 2.4, K, 0) + '</g>' +
      '<g transform="rotate(20 88 62)">' + R(80, 16, 14, 92, 3, C.purple) + [22, 30, 38, 46, 54, 62, 70, 78, 86, 94, 102].map(function (y) { return L('94,' + y + ' 104,' + y, 2.2); }).join('') + '</g>',
    potty: P('M22 56h76l-6 36c-2 8-8 12-16 12H44c-8 0-14-4-16-12z', C.sky) + E(60, 56, 38, 8, C.white) + E(60, 56, 28, 5, C.light, 1.6) + P('M94 50c10-4 16 2 14 8l-12 4', C.sky) + shadow(60, 108, 34),

    /* ---- Food ---- */
    lunch: O(46, 68, 36, C.white) + O(46, 68, 27, C.light, 1.6) + P('M24 74l18-28 16 34z', C.cream, 2) + P('M24 74l34 6-3 5-33-6z', C.green, 1.6) + P('M24 74l18-28', 'none', 3) +
      P('M92 44c-8-6-20-4-20 8 0 10 6 16 12 16 2 0 3-1 4-1s2 1 4 1c6 0 12-6 12-16 0-12-12-14-20-8z', C.red) + line('M92 44q0-6 4-8', 2.4) + P('M94 40q8-6 12 0-8 4-12 0z', C.green, 1.6) + cup(78, 74, C.sky).replace('h30l-4 40h-22z', 'h22l-3 30h-16z') + shadow(46, 106, 34),
    drink: cup(42, 38, C.white, C.orange) + line('M66 46l12-34h10', 4, C.red) + shadow(57, 82, 18).replace('cy="82"', 'cy="82"') + E(57, 80, 14, 3, '#000', 0).replace('fill="#000"', 'fill="#000" fill-opacity="0.07"'),
    water: cup(44, 30, C.white, C.sky) + P('M52 50c0 4 2 6 4 6', 'none', 1.6) + P('M96 30c0 10-6 14-12 14s-12-4-12-14c0-8 12-22 12-22s12 14 12 22z', C.sky) + O(80, 30, 3, C.white, 0) + shadow(59, 74, 18),
    milk: P('M24 34l8-14h28l8 14v66H24z', C.white) + P('M24 34h44v18H24z', C.blue, 2) + P('M32 20l8-12h12l8 12', C.blue) + P('M36 70c0-6 4-10 10-10s10 4 10 10-4 10-10 10-10-4-10-10z', C.light, 1.6) +
      cup(76, 54, C.white).replace('h30l-4 40h-22z', 'h26l-4 46h-18z') + shadow(46, 104, 26) + shadow(89, 104, 14),
    fruit: P('M20 40c6 32 30 52 70 52 2-6-2-8-6-8-30-2-50-18-56-46z', C.yellow) + R(16, 34, 8, 8, 2, C.brown, 1.8) +
      O(44, 74, 20, C.orange) + O(40, 68, 2, '#fff', 0) + L('44,54 46,50', 2.4) +
      P('M84 56c-10-8-26-6-26 10 0 14 8 22 16 22 3 0 4-1 6-1s3 1 6 1c8 0 16-8 16-22 0-16-16-18-24-10z', C.red) + line('M84 56q0-8 5-10', 2.4) + P('M86 50q10-8 16 0-10 6-16 0z', C.green, 1.6) + shadow(60, 104, 46),
    sandwich: P('M12 84L60 24l48 60z', C.cream, 2.6) + P('M18 84L60 32l42 52', 'none', 0) + P('M12 84h96v8H12z', C.green, 2) + P('M12 92h96v4c-4 4-10 2-14 0-6 4-12 0-16 0s-10 4-16 0-10 4-16 0-12 2-18 0-10 2-16 0z', C.red, 2) + P('M12 98h96l-48-60z', 'none', 0) + P('M12 96h96v8H12z', C.cream, 2.6) + shadow(60, 108, 48),
    cooking: line('M44 22q-6 -8 0 -14M60 22q-6-8 0-14M76 22q-6-8 0-14', 2.6, C.grey) + R(18, 34, 84, 50, 10, C.grey) + R(10, 40, 12, 8, 3, C.dark) + R(98, 40, 12, 8, 3, C.dark) + E(60, 36, 42, 6, '#F7B96E') +
      L('68,34 90,4', 4) + E(64, 40, 5, 3, C.brown) + R(12, 88, 96, 16, 4, C.dark) + O(40, 96, 5, C.red, 1.6) + O(80, 96, 5, C.red, 1.6),
    set_table: O(60, 66, 30, C.white) + O(60, 66, 21, C.light, 1.6) + L('16,40 16,100', 3) + L('11,40 11,56 21,56 21,40', 2) + P('M104 40c-8 6-8 24 0 30v30', 'none', 3) + cup(84, 6, C.sky).replace('h30l-4 40h-22z', 'h18l-3 22h-12z') + R(4, 32, 112, 76, 6, 'none', 0),
    yoghurt: P('M30 44h60l-8 56H38z', C.white) + P('M30 44h60l-2 14H32z', C.pink, 2) + E(60, 44, 30, 6, C.light) + R(62, 6, 8, 48, 4, C.grey, 2).replace('rx="4"', 'rx="4" transform="rotate(20 66 30)"') + E(68, 66, 10, 6, C.pink, 1.4).replace('stroke', 'opacity="0" stroke') + O(48, 74, 5, C.red, 1.6) + O(70, 84, 4, C.red, 1.6) + shadow(60, 104, 26),
    ice_cream: P('M42 54h36l-18 56z', '#E3B072') + line('M46 64l22 20M52 58l22 20M74 64L52 84M68 58L46 78', 1.6, '#B07A3E') + O(50, 44, 15, C.pink) + O(70, 44, 15, C.cream) + O(60, 28, 15, '#8C5A3C') + O(62, 14, 5, C.red, 1.8) + line('M62 9q2-6 6-6', 2),


    /* ---- School ---- */
    work_time: R(10, 64, 100, 10, 3, C.tan) + L('20,74 20,106', 3) + L('100,74 100,106', 3) + '<g transform="rotate(-6 50 50)">' + R(30, 30, 44, 34, 2, C.white) + '</g>' +
      line('M38 42h24M38 50h28M38 58h18', 2, C.grey) + '<g transform="rotate(35 86 40)">' + R(82, 10, 9, 46, 2, C.yellow) + P('M82 56h9l-4.5 10z', C.tan, 1.8) + R(82, 6, 9, 6, 2, C.pink, 1.8) + '</g>',
    playtime: fig(40, 24, [[-14, -6, -20, -18], [14, 6, 20, 12]], [[-10, 14, -20, 28], [8, 14, 14, 30]], { r: 11 }) + O(92, 30, 12, C.red) + P('M80 30q12-8 24 0M92 18v24', 'none', 1.8) + line('M68 34l8-4M70 44l8 0', 2.2, C.grey) + shadow(44, 108, 26),
    pe: R(14, 92, 40, 12, 5, C.blue) + fig(62, 18, [[-16, -8, -24, -20], [16, -8, 24, -20]], [[-12, 18, -20, 36], [12, 18, 20, 36]], { r: 11 }) + P('M88 104l10-30 10 30z', C.orange) + L('92,92 104,92', 2) + O(22, 80, 10, C.yellow),
    circle_time: E(60, 76, 50, 28, C.red) + E(60, 76, 34, 18, '#F07A62', 1.8) +
      [[24, 56], [48, 46], [72, 46], [96, 56], [30, 88], [60, 96], [90, 88]].map(function (p, i) { return R(p[0] - 7, p[1] - 2, 14, 16, 6, C.white) + head(p[0], p[1] - 8, 7); }).join(''),
    lunchbox: P('M40 34v-8a6 6 0 0 1 6-6h28a6 6 0 0 1 6 6v8', 'none', 3.6) + R(12, 34, 96, 66, 10, C.green) + R(12, 34, 96, 20, 10, '#8FD196') + R(12, 44, 96, 10, 0, '#8FD196', 0) + L('12,54 108,54', 2.3) + R(52, 48, 16, 12, 3, C.yellow, 1.8) + shadow(60, 106, 46),
    register: R(22, 12, 76, 96, 6, C.brown) + R(30, 22, 60, 80, 2, C.white) + R(46, 6, 28, 14, 4, C.grey) +
      [36, 54, 72, 90].map(function (y) { return R(36, y - 6, 10, 10, 2, C.white, 1.6) + line('M52 ' + y + 'h30', 2.2, C.grey); }).join('') + tick(41, y = 30, 0.35) + tick(41, 48, 0.35) + tick(41, 66, 0.35),
    assembly: R(34, 8, 52, 26, 3, C.sky) + fig(60, 40, [[-12, 14], [12, 14]], null, { r: 7, body: 14 }) +
      [[18, 80], [42, 80], [66, 80], [90, 80], [30, 102], [54, 102], [78, 102], [102, 102]].map(function (p) { return R(p[0] - 8, p[1] - 2, 16, 14, 6, C.white) + head(p[0], p[1] - 8, 7); }).join(''),
    arts_crafts: R(8, 16, 64, 50, 2, C.sky) + P('M8 66l20-24 14 12 12-10 18 22z', C.green, 2) + O(56, 30, 7, C.yellow, 1.8) +
      '<g transform="rotate(30 86 70)">' + O(78, 96, 8, C.red, 3) + O(96, 96, 8, C.red, 3) + P('M80 88l14-40 3 1-10 39zM94 88L84 48l-3 1 6 39z', C.grey, 2) + '</g>' +
      R(16, 76, 16, 32, 3, C.purple) + R(18, 70, 12, 8, 2, C.white) + O(48, 94, 10, C.orange) + O(48, 94, 4, C.white, 1.4),
    computer: R(16, 12, 88, 60, 6, C.dark) + R(22, 18, 76, 46, 2, C.sky) + O(42, 36, 7, C.yellow, 1.8) + P('M22 64l20-16 14 10 14-8 28 14z', C.green, 1.8) + R(52, 72, 16, 10, 0, C.grey) + R(36, 82, 48, 6, 2, C.grey) +
      R(12, 94, 76, 14, 3, C.light) + [18, 28, 38, 48, 58, 68, 78].map(function (x) { return R(x, 98, 6, 5, 1, C.white, 1.2); }).join('') + E(102, 100, 7, 9, C.light),
    group_work: R(18, 60, 84, 14, 5, C.tan) + L('30,74 30,104', 3) + L('90,74 90,104', 3) +
      fig(24, 34, [[8, 18], [14, 20]], null, { r: 9, body: 20 }) + fig(60, 28, [[-10, 24], [10, 24]], null, { r: 9, body: 20 }) + fig(96, 34, [[-14, 20], [-8, 18]], null, { r: 9, body: 20 }) +
      R(46, 54, 14, 10, 1, C.white, 1.6) + R(64, 56, 12, 9, 1, C.yellow, 1.6),
    uniform: P('M44 14h32l22 12 10 44-14 4-6-28v58H32V46l-6 28-14-4 10-44z', '#2E5E9E') + P('M48 14l12 16 12-16', C.white, 2) + R(64, 40, 12, 14, 3, C.yellow, 1.8) + L('32,92 88,92', 1.8) + shadow(60, 108, 30),
    home_time: P('M50 46L80 24l30 22v56H50z', C.tan) + P('M44 50L80 22l36 28', 'none', 3) + R(72, 74, 16, 28, 2, C.teal) + window_(58, 54, 14, 12) + window_(90, 54, 14, 12) +
      P('M8 76h26v-10l16 16-16 16v-10H8z', C.green) + shadow(80, 106, 32),

    /* ---- Support ---- */
    finished: O(60, 60, 46, C.green) + O(60, 60, 46, 'none') + line('M36 60l16 18 32-36', 10, '#fff'),
    help: fig(60, 34, [[-14, 22], [10, -14, 14, -30]], [[-4, 30], [4, 30]], { r: 12, body: 30 }) + R(64, 0, 0, 0, 0, 'none', 0) + P('M68 6c-4 0-6 3-6 6v4h12v-4c0-3-2-6-6-6z', C.white, 0) + shadow(60, 110, 20) + star(94, 22, 8, C.yellow, 1.8),
    stop: P('M42 10h36l26 26v36l-26 26H42L16 72V36z', C.red) + P('M42 10h36l26 26v36l-26 26H42L16 72V36z', 'none', 2.6) +
      '<g transform="translate(0 4)">' + R(44, 30, 8, 30, 4, C.white) + R(52, 24, 8, 34, 4, C.white) + R(60, 26, 8, 32, 4, C.white) + R(68, 32, 8, 28, 4, C.white) + R(44, 50, 32, 30, 10, C.white) + '</g>' + shadow(60, 110, 26),
    yes: O(60, 60, 46, C.white) + tick(64, 64, 2.1),
    no: O(60, 60, 46, C.white) + cross(60, 60, 1.6),
    quiet: head(60, 54, 38) + E(60, 72, 14, 5, '#E58878', 1.8) + R(56, 58, 8, 36, 4, C.white) + E(60, 100, 13, 10, C.white) + '<text x="88" y="30" font-family="Andika, sans-serif" font-weight="700" font-size="20" fill="' + K + '">sh</text>',
    ear_defenders: head(60, 64, 34) + P('M24 60a36 36 0 0 1 72 0', 'none', 6) + P('M24 60a36 36 0 0 1 72 0', 'none', 0) +
      '<path d="M24 60a36 36 0 0 1 72 0" fill="none" stroke="' + C.red + '" stroke-width="3"/>' + R(14, 50, 20, 32, 9, C.red) + R(86, 50, 20, 32, 9, C.red) + R(18, 56, 12, 20, 5, '#F07A62', 1.6) + R(90, 56, 12, 20, 5, '#F07A62', 1.6),
    deep_breaths: head(48, 60, 36) + O(62, 72, 5, C.dark, 1.6) + '<path d="M90 52c8 0 12 4 18 0M92 66c10 0 14 4 22 0M90 80c8 0 12 4 18 0" fill="none" stroke="' + C.blue + '" stroke-width="3.4" stroke-linecap="round"/>' + line('M36 54q6-4 10 0M54 54q6-4 10 0', 2.6),
    sit_down: R(52, 56, 40, 8, 2, C.brown) + L('56,64 56,104', 3) + L('88,64 88,104', 3) + L('88,56 88,14', 3) + R(84, 16, 8, 30, 2, C.brown) +
      fig(64, 18, [[-6, 14, 4, 26], [10, 22]], [[-14, 2, -16, 26], [-8, 2, -10, 26]], { r: 11, body: 28 }) + shadow(70, 108, 30),
    look: P('M8 60c20-28 84-28 104 0-20 28-84 28-104 0z', C.white) + O(60, 60, 20, C.blue) + O(60, 60, 9, C.dark, 0) + O(54, 54, 4, '#fff', 0) + P('M8 60c20-28 84-28 104 0', 'none', 3.4) + line('M30 30l-6-8M60 22v-10M90 30l6-8', 3),
    listen: P('M70 20c-24 0-38 16-38 36 0 14 8 20 12 28 4 10 2 20 14 24 10 2 16-6 16-14', C.white, 3) + P('M58 44c0-8 6-12 12-12s12 4 12 12-8 10-8 18', 'none', 2.6) +
      '<path d="M94 40q8 20 0 40M104 30q14 30 0 60" fill="none" stroke="' + C.blue + '" stroke-width="3.2" stroke-linecap="round"/>',
    more: R(14, 40, 40, 40, 6, C.white) + O(34, 60, 10, C.orange) + R(66, 26, 40, 40, 6, C.white) + R(70, 54, 40, 40, 6, C.white) + O(86, 46, 10, C.orange) + O(90, 74, 10, C.orange) + O(76, 82, 2, K, 0).replace('fill="#3F3F3F"', 'opacity="0"') + P('M48 96h24M60 84v24', 'none', 5),
    choose: R(8, 22, 44, 52, 6, C.white) + O(30, 46, 12, C.red) + R(68, 22, 44, 52, 6, C.white) + R(78, 34, 24, 24, 4, C.blue) +
      P('M54 118V94c0-4 6-4 6 0V80c0-5 8-5 8 0v-2c0-5 8-5 8 0v2c0-5 8-5 8 0v18c0 8-6 14-12 20z', C.white).replace('M54 118', 'M58 118') + '<text x="52" y="16" font-family="Andika, sans-serif" font-weight="700" font-size="18" fill="' + K + '">?</text>',
    quiet_space: P('M6 104L60 14l54 90z', C.teal) + P('M60 14L36 104h48z', '#7FD0C6') + P('M60 14L44 104h32z', '#2F8C84', 1.8) + R(48, 80, 24, 24, 0, C.light, 0) + P('M60 14l-14 90h28z', 'none', 1.8) + O(60, 90, 8, C.yellow, 1.6) + star(26, 20, 6, C.yellow, 1.6) + shadow(60, 108, 54),
    sensory_break: E(50, 86, 42, 22, C.purple) + E(50, 74, 30, 14, '#B7A2E6') + line('M24 80q26 14 52 0', 1.8, '#7A5FBF') + '<g transform="rotate(20 96 36)">' + O(96, 36, 7, C.yellow, 1.8) + O(96, 18, 8, C.red) + O(112, 44, 8, C.blue) + O(80, 44, 8, C.green) + '</g>' + shadow(50, 108, 40),
    line_up: [[22, 'C.red'], [46, 'C.blue'], [70, 'C.green'], [94, 'C.orange']].map(function (p) { return fig(p[0], 34, [[-8, 22], [8, 22]], [[-3, 30], [3, 30]], { r: 9, body: 28 }); }).join('') + line('M10 108h100', 2),
    share: fig(24, 30, [[10, 14, 26, 18], [6, 22]], [[-3, 34], [3, 34]], { r: 11, body: 30 }) + fig(96, 30, [[-10, 14, -26, 18], [-6, 22]], [[-3, 34], [3, 34]], { r: 11, body: 30 }) + R(48, 44, 24, 24, 4, C.red) + P('M60 44v24M48 56h24', 'none', 2) + P('M54 44c-4-8 2-12 6 0 4-12 10-8 6 0', C.yellow, 1.6) + shadow(60, 110, 50),


    /* ---- Play ---- */
    blocks: R(20, 76, 28, 28, 3, C.red) + R(48, 76, 28, 28, 3, C.blue) + R(76, 76, 28, 28, 3, C.green) + R(34, 48, 28, 28, 3, C.yellow) + R(62, 48, 28, 28, 3, C.purple) + R(48, 20, 28, 28, 3, C.orange) +
      '<text x="62" y="41" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="18" fill="#fff">A</text><text x="34" y="97" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="18" fill="#fff">B</text><text x="90" y="97" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="18" fill="#fff">C</text>' + shadow(62, 106, 46),
    painting: L('30,104 46,14', 3.4) + L('90,104 74,14', 3.4) + L('60,14 60,104', 3) + R(26, 18, 68, 56, 2, C.white) + P('M30 66c10-16 20-20 30-10s20 4 30-12', 'none', 4).replace('stroke="#3F3F3F"', 'stroke="' + C.blue + '"') + O(44, 36, 8, C.yellow, 0) + P('M62 30c6 0 10 6 8 12', 'none', 4).replace('stroke="#3F3F3F"', 'stroke="' + C.red + '"') + R(26, 18, 68, 56, 2, 'none') + R(20, 74, 80, 6, 2, C.brown) +
      '<g transform="rotate(-40 100 96)">' + R(97, 72, 6, 34, 2, C.brown, 1.6) + P('M96 72h8l-4-10z', C.red, 1.6) + '</g>',
    playdough: E(36, 84, 26, 14, C.pink) + E(36, 80, 20, 8, '#F7C3CF', 0) + '<g transform="rotate(-20 72 56)">' + R(40, 50, 64, 16, 8, C.tan) + R(28, 54, 14, 8, 4, C.brown) + R(102, 54, 14, 8, 4, C.brown) + '</g>' + star(88, 92, 12, C.green, 2) + O(66, 104, 6, C.blue) + shadow(36, 100, 26),
    puzzle: P('M14 20h40v12c-6-4-14-2-14 6s8 10 14 6v14H40c4-6 2-14-6-14s-10 8-6 14H14z', C.red) + P('M60 20h44v38H90c4 6 2 14-6 14s-10-8-6-14H60V44c6 4 14 2 14-6s-8-10-14-6z', C.blue) +
      P('M14 64h14c-4 6-2 14 6 14s10-8 6-14h14v40H14z', C.yellow) + '<g transform="translate(8 8)">' + P('M60 64h18c-4 6-2 14 6 14s10-8 6-14h14v40H60V88c6 4 14 2 14-6s-8-10-14-6z', C.green) + '</g>',
    garden: P('M4 92c30-8 82-8 112 0v20H4z', C.green) + line('M40 92V50', 3, C.dgreen) + P('M40 72c-10-2-14-8-14-14 8 0 14 6 14 14z', C.green, 1.8) +
      [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="40" cy="34" rx="7" ry="11" transform="rotate(' + a + ' 40 46)" fill="' + C.pink + '" stroke="' + K + '" stroke-width="1.8"/>'; }).join('') + O(40, 46, 7, C.yellow, 1.8) +
      P('M70 64h30l-4 28H74z', C.blue) + P('M100 70l14-14', 'none', 4) + P('M70 70c-8-6-10-14-6-20', 'none', 3) + '<path d="M114 60l4 8M110 58l2 10" stroke="' + C.blue + '" stroke-width="2.4" stroke-linecap="round"/>',
    trampoline: E(60, 88, 50, 12, C.dark) + E(60, 86, 42, 8, '#555', 0) + L('16,92 20,108', 3) + L('104,92 100,108', 3) + L('60,100 60,110', 3) +
      fig(60, 16, [[-14, -6, -22, -16], [14, -6, 22, -16]], [[-6, 14, -10, 26], [6, 14, 10, 26]], { r: 11 }) + line('M38 64q-6 4-4 10M82 64q6 4 4 10', 2.4, C.grey),
    bike: wheel(28, 82, 20) + wheel(92, 82, 20) + P('M28 82l22-30h34l8 30M50 52l12 30 22-30M62 82h-0', 'none', 3.6).replace('stroke="#3F3F3F"', 'stroke="' + C.red + '"') + line('M28 82l22-30h34l8 30M50 52l12 30 22-30', 1.4) +
      R(40, 42, 18, 6, 3, C.dark) + line('M84 52l-6-14h12', 3) + O(62, 82, 4, C.grey, 1.6),
    scooter: wheel(24, 96, 10) + wheel(98, 96, 10) + R(22, 82, 72, 8, 4, C.blue) + line('M94 86L78 18', 4.4) + line('M66 18h24', 5) + shadow(60, 108, 46),
    ball: O(60, 58, 44, C.red) + P('M16 58q44-30 88 0M60 14q-22 44 0 88', 'none', 2.6) + P('M30 26q30 30 60 0', 'none', 0) + '<ellipse cx="42" cy="38" rx="9" ry="6" fill="#fff" fill-opacity="0.5" transform="rotate(-30 42 38)"/>' + O(60, 58, 44, 'none') + shadow(60, 108, 34),
    dancing: fig(52, 22, [[-16, -6, -22, -20], [16, 4, 26, 12]], [[-14, 14, -12, 30], [6, 18, 16, 28]], { r: 11 }) + E(92, 30, 6, 4.5, C.dark) + L('97,30 97,8', 2.6) + P('M97 8c6 2 9 6 9 12', 'none', 2.6) + E(18, 70, 6, 4.5, C.dark) + L('23,70 23,48', 2.6) + star(100, 70, 6, C.yellow, 1.6) + shadow(54, 110, 24),
    outside: R(0, 0, 120, 120, 0, C.sky, 0) + sun(96, 24, 12) + P('M0 88c30-10 90-10 120 0v32H0z', C.green) + tree(34, 62, 1.1) + O(20, 30, 0, 'none', 0) + P('M54 30c0-6 8-8 12-4 2-6 12-6 14 2 6 0 8 8 2 10H56c-6 0-6-8-2-8z', C.white, 1.8),
    swing: L('14,8 106,8', 4) + L('40,8 50,70', 2) + L('80,8 74,72', 2) + R(42, 68, 40, 7, 3, C.red) +
      fig(62, 30, [[-12, 4, -10, -14], [12, 2, 12, -14]], [[8, 8, 30, 18], [14, 4, 36, 12]], { r: 11, body: 24 }) + line('M8 60q-6 10 0 20M18 56q-6 14 0 28', 2.4, C.grey) + shadow(60, 110, 30),
    slide: L('84,40 84,108', 3.4) + L('104,40 104,108', 3.4) + [56, 70, 84, 98].map(function (y) { return L('84,' + y + ' 104,' + y, 2.4); }).join('') + R(80, 30, 28, 10, 3, C.blue) +
      P('M80 34C56 40 40 90 10 100l2 8c36-8 50-58 70-64z', C.red) + fig(58, 34, [[-14, 6], [12, 2]], [[-18, 16], [-14, 22]], { r: 10, body: 20 }).replace(/x="49"/, 'x="49"') + shadow(56, 112, 50),
    sandpit: P('M6 74l14-20h80l14 20v26H6z', C.brown) + P('M14 74l10-12h72l10 12z', '#F1D79B', 1.8) + P('M6 74h108', 'none', 2) + P('M40 50h30l-4 28H44z', C.red) + P('M70 54c8 0 10 8 2 10', 'none', 3) + E(55, 50, 15, 3, '#C94A3D', 1.6) + '<g transform="rotate(30 90 40)">' + R(88, 16, 5, 34, 2, C.blue, 1.8) + P('M84 50h14l-2 14h-10z', C.blue) + '</g>',
    bubbles: R(18, 82, 16, 26, 4, C.blue) + line('M30 82L58 54', 3) + O(66, 46, 11, 'none', 3) + bubble(84, 26, 12) + bubble(102, 54, 9) + bubble(60, 18, 7) + bubble(98, 92, 6) + bubble(44, 32, 5),
    cars: big(P('M10 76l8-18c2-4 6-6 10-6h14l12-16h30c4 0 8 2 10 6l10 16h6c6 0 10 4 10 10v8H10z', C.red) + P('M52 40h12v14H42z', C.sky) + P('M70 40h12l10 14H70z', C.sky) + wheel(34, 86, 11) + wheel(88, 86, 11) + shadow(60, 100, 50), 0.9),
    train_set: R(52, 40, 46, 44, 4, C.blue) + R(58, 48, 18, 16, 2, C.sky) + R(10, 56, 46, 28, 4, C.red) + R(16, 38, 12, 18, 2, C.dark) + P('M12 38h20l-4-8H16z', C.dark) + R(98, 62, 14, 22, 3, C.yellow) + R(48, 30, 54, 10, 3, C.red) +
      wheel(24, 90, 9) + wheel(48, 90, 9) + wheel(70, 90, 9) + wheel(94, 90, 9) + line('M4 104h112', 3) + O(26, 22, 5, C.white, 1.4) + O(36, 14, 6, C.white, 1.4),
    sing: head(44, 62, 34) + E(54, 76, 7, 9, C.dark, 1.6) + line('M30 52q6-4 10 0M50 52q6-4 10 0', 2.6) + E(94, 40, 6, 4.5, C.dark) + L('99,40 99,18', 2.6) + P('M99 18c6 2 9 6 9 12', 'none', 2.6) + E(96, 82, 6, 4.5, C.dark) + L('101,82 101,60', 2.6),

    /* ---- Places ---- */
    bus: R(6, 24, 108, 66, 10, C.red) + [14, 38, 62].map(function (x) { return R(x, 34, 20, 22, 3, C.sky); }).join('') + R(88, 34, 18, 46, 3, C.sky) + L('6,66 88,66', 2) + wheel(30, 92, 11) + wheel(90, 92, 11) + R(100, 80, 10, 6, 2, C.yellow, 1.4) + shadow(60, 106, 52),
    train: P('M14 30c0-10 8-16 18-16h56c10 0 18 6 18 16v54H14z', C.blue) + R(24, 28, 30, 24, 4, C.sky) + R(66, 28, 30, 24, 4, C.sky) + R(14, 64, 92, 10, 0, C.yellow) + O(30, 84, 5, C.yellow, 1.8) + O(90, 84, 5, C.yellow, 1.8) +
      line('M30 92l-10 16M90 92l10 16', 3) + line('M10 108h100M22 100h76', 2.4),
    dentist: P('M40 16c-14 0-22 10-20 24 2 12 9 18 12 30 2 10 4 26 12 26 6 0 6-14 10-22 2-4 10-4 12 0 4 8 4 22 10 22 8 0 10-16 12-26 3-12 10-18 12-30 2-14-6-24-20-24-8 0-12 4-20 4s-12-4-20-4z', C.white, 2.8) +
      '<path d="M36 30c-6 4-8 10-6 18" fill="none" stroke="' + SH + '" stroke-width="5" stroke-linecap="round"/>' + star(92, 20, 8, C.yellow, 1.8) + star(104, 44, 5, C.yellow, 1.6),
    hospital: R(14, 30, 92, 74, 3, C.white) + R(44, 10, 32, 30, 3, C.white) + P('M55 14h10v8h8v10h-8v8H55v-8h-8V22h8z', C.red, 1.6) +
      [24, 82].map(function (x) { return window_(x, 50, 16, 14) + window_(x, 76, 16, 14); }).join('') + R(48, 72, 24, 32, 2, C.sky) + L('60,72 60,104', 1.8) + shadow(60, 108, 52),
    library: R(10, 22, 100, 84, 4, C.brown) + L('10,50 110,50', 3) + L('10,78 110,78', 3) +
      [[16, 'red', 22], [24, 'blue', 24], [32, 'yellow', 20], [40, 'green', 24], [56, 'purple', 22], [64, 'orange', 24], [80, 'teal', 24], [88, 'red', 20]].map(function (b) { return R(b[0], 50 - b[2], 8, b[2], 1, C[b[1]], 1.6); }).join('') +
      [[18, 'blue', 24], [26, 'orange', 22], [34, 'green', 24], [50, 'red', 20], [58, 'yellow', 24], [66, 'purple', 24], [82, 'teal', 22], [90, 'blue', 24]].map(function (b) { return R(b[0], 78 - b[2], 8, b[2], 1, C[b[1]], 1.6); }).join('') +
      [[16, 'yellow', 22], [24, 'red', 24], [40, 'blue', 20], [48, 'green', 24], [72, 'orange', 22], [80, 'purple', 24], [88, 'teal', 22]].map(function (b) { return R(b[0], 106 - b[2], 8, b[2], 1, C[b[1]], 1.6); }).join(''),
    cafe: P('M8 18h104l-6 18H14z', C.red) + line('M30 18l-4 18M52 18l-2 18M74 18l2 18M96 18l4 18', 1.8) + cup(26, 58, C.white).replace('h30l-4 40h-22z', 'h34l-4 34h-26z') + P('M60 64c10 0 12 14 0 16', 'none', 3) +
      line('M36 52q-4-6 0-12M46 52q-4-6 0-12', 2.4, C.grey) + E(41, 94, 26, 5, C.white) + P('M76 96V78l32-10v28z', C.pink) + P('M76 78l32-10 2 6-32 10z', C.cream, 1.8) + O(96, 64, 4, C.red, 1.6) + shadow(70, 104, 46),
    beach: R(0, 0, 120, 70, 0, C.sky, 0) + sun(26, 22, 10) + P('M0 60c20-6 40 6 60 0s40-6 60 0v20H0z', C.blue) + P('M0 78c40-10 80-10 120 0v42H0z', '#F1D79B') +
      line('M90 104L74 34', 3) + P('M50 42c10-20 44-20 50-2-12-6-38-8-50 2z', C.red) + P('M24 90h18l-2 16H26z', C.yellow) + P('M24 90c2-6 16-6 18 0', 'none', 2),
    farm: P('M20 106V50l30-26 30 26v56z', C.red) + P('M14 54l36-32 36 32', 'none', 3.4) + R(36, 72, 28, 34, 2, C.white) + line('M36 72l28 34M64 72l-28 34', 2) + window_(42, 44, 16, 14) +
      R(84, 34, 24, 72, 10, C.grey) + P('M84 44a12 12 0 0 1 24 0', C.light) + line('M84 60h24M84 76h24', 1.6) + P('M0 106h120v14H0z', C.green, 0),
    zoo: P('M46 104V64c0-6-2-14-6-22l-4-22c0-6 6-8 10-4l6 18c4 6 10 10 18 14 8 2 14 8 14 16v40H76V84H58v20z', C.yellow) + O(44, 20, 0, 'none', 0) +
      [[52, 72], [66, 66], [74, 84], [56, 90], [50, 52], [44, 34]].map(function (p) { return O(p[0], p[1], 4, C.brown, 0); }).join('') + O(42, 18, 1.8, K, 0) + line('M38 12l-2-8M44 10l0-8', 2.4) + line('M88 82q12-2 14 8', 2.4) + line('M4 108h112', 2) + tree(102, 46, 0.7),
    church: R(24, 50, 72, 56, 2, C.cream) + P('M18 54l42-26 42 26', 'none', 3) + P('M24 54l36-22 36 22', C.cream, 0) + R(50, 8, 20, 30, 0, C.cream) + P('M48 10h24l-12-10z', C.cream).replace('M48 10', 'M48 12') + line('M60 0v16M54 6h12', 2.6) +
      P('M50 106V84a10 10 0 0 1 20 0v22z', C.brown) + P('M30 66a6 6 0 0 1 12 0v12H30zM78 66a6 6 0 0 1 12 0v12H78z', C.sky, 1.8) + shadow(60, 110, 46),
    soft_play: R(8, 40, 104, 66, 6, C.blue) + R(14, 46, 92, 54, 3, '#7FB8EA', 1.8) +
      [[24, 60, 'red'], [40, 54, 'yellow'], [56, 62, 'green'], [72, 54, 'orange'], [88, 60, 'purple'], [30, 76, 'green'], [48, 78, 'red'], [66, 76, 'yellow'], [84, 78, 'blue'], [38, 92, 'orange'], [58, 92, 'purple'], [78, 92, 'red'], [96, 92, 'yellow']].map(function (b) { return O(b[0], b[1], 8, C[b[2]], 1.6); }).join('') +
      fig(58, 22, [[-16, -2, -22, -14], [16, -2, 22, -14]], null, { r: 10, body: 16 }),
    grandparents: P('M14 52L60 20l46 32v50H14z', C.cream) + P('M8 56L60 18l52 38', 'none', 3) + R(50, 72, 20, 30, 2, C.green) + window_(24, 60, 18, 16) + window_(78, 60, 18, 16) +
      P('M60 50c-6-6-14-2-12 4 1 4 8 8 12 12 4-4 11-8 12-12 2-6-6-10-12-4z', C.red, 1.8),
    plane: P('M12 58c0-6 6-10 14-10h70c10 0 16 6 16 10s-6 10-16 10H26c-8 0-14-4-14-10z', C.white) + P('M50 52L36 16h14l26 36zM50 64L40 92h12l24-28z', C.blue) + P('M14 54L6 34h10l14 18z', C.blue) +
      [36, 48, 60, 72, 84].map(function (x) { return O(x, 58, 3.4, C.sky, 1.6); }).join('') + P('M100 50c6 0 10 4 12 8h-12z', C.sky, 1.6),

    /* ---- Bedtime ---- */
    bed: R(6, 40, 12, 66, 3, C.brown) + R(102, 60, 12, 46, 3, C.brown) + R(18, 70, 84, 18, 3, C.white) + E(34, 64, 14, 8, C.white) + P('M50 62h52v26H44c0-14 2-22 6-26z', C.blue) + P('M50 62h52v6H50z', '#7DB3E8', 1.6) + L('22,88 22,106', 3) + L('98,88 98,106', 3) + star(86, 22, 7, C.yellow, 1.8) + P('M42 10a14 14 0 1 0 14 20a11 11 0 1 1-14-20z', C.yellow, 2),
    lights_off: R(34, 8, 52, 80, 10, C.white) + R(46, 22, 28, 52, 6, C.light) + R(50, 26, 20, 22, 4, C.white) + R(50, 50, 20, 20, 4, C.grey) + line('M60 36v-4', 2.4) + shadow(60, 96, 30) + P('M98 76a12 12 0 1 0 12 18a9 9 0 1 1-12-18z', C.yellow, 2) + star(22, 96, 6, C.yellow, 1.6),
    rest: R(8, 54, 104, 38, 12, C.teal) + R(18, 40, 84, 26, 10, '#7FD0C6') + R(4, 56, 20, 40, 8, C.teal) + R(96, 56, 20, 40, 8, C.teal) + R(14, 70, 92, 14, 4, '#5FC1B6', 1.8) + L('18,96 18,106', 3) + L('102,96 102,106', 3) + R(26, 46, 22, 18, 6, C.yellow, 1.8) + shadow(60, 108, 54),
    night_light: P('M40 98h40l-6-12H46z', C.grey) + E(60, 62, 26, 28, C.cream) + '<ellipse cx="60" cy="62" rx="40" ry="42" fill="' + C.yellow + '" fill-opacity="0.25"/>' + E(60, 62, 26, 28, 'none') + P('M64 46a12 12 0 1 0 10 20a9 9 0 1 1-10-20z', C.yellow, 1.8) + star(18, 22, 6, C.yellow, 1.6) + star(100, 18, 5, C.yellow, 1.6),

    /* ---- Special days ---- */
    christmas: P('M60 10L84 46H72l20 28H78l22 26H20l22-26H28l20-28H36z', C.dgreen) + R(52, 100, 16, 14, 2, C.brown) + star(60, 12, 9, C.yellow, 2) +
      [[50, 40, 'red'], [70, 58, 'blue'], [46, 66, 'yellow'], [76, 86, 'red'], [40, 90, 'purple'], [60, 80, 'orange']].map(function (b) { return O(b[0], b[1], 4.5, C[b[2]], 1.6); }).join(''),
    birthday: R(18, 64, 84, 40, 8, C.pink) + P('M18 76c8 6 14 6 21 0s14 6 21 0 14 6 21 0 14 6 21 0', 'none', 2) + R(18, 64, 84, 12, 8, C.cream, 2) + E(60, 106, 50, 5, C.white) +
      [36, 60, 84].map(function (x, i) { return R(x - 3, 40, 6, 24, 2, [C.blue, C.yellow, C.green][i], 1.6) + P('M' + x + ' 26c-5 6-4 12 0 12s5-6 0-12z', C.orange, 1.6); }).join(''),
    party: balloon(28, 34, C.red) + balloon(58, 26, C.yellow) + balloon(90, 36, C.blue) + P('M30 112l12-36 16 32z', C.purple) + O(42, 74, 4, C.yellow, 1.6) + line('M66 96l26-6', 4, C.green) + P('M92 90l14-8 2 18z', C.green) +
      '<g fill="' + C.pink + '"><rect x="12" y="76" width="5" height="5" transform="rotate(20 14 78)"/><rect x="104" y="72" width="5" height="5" transform="rotate(40 106 74)"/><rect x="76" y="62" width="5" height="5"/></g>',
    presents: R(10, 54, 56, 50, 3, C.red) + R(32, 54, 12, 50, 0, C.yellow, 1.8) + R(6, 44, 64, 14, 3, C.red) + R(32, 44, 12, 14, 0, C.yellow, 1.8) + P('M38 44c-14-14-22-2-10 0zM38 44c14-14 22-2 10 0z', C.yellow, 2) +
      R(70, 68, 40, 36, 3, C.blue) + R(85, 68, 10, 36, 0, C.green, 1.8) + R(66, 60, 48, 12, 3, C.blue) + R(85, 60, 10, 12, 0, C.green, 1.8) + shadow(60, 108, 52),
    holiday: R(24, 36, 72, 62, 10, C.orange) + P('M46 36v-10a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v10', 'none', 3.6) + L('24,56 96,56', 2) + R(40, 66, 14, 10, 3, C.yellow, 1.6) + R(66, 72, 14, 12, 3, C.sky, 1.6) + wheel(36, 104, 5) + wheel(84, 104, 5) + sun(100, 16, 8),
    visitors: R(10, 12, 50, 96, 2, C.brown) + R(14, 16, 42, 92, 0, C.light) + P('M14 16l26 8v88l-26-4z', C.teal) + O(34, 64, 2.6, C.yellow, 1.4) +
      person(72, 34, { hair: 'long', hc: '#8A5A3C', top: C.purple, skirt: C.purple, body: 32, a: [[-14, -2, -18, -16], [10, 22]], g: [[-4, 30], [4, 30]] }) + person(100, 40, { hair: 'short', hc: '#5B4636', top: C.green, body: 30, a: [[-10, 20], [10, 20]], g: [[-4, 28], [4, 28]] }),
    fireworks: R(0, 0, 120, 120, 0, '#2C3E6B', 0) + [[36, 40, 'yellow'], [84, 30, 'pink'], [76, 82, 'sky']].map(function (b) { var o = ''; for (var i = 0; i < 12; i++) { var t = Math.PI / 6 * i; o += line('M' + (b[0] + Math.cos(t) * 6).toFixed(1) + ' ' + (b[1] + Math.sin(t) * 6).toFixed(1) + 'L' + (b[0] + Math.cos(t) * 18).toFixed(1) + ' ' + (b[1] + Math.sin(t) * 18).toFixed(1), 3, C[b[2]]); } return o; }).join('') + star(26, 96, 4, C.yellow, 0) + star(104, 104, 4, C.white, 0),
    easter: E(44, 66, 26, 34, C.yellow) + line('M20 58q12-8 24 0t24 0', 3, C.purple) + line('M20 78q12 8 24 0t24 0', 3, C.pink) + E(44, 66, 26, 34, 'none') +
      E(88, 78, 20, 26, C.sky) + O(80, 70, 4, C.green, 1.6) + O(96, 82, 4, C.orange, 1.6) + O(84, 92, 3, C.purple, 1.4) + shadow(64, 106, 46),
    stocking: line('M20 12h80', 3.4, C.brown) + line('M52 12v10', 2.4) + P('M40 34h34v36c0 6 4 9 10 12l8 4c10 5 8 20-4 20H62c-14 0-22-8-22-22z', C.red) + P('M80 82l12 6c8 5 6 18-4 18h-8c-6-6-6-18 0-24z', C.white, 1.8) + R(35, 22, 44, 15, 7, C.white) +
      star(57, 62, 9, C.yellow, 1.8) + '<path d="M66 40v28" stroke="#fff" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>' + shadow(66, 112, 34),
    christmas_dinner: E(60, 84, 54, 22, C.white) + E(60, 82, 42, 15, C.light, 1.6) + E(60, 62, 30, 21, '#C98B4E') + '<path d="M72 46c12 5 16 14 14 22" fill="none" stroke="#fff" stroke-opacity="0.4" stroke-width="4" stroke-linecap="round"/>' +
      P('M36 72c-10 2-16-6-10-12s14-2 18 2z', '#B87A40') + P('M84 72c10 2 16-6 10-12s-14-2-18 2z', '#B87A40') + O(22, 58, 4, C.white, 1.8) + O(98, 58, 4, C.white, 1.8) + line('M50 56q10-6 20 0', 2, '#8F5A2B') +
      [[34, 88], [44, 92], [28, 82]].map(function (p) { return O(p[0], p[1], 5.4, C.green, 1.6); }).join('') + P('M74 92l18-8 2 5-18 7z', C.orange, 1.6) + P('M66 94l16-2 1 5-17 1z', C.orange, 1.6) + O(58, 92, 5.4, C.cream, 1.6) + shadow(60, 110, 50) +
      line('M46 32q-5-6 0-12M60 30q-5-6 0-12M74 32q-5-6 0-12', 2.6, C.grey),
    crackers: '<g transform="rotate(-24 60 62)">' + P('M8 46l22 8v16l-22 8 6-16z', C.green) + P('M112 46l-22 8v16l22 8-6-16z', C.green) + R(30, 48, 60, 28, 5, C.red) + R(40, 48, 8, 28, 0, C.yellow, 1.8) + R(72, 48, 8, 28, 0, C.yellow, 1.8) + star(60, 62, 9, C.yellow, 1.8) + '</g>' +
      star(20, 24, 6, C.yellow, 1.6) + star(100, 98, 6, C.yellow, 1.6) + O(34, 16, 3, C.blue, 1.4) + O(88, 108, 3, C.purple, 1.4),
    santa: P('M26 54C28 24 48 12 74 14c18 2 28 12 30 28-8-4-14-4-18 0l8 14z', C.red) + O(102, 46, 8, C.white) + head(60, 64, 30) + P('M30 66c-6 30 12 46 30 46s36-16 30-46c-6 8-14 10-20 6-4 4-16 4-20 0-6 4-14 2-20-6z', C.white) +
      R(24, 44, 72, 14, 7, C.white) + dot(49, 66, 3.2) + dot(71, 66, 3.2) + O(60, 74, 5, C.pink, 1.8) + line('M52 88q8 7 16 0', 3),
    santa_snack: E(52, 92, 46, 14, C.white) + E(52, 90, 34, 8, C.light, 1.6) + P('M22 70h42l-6 20H28z', C.tan) + P('M18 70c2-12 48-12 50 0z', '#E9BE84') + star(43, 66, 6, C.cream, 1.6) + '<g transform="rotate(16 82 82)">' + P('M66 82l34-7v13z', C.orange, 1.8) + P('M100 76c8-8 12-4 8 2 8-2 8 6 0 5 4 6-2 8-8 3z', C.green, 1.6) + '</g>' +
      cup(76, 22, C.white, '#FFFDF6') + shadow(56, 110, 48),
    pumpkin: P('M56 36c-2-12 2-20 12-22l4 6c-6 2-8 8-6 16z', C.dgreen) + E(32, 70, 24, 32, C.orange) + E(88, 70, 24, 32, C.orange) + E(60, 70, 26, 36, '#F5A95C') + dot(46, 62, 4.2) + dot(74, 62, 4.2) + line('M42 80q18 18 36 0', 3.6) + P('M72 28c10-8 20-4 22 2-8 4-16 4-22-2z', C.green, 1.8) + shadow(60, 108, 46),
    costume: P('M22 106V52a38 38 0 0 1 76 0v54l-12-9-13 9-13-9-13 9-13-9z', C.white) + '<path d="M72 18a38 38 0 0 1 24 34v50l-10-7V52c0-14-4-26-14-34z" fill="' + SH + '"/>' + P('M22 106V52a38 38 0 0 1 76 0v54l-12-9-13 9-13-9-13 9-13-9z', 'none') + dot(48, 50, 4.6) + dot(72, 50, 4.6) + cheeks() + line('M50 66q10 9 20 0', 3.2) + star(106, 20, 6, C.yellow, 1.6) + star(14, 28, 5, C.yellow, 1.6),
    trick_or_treat: line('M28 50C30 6 90 6 92 50', 3.6) + '<g>' + O(44, 46, 9, C.pink, 1.8) + P('M35 46l-10-6v12zM53 46l8-6v12z', C.pink, 1.6) + O(74, 42, 9, C.green, 1.8) + P('M65 42l-8-6v12zM83 42l10-6v12z', C.green, 1.6) + R(56, 30, 8, 26, 4, C.yellow, 1.8) + '</g>' +
      P('M20 52h80l-8 52c-1 4-4 6-8 6H36c-4 0-7-2-8-6z', C.orange) + dot(46, 72, 4) + dot(74, 72, 4) + line('M44 86q16 14 32 0', 3.4) + shadow(60, 113, 38),
    egg_hunt: line('M24 66C26 10 94 10 96 66', 5.4) + line('M24 66C26 10 94 10 96 66', 2.4, C.tan) + E(40, 58, 13, 17, C.pink) + line('M28 58q6-5 12 0t12 0', 2.4, C.white) + E(80, 58, 13, 17, C.sky) + O(76, 52, 2.6, C.white, 0) + O(84, 58, 2.6, C.white, 0) + E(60, 54, 14, 19, C.yellow) + line('M47 52q6.500-5 13 0t13 0', 2.4, C.purple) +
      P('M14 66h92l-10 38c-1 4-4 6-8 6H32c-4 0-7-2-8-6z', C.tan) + line('M18 80h84M22 94h76M40 68l4 40M60 68v40M80 68l-4 40', 2, C.brown) + P('M14 66h92l-10 38c-1 4-4 6-8 6H32c-4 0-7-2-8-6z', 'none') + shadow(60, 114, 42),
    easter_egg: E(60, 62, 34, 46, C.pink) + line('M28 48q8-8 16 0t16 0 16 0 16 0', 3.4, C.yellow) + line('M27 70q8 8 16.500 0t16.500 0 16.500 0 16.500 0', 3.4, C.white) + [[42, 90], [60, 96], [78, 90], [46, 30], [60, 26], [74, 30]].map(function (p) { return O(p[0], p[1], 3.4, C.sky, 1.4); }).join('') + E(60, 62, 34, 46, 'none') + shadow(60, 112, 30),
    easter_bunny: E(44, 28, 9, 24, C.white) + E(76, 28, 9, 24, C.white) + E(44, 30, 4, 16, C.pink, 0) + E(76, 30, 4, 16, C.pink, 0) + head(60, 74, 34) + cheeks() + dot(47, 66, 4) + dot(73, 66, 4) + P('M55 76h10l-5 6z', C.pink, 1.8) + line('M60 82v5M60 87q-6 6-11 1M60 87q6 6 11 1', 2.6) + line('M28 74l-14-3M28 82l-14 3M92 74l14-3M92 82l14 3', 1.8),
    snow: R(0, 0, 120, 120, 0, '#DCEAF6', 0) + O(60, 86, 26, C.white) + O(60, 46, 18, C.white) + R(46, 22, 28, 8, 2, C.dark) + R(52, 6, 16, 18, 2, C.dark) + dot(54, 44, 2.4) + dot(66, 44, 2.4) + P('M60 50l10 3-10 3z', C.orange, 1.4) +
      line('M42 52q-6 4-4 12', 0) + R(48, 60, 24, 6, 3, C.red, 1.6) + dot(60, 80, 2.4) + dot(60, 92, 2.4) + line('M36 80l-20-14M84 80l20-14', 3, C.brown) + [[14, 20], [100, 30], [24, 50], [96, 60], [30, 104]].map(function (p) { return O(p[0], p[1], 3, C.white, 1.2); }).join(''),

    /* ---- Feelings ---- */
    happy: face(dot(46, 52) + dot(74, 52) + cheeks() + line('M40 70q20 22 40 0', 3.4)),
    sad: face(dot(46, 54) + dot(74, 54) + line('M38 44l12-4M82 44l-12-4', 2.6) + line('M44 86q16-14 32 0', 3.4) + P('M80 62c0 6-3 9-6 9s-6-3-6-9c0-4 6-10 6-10s6 6 6 10z', C.sky, 1.6)),
    angry: face(dot(46, 56) + dot(74, 56) + line('M36 40l16 8M84 40l-16 8', 3.4) + line('M46 84q14-10 28 0', 3.4) + '<circle cx="36" cy="72" r="7" fill="' + C.red + '" fill-opacity="0.35"/><circle cx="84" cy="72" r="7" fill="' + C.red + '" fill-opacity="0.35"/>'),
    worried: face(dot(46, 56) + dot(74, 56) + line('M38 46l12-6M82 46l-12-6', 2.6) + line('M42 82q5-5 9 0t9 0t9 0t9 0', 3)),
    scared: face(O(46, 54, 8, C.white, 2) + dot(46, 55, 3.4) + O(74, 54, 8, C.white, 2) + dot(74, 55, 3.4) + line('M36 40l12-4M84 40l-12-4', 2.6) + E(60, 82, 7, 9, C.dark, 2)),
    tired: face(line('M40 56q6 5 12 0M68 56q6 5 12 0', 3) + E(60, 80, 6, 4, C.dark, 1.6) + '<text x="86" y="28" font-family="Andika, sans-serif" font-weight="700" font-size="18" fill="' + K + '">z</text><text x="100" y="16" font-family="Andika, sans-serif" font-weight="700" font-size="13" fill="' + K + '">z</text>'),
    ill: face(dot(46, 54) + dot(74, 54) + line('M38 44l12-3M82 44l-12-3', 2.4) + line('M46 80h12', 3) + R(56, 74, 38, 9, 4, C.white, 2) + O(90, 78.5, 4, C.red, 1.6) + '<circle cx="36" cy="70" r="7" fill="' + C.green + '" fill-opacity="0.35"/><circle cx="84" cy="64" r="6" fill="' + C.green + '" fill-opacity="0.35"/>'),
    hurt: face(dot(46, 56) + dot(74, 56) + line('M38 46l12-4M82 46l-12-4', 2.4) + line('M46 84q14-10 28 0', 3.2) + '<g transform="rotate(-30 78 32)">' + R(62, 26, 32, 13, 5, '#F3C9A3', 1.8) + R(73, 26, 10, 13, 0, '#E8B78C', 1.4) + '</g>'),
    excited: face(dot(46, 50) + dot(74, 50) + cheeks() + P('M38 66h44c0 14-10 24-22 24S38 80 38 66z', C.red, 3) + P('M46 80c8-4 20-4 28 0-4 6-10 9-14 9s-10-3-14-9z', C.pink, 0)) + star(14, 22, 8, C.yellow, 1.8) + star(104, 24, 7, C.yellow, 1.8) + star(108, 96, 5, C.yellow, 1.6),
    calm: face(line('M38 54q8-6 16 0M66 54q8-6 16 0', 3) + cheeks() + line('M48 76q12 8 24 0', 3)),
    proud: face(line('M38 52q8-6 16 0M66 52q8-6 16 0', 3) + cheeks() + line('M42 70q18 18 36 0', 3.4)) + star(16, 18, 9, C.yellow, 1.8) + star(104, 18, 9, C.yellow, 1.8),
    too_loud: face(line('M38 52l12 4M82 52l-12 4', 3) + line('M46 80q14-6 28 0', 3.2), 60, 64, 34) + line('M14 40q-8 24 0 48M6 30q-12 34 0 68M106 40q8 24 0 48M114 30q12 34 0 68', 3, C.red),

    /* ---- People ---- */
    mummy: big(person(46, 22, { hair: 'long', hc: '#8A5A3C', top: C.purple, skirt: C.purple, body: 34, a: [[-12, 22], [16, 26]], g: [[-4, 30], [4, 30]] }) + person(90, 58, { r: 8, hair: 'short', hc: '#C98B4E', top: C.yellow, body: 20, a: [[-14, 2], [8, 16]], g: [[-3, 20], [3, 20]] }) + shadow(58, 110, 46), 1.1, 60, 58),
    daddy: big(person(46, 20, { hair: 'short', hc: '#5B4636', top: C.blue, body: 36, a: [[-12, 24], [16, 26]], g: [[-5, 32], [5, 32]] }) + person(90, 58, { r: 8, hair: 'short', hc: '#C98B4E', top: C.yellow, body: 20, a: [[-14, 2], [8, 16]], g: [[-3, 20], [3, 20]] }) + shadow(58, 110, 46), 1.1, 60, 58),
    sister: big(person(60, 30, { r: 12, hair: 'pig', hc: '#B9783F', top: C.pink, skirt: C.pink, body: 30, a: [[-14, 20], [14, 20]], g: [[-4, 28], [4, 28]] }) + hairFront(60, 30, 12, 'short', '#B9783F') + shadow(60, 108, 22), 1.1, 60, 58),
    brother: big(person(60, 30, { r: 12, hair: 'short', hc: '#6E4A2F', top: C.green, body: 30, a: [[-14, 20], [14, 20]], g: [[-4, 28], [4, 28]] }) + shadow(60, 108, 22), 1.1, 60, 58),
    grandma: big(person(56, 22, { hair: 'bun', hc: '#C9C6C0', top: C.teal, skirt: C.teal, body: 36, a: [[-12, 24], [14, 16, 22, 30]], g: [[-4, 32], [4, 32]] }) + hairFront(56, 22, 10, 'short', '#C9C6C0') + line('M80 50v56', 3.4, C.brown) + line('M80 50q0-6 6-6', 3.4, C.brown) + shadow(60, 110, 34), 1.1, 60, 58),
    grandad: big(person(56, 22, { hair: 'none', top: C.brown, body: 36, a: [[-12, 24], [14, 16, 22, 30]], g: [[-5, 32], [5, 32]] }) + P('M46 22a10 10 0 0 1 0-1c0 4 2 6 4 6M66 22c0 4-2 6-4 6', '#E6E3DD', 1.6) + line('M80 50v56', 3.4, C.brown) + line('M80 50q0-6 6-6', 3.4, C.brown) + shadow(60, 110, 34), 1.1, 60, 58),
    baby: E(60, 80, 30, 30, C.sky) + P('M36 66c10 10 38 10 48 0l6 10c-16 14-44 14-60 0z', '#8FC6EC', 1.8) + head(60, 46, 20) + line('M58 26q4-6 8-2q2 4-3 5', 2.4) + O(60, 58, 5, C.yellow, 1.6) + R(56, 52, 8, 4, 2, C.orange, 1.4) + P('M44 96q16 8 32 0', 'none', 1.8) + shadow(60, 112, 30),
    friends: person(30, 30, { hair: 'long', hc: '#3A2A20', top: C.orange, skirt: C.orange, body: 30, a: [[-10, 22], [16, 14]], g: [[-4, 28], [4, 28]] }) + person(60, 28, { hair: 'curly', hc: '#2E2A28', top: C.green, body: 32, a: [[-14, 14], [14, 14]], g: [[-4, 30], [4, 30]] }) + person(90, 30, { hair: 'short', hc: '#C98B4E', top: C.blue, body: 30, a: [[-16, 14], [10, 22]], g: [[-4, 28], [4, 28]] }) + shadow(60, 108, 50),
    family: person(26, 22, { hair: 'short', hc: '#5B4636', top: C.blue, body: 34, a: [[-8, 24], [12, 24]], g: [[-4, 30], [4, 30]] }) + person(94, 22, { hair: 'long', hc: '#8A5A3C', top: C.purple, skirt: C.purple, body: 34, a: [[-12, 24], [8, 24]], g: [[-4, 30], [4, 30]] }) + person(50, 56, { r: 8, hair: 'short', hc: '#C98B4E', top: C.yellow, body: 20, a: [[-12, 8], [8, 14]], g: [[-3, 20], [3, 20]] }) + person(72, 58, { r: 8, hair: 'pig', hc: '#B9783F', top: C.pink, skirt: C.pink, body: 18, a: [[-8, 14], [12, 8]], g: [[-3, 20], [3, 20]] }) + shadow(60, 110, 52),
    teacher: R(52, 8, 62, 44, 3, '#3E7A5B') + '<path d="M62 20h12M62 30h22M62 40h16" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' + R(52, 8, 62, 44, 3, 'none') + person(32, 36, { hair: 'long', hc: '#B9783F', top: C.red, skirt: C.blue, body: 34, a: [[-10, 24], [12, -6, 22, -14]], g: [[-4, 30], [4, 30]] }) + shadow(36, 112, 22),
    star: star(60, 60, 50, C.yellow, 2.6)
  };

  /* ---- Christmas, Halloween and Easter on the wall. Still pictures round the edge; the cards themselves stay as he knows them. ---- */
  function leaf(x, y, a) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + P('M0 0q4-8 10-6 2-6 8-4 5-3 10 4-5 9-10 7-6 5-9 1-6 3-9-2z', C.dgreen, 1.6) + '</g>'; }
  function holly(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' + leaf(2, 0, 14) + leaf(-2, 2, 160) + O(-3, -1, 4, C.red, 1.6) + O(4, -2, 4, C.red, 1.6) + O(1, 4, 4, C.red, 1.6) + '</g>'; }
  function bat(x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + P('M0-5l3-5 2 6q9-9 19-5-5 5-5 12-6-3-10 1-4 0-9 5-5-5-9-5-4-4-10-1 0-7-5-12 10-4 19 5l2-6z', '#7D67B8', 1.8) + '<circle cx="-3" cy="-1" r="1.3" fill="#fff"/><circle cx="3" cy="-1" r="1.3" fill="#fff"/></g>'; }
  function egg(x, y, col, band) { return E(x, y, 9, 12, col, 1.8) + line('M' + (x - 8) + ' ' + y + 'q4-4 8 0t8 0', 2, band); }
  function flower(x, y, col) { return [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="' + x + '" cy="' + (y - 5) + '" rx="3.600" ry="5" transform="rotate(' + a + ' ' + x + ' ' + y + ')" fill="' + col + '" stroke="' + K + '" stroke-width="1.2"/>'; }).join('') + O(x, y, 3, C.yellow, 1.2); }
  /* A tied ribbon bow with two tails, about 60 wide and 56 tall, knot at x,y. */
  function bow(x, y, s, col, dk) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + P('M-3 3C-8 16-16 24-20 38l9-3 5 7C-2 28 2 16 3 5z', dk, 2) + P('M3 3C8 16 16 24 20 38l-9-3-5 7C2 28-2 16-3 5z', dk, 2) +
      P('M-4 0C-14-16-32-18-31-3-32 13-14 14-4 3z', col, 2) + P('M4 0C14-16 32-18 31-3 32 13 14 14 4 3z', col, 2) + line('M-8 0q-8-3-13-3M8 0q8-3 13-3', 1.8) + R(-6, -6, 12, 12, 4, col, 2) + '<path d="M-26-8q6-5 12-1M14-10q6-3 11 2" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/></g>';
  }
  function ribbon(d, w, col) { return line(d, w + 2.6, K) + line(d, w, col); }
  function cane(x, y, s) { var d = 'M0 34V6a8 8 0 0 1 16 0v4'; return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + line(d, 9.6, K) + line(d, 6, '#FFFFFF') + '<path d="' + d + '" fill="none" stroke="' + C.red + '" stroke-width="6" stroke-dasharray="5 5"/></g>'; }
  function flake(x, y, r) { var o = ''; for (var i = 0; i < 6; i++) o += '<g transform="translate(' + x + ' ' + y + ') rotate(' + i * 60 + ')"><path d="M0 0V-' + r + 'M0-' + r * .6 + 'l-' + r * .28 + '-' + r * .24 + 'M0-' + r * .6 + 'l' + r * .28 + '-' + r * .24 + '" fill="none" stroke="#BCD6E2" stroke-width="2" stroke-linecap="round"/></g>'; return o; }
  /* top: one 120 x 40 length of trimming, repeated across the screen (it joins at x = 0 and 120, y = 8). */
  window.THEMES = {
    christmas: { paper: '#EAF1EC', corner: '<svg viewBox="-35 -20 70 146">' + ribbon('M0 4V84', 7, C.red) + star(0, 98, 24, C.yellow) + bow(0, 0, 1, C.red, '#C9463A') + '</svg>', friend: 'snow_friend', scene: 'christmas_scene',
      /* Hung from the label on the big card: a bauble on a green ribbon. */
      left: '<svg viewBox="0 0 40 86">' + ribbon('M20 0V32', 5, C.green) + bow(20, 28, .5, C.green, C.dgreen) + O(20, 64, 17, C.blue) + P('M4 60q8-6 16 0t16 0l0 8q-8 6-16 0t-16 0z', C.yellow, 1.6) + '<circle cx="13" cy="54" r="3" fill="#fff" fill-opacity=".7"/></svg>',
      button: '<svg viewBox="-35 -20 70 64">' + bow(0, 0, 1, C.yellow, '#E3B52F') + '</svg>', next: '<svg viewBox="-35 -20 70 64">' + bow(0, 0, 1, C.green, C.dgreen) + '</svg>',
      top: function (i) {
        var o = line('M0 8Q60 44 120 8', 11, K) + line('M0 8Q60 44 120 8', 7.6, C.dgreen), n; for (n = 1; n < 12; n++) { var t = n / 12, x = 120 * t, y = 8 + 36 * 2 * t * (1 - t); o += line('M' + (x - 4).toFixed(1) + ' ' + (y - 5).toFixed(1) + 'l3 5-4 5', 1.6, '#2F7D45'); }
        // A red ribbon wound round the greenery.
        for (n = 0; n < 5; n++) { var u = (n + .5) / 5, rx = 120 * u, ry = 8 + 72 * u * (1 - u); o += ribbon('M' + (rx - 5).toFixed(1) + ' ' + (ry + 5).toFixed(1) + 'L' + (rx + 5).toFixed(1) + ' ' + (ry - 5).toFixed(1), 3.4, C.red); }
        return o + cane(56, 28, .3) + [[24, 'yellow'], [42, 'blue'], [79, 'green'], [97, 'yellow']].map(function (b) { var t = b[0] / 120, y = 8 + 72 * t * (1 - t); return O(b[0], y + 7, 5, C[b[1]], 1.6) + '<circle cx="' + (b[0] - 1.6) + '" cy="' + (y + 5.4).toFixed(1) + '" r="1.3" fill="#fff" fill-opacity="0.8"/>'; }).join('');
      }, join: bow(0, 9, .56, C.red, '#C9463A') },
    halloween: { paper: '#F1ECF6', corner: '<svg viewBox="-28 -16 56 32">' + bat(0, 0, 1.1) + '</svg>', friend: 'pumpkin', scene: 'pumpkin',
      top: function (i) { return line('M0 8Q60 32 120 8', 2.4) + ['orange', 'purple', 'orange', 'purple', 'orange'].map(function (c, n) { var x = 14 + n * 23, t = x / 120, y = 8 + 48 * t * (1 - t); return n % 2 ? bat(x, y + 9, .62) : '<g transform="translate(' + (x - 11) + ' ' + (y - 1) + ') scale(.18)">' + ICONS.pumpkin + '</g>'; }).join(''); }, join: star(0, 8, 6, C.yellow, 1.6) },
    easter: { paper: '#EFF5E9', corner: '<svg viewBox="-18 -16 36 32">' + flower(-6, 3, C.pink) + flower(8, -2, C.purple) + '</svg>', friend: 'easter_bunny', scene: 'egg_hunt',
      top: function (i) { return line('M0 8Q60 32 120 8', 2.4) + [[14, 'pink', 'white'], [37, 'yellow', 'purple'], [60, 'sky', 'white'], [83, 'green', 'yellow'], [106, 'purple', 'yellow']].map(function (e) { var t = e[0] / 120, y = 8 + 48 * t * (1 - t); return egg(e[0], y + 11, C[e[1]], C[e[2]]); }).join(''); }, join: flower(0, 8, C.pink) }
  };
  ICONS.christmas_scene = [[8, 22, 8], [110, 30, 9], [24, 50, 6], [98, 62, 6]].map(function (f) { return flake(f[0], f[1], f[2]); }).join('') + '<g transform="translate(9 0) scale(.86)">' + ICONS.christmas + '</g>' + ribbon('M44 40q16 12 34 2M36 62q24 15 50 2M32 84q28 16 58 2', 3, C.red) + bow(60, 13, .34, C.red, '#C9463A') +
    R(4, 82, 30, 26, 2, C.blue) + R(16, 82, 6, 26, 0, C.yellow, 1.4) + bow(19, 80, .4, C.yellow, '#E3B52F') + R(88, 86, 28, 22, 2, C.green) + R(99, 86, 6, 22, 0, C.red, 1.4) + bow(102, 84, .4, C.red, '#C9463A') + R(38, 94, 22, 15, 2, C.purple) + R(47, 94, 5, 15, 0, C.white, 1.4) + bow(49.500, 92, .3, C.white, C.light) + shadow(60, 112, 56);
  ICONS.snow_friend = O(60, 82, 28, C.white) + O(60, 42, 19, C.white) + R(43, 20, 34, 7, 2, C.dark) + R(49, 4, 22, 18, 2, C.dark) + R(49, 15, 22, 5, 0, C.red, 1.4) + dot(53, 40, 2.6) + dot(67, 40, 2.6) + P('M60 45l12 3-12 3z', C.orange, 1.4) + line('M52 53q7 5 13 1', 2.2) + R(46, 58, 28, 7, 3, C.red, 1.6) + P('M66 62h8l2 18h-9z', C.red, 1.6) + dot(60, 80, 2.4) + dot(60, 92, 2.4) + line('M34 76L14 62M86 76l20-14', 3, C.brown) + shadow(60, 112, 32);

  /* The picture list shown in the editor: [drawing, word, category]. */
  window.PICTURES = [
    ['wake_up', 'wake up', 'Morning'], ['get_up', 'get up', 'Morning'], ['dressed', 'get dressed', 'Morning'], ['shoes', 'shoes on', 'Morning'], ['coat', 'coat on', 'Morning'], ['bag', 'school bag', 'Morning'],
    ['toilet', 'toilet', 'Self care'], ['potty', 'potty', 'Self care'], ['wash_hands', 'wash hands', 'Self care'], ['teeth', 'brush teeth', 'Self care'], ['hair', 'brush hair', 'Self care'], ['wash_face', 'wash face', 'Self care'],
    ['shower', 'shower', 'Self care'], ['medicine', 'medicine', 'Self care'], ['blow_nose', 'blow nose', 'Self care'], ['sun_cream', 'sun cream', 'Self care'], ['haircut', 'haircut', 'Self care'],
    ['breakfast', 'breakfast', 'Food'], ['lunch', 'lunch', 'Food'], ['dinner', 'dinner', 'Food'], ['snack', 'snack', 'Food'], ['drink', 'drink', 'Food'], ['water', 'water', 'Food'], ['milk', 'milk', 'Food'],
    ['fruit', 'fruit', 'Food'], ['sandwich', 'sandwich', 'Food'], ['yoghurt', 'yoghurt', 'Food'], ['ice_cream', 'ice cream', 'Food'], ['cooking', 'cooking', 'Food'], ['set_table', 'set the table', 'Food'],
    ['school', 'school', 'School'], ['teacher', 'teacher', 'School'], ['uniform', 'uniform', 'School'], ['lunchbox', 'lunchbox', 'School'], 
    ['home_time', 'home time', 'School'],
    ['play', 'play', 'Play'], ['toy', 'teddy', 'Play'], ['blocks', 'blocks', 'Play'], ['puzzle', 'puzzle', 'Play'], ['drawing', 'drawing', 'Play'], ['painting', 'painting', 'Play'], ['arts_crafts', 'crafts', 'Play'], ['playdough', 'playdough', 'Play'],
    ['reading', 'books', 'Play'], ['music', 'music', 'Play'], ['sing', 'singing', 'Play'], ['dancing', 'dancing', 'Play'], ['tv', 'TV', 'Play'], ['tablet', 'tablet', 'Play'], ['cars', 'cars', 'Play'], ['train_set', 'train set', 'Play'],
    ['ball', 'ball', 'Play'], ['bubbles', 'bubbles', 'Play'], ['outside', 'play outside', 'Play'], ['garden', 'garden', 'Play'], ['trampoline', 'trampoline', 'Play'], ['swing', 'swing', 'Play'], ['slide', 'slide', 'Play'],
    ['sandpit', 'sandpit', 'Play'], ['bike', 'bike', 'Play'], ['scooter', 'scooter', 'Play'], ['tidy', 'tidy up', 'Play'],
    ['home', 'home', 'Places'], ['car', 'car', 'Places'], ['bus', 'bus', 'Places'], ['train', 'train', 'Places'], ['plane', 'plane', 'Places'], ['go_out', 'go out', 'Places'], ['walk', 'walk', 'Places'], ['park', 'park', 'Places'], ['playground', 'playground', 'Places'],
    ['soft_play', 'soft play', 'Places'], ['trampoline_park', 'trampoline park', 'Places'], ['scooter_park', 'scooter park', 'Places'], ['swimming', 'swimming', 'Places'], ['shop', 'shopping', 'Places'], ['cafe', 'cafe', 'Places'], ['library', 'library', 'Places'], ['beach', 'beach', 'Places'], ['farm', 'farm', 'Places'],
    ['zoo', 'zoo', 'Places'], ['church', 'church', 'Places'], ['grandparents', "Grandma's house", 'Places'], ['doctor', 'doctor', 'Places'], ['dentist', 'dentist', 'Places'], ['hospital', 'hospital', 'Places'],
    ['bath', 'bath', 'Bedtime'], ['pyjamas', 'pyjamas', 'Bedtime'], ['story', 'story', 'Bedtime'], ['cuddle', 'cuddle', 'Bedtime'], ['rest', 'quiet time', 'Bedtime'], ['bed', 'bed', 'Bedtime'], ['night_light', 'night light', 'Bedtime'],
    ['lights_off', 'lights off', 'Bedtime'], ['sleep', 'sleep', 'Bedtime'],
    ['happy', 'happy', 'Feelings'], ['sad', 'sad', 'Feelings'], ['angry', 'angry', 'Feelings'], ['worried', 'worried', 'Feelings'], ['scared', 'scared', 'Feelings'], ['tired', 'tired', 'Feelings'], ['ill', 'ill', 'Feelings'],
    ['hurt', 'hurt', 'Feelings'], ['excited', 'excited', 'Feelings'], ['calm', 'calm', 'Feelings'], ['proud', 'proud', 'Feelings'], ['too_loud', 'too loud', 'Feelings'],
    ['mummy', 'Mummy', 'People'], ['daddy', 'Daddy', 'People'], ['brother', 'brother', 'People'], ['sister', 'sister', 'People'], ['baby', 'baby', 'People'], ['grandma', 'Grandma', 'People'], ['grandad', 'Grandad', 'People'],
    ['family', 'family', 'People'], ['friends', 'friends', 'People'], ['visitors', 'visitors', 'People'],
    ['christmas', 'Christmas', 'Special'], ['birthday', 'birthday', 'Special'], ['party', 'party', 'Special'], ['presents', 'presents', 'Special'], ['holiday', 'holiday', 'Special'], ['fireworks', 'fireworks', 'Special'],
    ['stocking', 'stockings', 'Special'], ['santa', 'Santa', 'Special'], ['santa_snack', "Santa's snack", 'Special'], ['christmas_dinner', 'Christmas dinner', 'Food'], ['crackers', 'crackers', 'Special'],
    ['pumpkin', 'pumpkin', 'Special'], ['costume', 'dress up', 'Special'], ['trick_or_treat', 'trick or treat', 'Special'],
    ['easter', 'Easter', 'Special'], ['egg_hunt', 'egg hunt', 'Special'], ['easter_egg', 'Easter egg', 'Special'], ['easter_bunny', 'Easter bunny', 'Special'], ['snow', 'snow', 'Special'],
    ['wait', 'wait', 'Support'], ['change', 'change', 'Support'], ['finished', 'finished', 'Support'], ['star', 'all done', 'Support'], ['help', 'help', 'Support'], ['stop', 'stop', 'Support'], ['yes', 'yes', 'Support'], ['no', 'no', 'Support'],
    ['more', 'more', 'Support'], ['choose', 'choose', 'Support'], ['share', 'share', 'Support'], ['sit_down', 'sit down', 'Support'], ['look', 'look', 'Support'], ['listen', 'listen', 'Support'], ['quiet', 'quiet', 'Support'],
    ['ear_defenders', 'ear defenders', 'Support'], ['deep_breaths', 'deep breaths', 'Support'], ['sensory_break', 'sensory break', 'Support'], ['quiet_space', 'quiet space', 'Support']
  ];
})();
