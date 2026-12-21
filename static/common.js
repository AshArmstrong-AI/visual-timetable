/* Shared by the wall view and the editor: drawings, category colours, cards, server calls. */
var CAT_COLOURS = { 'Morning': '#F2B33D', 'Self care': '#3FA7A0', 'Food': '#EE8A3C', 'School': '#4A90D9',
  'Play': '#6DBE5C', 'Places': '#9B7BD4', 'Bedtime': '#5C6BC0', 'Support': '#E2574C' };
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

function partOfDay(d) { var h = d.getHours(); return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; }
