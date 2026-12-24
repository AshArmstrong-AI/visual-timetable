/* Shared by the wall view and the editor: drawings, category colours, cards, server calls. */
var CAT_COLOURS = { 'Morning': '#F2B33D', 'Self care': '#3FA7A0', 'Food': '#EE8A3C', 'School': '#4A90D9',
  'Play': '#6DBE5C', 'Places': '#9B7BD4', 'Bedtime': '#5C6BC0', 'Feelings': '#E68BB0',
  'People': '#B8865B', 'Special': '#D4A02A', 'Support': '#E2574C' };
var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* Drawings live in icons.js (loaded first). */

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }

function picture(img) {
  if (img && img.indexOf('icon:') === 0) {
    return '<svg viewBox="0 0 120 120" aria-hidden="true">' + (ICONS[img.slice(5)] || ICONS.star) + '</svg>';
  }
  return '<img src="' + esc(img) + '" alt="" style="width:100%;height:100%;object-fit:contain;border-radius:6%">';
}

/* A visual card: white, bold category-coloured border, picture above the word. */
function card(item, opts) {
  opts = opts || {};
  var col = opts.colour || CAT_COLOURS[item.cat] || '#C9C2B6';
  return '<div class="vc ' + (opts.cls || '') + '" style="--c:' + col + '">' +
    '<div class="vc-pic">' + picture(item.img, opts.stroke) + '</div>' +
    '<div class="vc-word">' + esc(opts.label || item.label) + '</div>' +
    (opts.tick ? '<div class="vc-tick" aria-label="done">✓</div>' : '') + '</div>';
}

function api(path, body) {
  return fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'error'); return j; }); });
}

function partOfDay(d) { var h = d.getHours(); return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 20 ? 'evening' : 'night'; }
function isoDay(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
// Monday to Friday and not inside a school holiday (holidays: [{start, end, name}] as YYYY-MM-DD).
function holidayOn(d, holidays) { var s = isoDay(d); return (holidays || []).filter(function (h) { return h.start <= s && s <= h.end; })[0] || null; }
function isSchoolDay(d, holidays) { var w = d.getDay(); return w !== 0 && w !== 6 && !holidayOn(d, holidays); }
// Easter Sunday (Gregorian calendar), then which of the three themes a day has, if any.
function easterDay(y) {
  var f = Math.floor, a = y % 19, b = f(y / 100), c = y % 100, h = (19 * a + b - f(b / 4) - f((b - f((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * f(c / 4) - h - c % 4) % 7, m = f((a + 11 * h + 22 * l) / 451);
  return new Date(y, f((h + l - 7 * m + 114) / 31) - 1, (h + l - 7 * m + 114) % 31 + 1);
}
function themeOn(d) {
  var m = d.getMonth() + 1, day = d.getDate(), e = easterDay(d.getFullYear()), left = Math.round((e - new Date(d.getFullYear(), d.getMonth(), day)) / 864e5);
  return m === 12 ? 'christmas' : m === 10 && day >= 24 ? 'halloween' : left <= 7 && left >= -1 ? 'easter' : '';
}
// Days are 0 = Monday ... 6 = Sunday. when: 'always' | 'school' | 'holiday'.
function routineApplies(r, d, holidays) {
  if ((r.days || []).indexOf((d.getDay() + 6) % 7) < 0) return false;
  var w = r.when || 'always'; return w === 'always' || (w === 'school') === isSchoolDay(d, holidays);
}

// What runs on day d once plans are counted: usual routines that apply (unless skipped or changed) and that day's specials.
// Returns [{id, name, start, steps, tomorrow, changed, special}] sorted by start time.
function dayRoutines(d, data) {
  var pl = (data.plans || {})[isoDay(d)] || {}, ov = pl.routines || {}, out = [];
  Object.keys(data.routines).forEach(function (id) {
    var r = data.routines[id], o = ov[id] || {};
    if (!routineApplies(r, d, data.holidays) || o.skip) return;
    out.push({ id: id, name: r.name, start: r.start || '', steps: o.steps || r.steps, tomorrow: !!r.tomorrow, changed: !!o.steps, special: false });
  });
  Object.keys(pl.extra || {}).forEach(function (id) {
    var x = pl.extra[id];
    out.push({ id: id, name: x.name, start: x.start || '', steps: x.steps || [], tomorrow: !!x.tomorrow, changed: false, special: true });
  });
  return out.sort(function (a, b) { return (a.start || '99') < (b.start || '99') ? -1 : 1; });
}
