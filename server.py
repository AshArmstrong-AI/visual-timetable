#!/usr/bin/env python3
"""Home visual timetable: wall view + phone editor. Python standard library only."""
import base64, datetime, json, os, re, subprocess, threading, time, urllib.parse, urllib.request, uuid
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

APP_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(APP_DIR, 'static')
DATA_DIR = os.environ.get('TIMETABLE_DATA', os.path.join(APP_DIR, 'data'))
IMG_DIR = os.path.join(DATA_DIR, 'img')
DATA_FILE = os.path.join(DATA_DIR, 'data.json')
PORT = int(os.environ.get('TIMETABLE_PORT', '8080'))
os.makedirs(IMG_DIR, exist_ok=True)

try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo(os.environ.get('TIMETABLE_TZ', 'Europe/London'))
except Exception:
    TZ = None

def now():
    return datetime.datetime.now(TZ) if TZ else datetime.datetime.now()

CATS = ['Morning', 'Self care', 'Food', 'School', 'Play', 'Places', 'Bedtime', 'Feelings', 'People', 'Special', 'Support']

# Picture catalogue: ARASAAC pictograms bundled in static/sym (see static/catalog.json for the credit).
def load_catalog():
    try:
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'catalog.json')) as f:
            return json.load(f)
    except (OSError, ValueError):
        return {'items': []}
CATALOG = load_catalog()
SYMS = {c['key']: c['sym'] for c in CATALOG['items']}

def lib(label, cat, minutes, icon):
    return {'label': label, 'cat': cat, 'min': minutes, 'img': 'sym:%d' % SYMS[icon] if icon in SYMS else 'icon:' + icon}

HOLIDAY_MORNING = {'name': 'Holiday morning', 'start': '07:30', 'days': [0, 1, 2, 3, 4], 'when': 'holiday',
                   'steps': ['toilet', 'breakfast', 'dressed', 'teeth', 'play', 'snack']}

NORFOLK_2026_27 = [
    {'name': 'Christmas', 'start': '2026-12-19', 'end': '2027-01-04'},
    {'name': 'February half term', 'start': '2027-02-13', 'end': '2027-02-21'},
    {'name': 'Easter', 'start': '2027-03-26', 'end': '2027-04-12'},
    {'name': 'May bank holiday', 'start': '2027-05-03', 'end': '2027-05-03'},
    {'name': 'May half term', 'start': '2027-05-29', 'end': '2027-06-06'},
    {'name': 'Summer', 'start': '2027-07-22', 'end': '2027-09-03'},
]

SCHOOL_2026_27 = [
    {'name': 'INSET days', 'start': '2026-09-01', 'end': '2026-09-02'},
    {'name': 'October half term', 'start': '2026-10-19', 'end': '2026-10-30'},
    {'name': 'Christmas', 'start': '2026-12-21', 'end': '2027-01-01'},
    {'name': 'INSET day', 'start': '2027-01-04', 'end': '2027-01-04'},
    {'name': 'February half term', 'start': '2027-02-15', 'end': '2027-02-19'},
    {'name': 'Easter', 'start': '2027-03-26', 'end': '2027-04-09'},
    {'name': 'May bank holiday', 'start': '2027-05-03', 'end': '2027-05-03'},
    {'name': 'May half term', 'start': '2027-05-31', 'end': '2027-06-04'},
    {'name': 'INSET day', 'start': '2027-07-23', 'end': '2027-07-23'},
    {'name': 'Summer', 'start': '2027-07-26', 'end': '2027-08-31'},
]

DEFAULT = {
    'version': 1,
    'library': {
        'get_up': lib('get up', 'Morning', 5, 'get_up'),
        'toilet': lib('toilet', 'Self care', 5, 'toilet'),
        'wash_hands': lib('wash hands', 'Self care', 2, 'wash_hands'),
        'dressed': lib('get dressed', 'Morning', 10, 'dressed'),
        'breakfast': lib('breakfast', 'Food', 20, 'breakfast'),
        'teeth': lib('brush teeth', 'Self care', 5, 'teeth'),
        'hair': lib('brush hair', 'Self care', 3, 'hair'),
        'shoes': lib('shoes and coat', 'Morning', 5, 'shoes'),
        'bag': lib('school bag', 'School', 3, 'bag'),
        'car': lib('car', 'Places', 15, 'car'),
        'school': lib('school', 'School', 0, 'school'),
        'home': lib('home', 'Places', 0, 'home'),
        'go_out': lib('go out', 'Places', 5, 'go_out'),
        'snack': lib('snack', 'Food', 15, 'snack'),
        'dinner': lib('dinner', 'Food', 30, 'dinner'),
        'play': lib('play', 'Play', 30, 'play'),
        'drawing': lib('drawing', 'Play', 20, 'drawing'),
        'music': lib('music', 'Play', 15, 'music'),
        'tv': lib('tv', 'Play', 30, 'tv'),
        'tablet': lib('tablet', 'Play', 20, 'tablet'),
        'toy': lib('toy', 'Play', 20, 'toy'),
        'reading': lib('reading', 'Play', 15, 'reading'),
        'tidy': lib('tidy up', 'Play', 10, 'tidy'),
        'park': lib('park', 'Places', 45, 'park'),
        'walk': lib('walk', 'Places', 20, 'walk'),
        'swimming': lib('swimming', 'Places', 45, 'swimming'),
        'shop': lib('shopping', 'Places', 30, 'shop'),
        'doctor': lib('doctor', 'Places', 30, 'doctor'),
        'bath': lib('bath', 'Bedtime', 15, 'bath'),
        'pyjamas': lib('pyjamas', 'Bedtime', 10, 'pyjamas'),
        'story': lib('story', 'Bedtime', 15, 'story'),
        'cuddle': lib('cuddle', 'Bedtime', 5, 'cuddle'),
        'sleep': lib('sleep', 'Bedtime', 0, 'sleep'),
        'wait': lib('wait', 'Support', 5, 'wait'),
        'change': lib('change', 'Support', 10, 'change'),
    },
    'routines': {
        'school_morning': {'name': 'School morning', 'start': '07:00', 'days': [0, 1, 2, 3, 4], 'when': 'school',
                           'steps': ['toilet', 'dressed', 'breakfast', 'teeth', 'shoes', 'car']},
        'after_school': {'name': 'After school', 'start': '15:30', 'days': [0, 1, 2, 3, 4], 'when': 'school',
                         'steps': ['snack', 'play', 'tidy', 'dinner', 'tv']},
        'bedtime': {'name': 'Bedtime', 'start': '18:30', 'days': [0, 1, 2, 3, 4, 5, 6], 'tomorrow': True,
                    'steps': ['bath', 'pyjamas', 'teeth', 'story', 'sleep']},
        'weekend_morning': {'name': 'Weekend morning', 'start': '07:30', 'days': [5, 6],
                            'steps': ['toilet', 'breakfast', 'dressed', 'teeth', 'park', 'snack']},
        'holiday_morning': HOLIDAY_MORNING,
    },
    # School holidays: no school routines on these days. the school School
    # calendar 2026-27 (holidays, staff training and bank holidays). Edit in Routines > School holidays.
    'holidays': SCHOOL_2026_27,
    # Wall layout: 'full' (today strip, now, next) or 'firstthen' (two big cards).
    'settings': {'mode': 'full'},
    # Cards chosen for particular days, e.g. {'2026-12-24': {'lib': 'home', 'label': "Grandma's"}}.
    'dayCards': {},
    'today': {'date': '', 'routine': '', 'steps': [], 'done': 0, 'stepStarted': 0, 'autoLoaded': []},
}

LOCK = threading.RLock()
DATA = None

def load():
    global DATA
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE) as f:
            DATA = json.load(f)
        for k, v in DEFAULT.items():
            DATA.setdefault(k, json.loads(json.dumps(v)))
        migrate()
    else:
        DATA = json.loads(json.dumps(DEFAULT))
        save(bump=False)

def migrate():
    """Brings data saved by older versions up to date. Each step runs once."""
    done = DATA.setdefault('migrations', [])
    if 'when' not in done:
        for rid, r in DATA['routines'].items():
            r.setdefault('when', 'school' if rid in ('school_morning', 'after_school') else 'always')
        if 'holiday_morning' not in DATA['routines']:
            DATA['routines']['holiday_morning'] = json.loads(json.dumps(HOLIDAY_MORNING))
        done.append('when')
        save()
    if 'school-2026-27' not in done:
        # Swap the council dates for the school's own, unless the list was already edited.
        if DATA.get('holidays') in (None, [], NORFOLK_2026_27):
            DATA['holidays'] = json.loads(json.dumps(SCHOOL_2026_27))
        done.append('school-2026-27')
        save()
    if 'tomorrow-card' not in done:
        if 'bedtime' in DATA['routines']:
            DATA['routines']['bedtime'].setdefault('tomorrow', True)
        done.append('tomorrow-card')
        save()
    if 'arasaac-1' not in done:
        # Swap the built-in drawings for the matching catalogue picture. Photos and drawings picked by hand
        # for a different activity are left alone (the drawing name must match the activity id).
        for aid, item in DATA['library'].items():
            if item.get('img') == 'icon:' + aid and aid in SYMS:
                item['img'] = 'sym:%d' % SYMS[aid]
        done.append('arasaac-1')
        save()

def parse_day(s):
    return datetime.date.fromisoformat(s)

def is_school_day(d):
    """Monday to Friday and not inside any school holiday."""
    if d.weekday() >= 5:
        return False
    iso = d.isoformat()
    return not any(h['start'] <= iso <= h['end'] for h in DATA.get('holidays', []))

def routine_applies(r, d):
    if d.weekday() not in r.get('days', []):
        return False
    w = r.get('when', 'always')
    return w == 'always' or (w == 'school') == is_school_day(d)

def day_card(d):
    """The card shown for a day after a routine with 'tomorrow' on: a chosen card, else school or home."""
    c = DATA.get('dayCards', {}).get(d.isoformat())
    if c and c.get('lib') in DATA['library']:
        return {'date': d.isoformat(), 'lib': c['lib'], 'label': c.get('label') or DATA['library'][c['lib']]['label'], 'auto': False}
    school = is_school_day(d)
    return {'date': d.isoformat(), 'lib': 'school' if school else 'home', 'label': 'school' if school else 'home day', 'auto': True}

def save(bump=True):
    if bump:
        DATA['version'] = DATA.get('version', 0) + 1
    tmp = DATA_FILE + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(DATA, f, indent=1)
    os.replace(tmp, DATA_FILE)

def new_id(prefix='a'):
    return prefix + '_' + uuid.uuid4().hex[:8]

def load_routine(rid):
    r = DATA['routines'].get(rid)
    if not r:
        return False
    t = DATA['today']
    t.update({'date': now().date().isoformat(), 'routine': rid,
              'steps': [{'lib': s} for s in r['steps'] if s in DATA['library']],
              'done': 0, 'stepStarted': time.time()})
    return True

def scheduler():
    """Loads each routine automatically at its start time on its days."""
    while True:
        try:
            with LOCK:
                n = now(); today = n.date().isoformat(); hm = n.strftime('%H:%M')
                t = DATA['today']
                if t.get('autoDate') != today:
                    t['autoDate'] = today; t['autoLoaded'] = []
                due = [(r['start'], rid) for rid, r in DATA['routines'].items()
                       if routine_applies(r, n.date()) and r.get('start') and r['start'] <= hm
                       and rid not in t['autoLoaded']]
                if due:
                    due.sort()
                    for _, rid in due:
                        t['autoLoaded'].append(rid)
                    # only start the latest routine that is due, and only within 3 hours of its start
                    start, rid = due[-1]
                    sh, sm = map(int, start.split(':'))
                    if (n.hour * 60 + n.minute) - (sh * 60 + sm) <= 180:
                        load_routine(rid)
                    save()
        except Exception as e:
            print('scheduler error', e, flush=True)
        time.sleep(20)

def current():
    t = DATA['today']; L = DATA['library']; steps = t.get('steps', []); d = t.get('done', 0)
    def info(i):
        if 0 <= i < len(steps):
            s = steps[i]; item = L.get(s['lib'], {})
            return {'id': s['lib'], 'label': s.get('label') or item.get('label', ''), 'cat': item.get('cat', '')}
        return None
    r = DATA['routines'].get(t.get('routine'), {})
    return {'routine': r.get('name', ''), 'step': d, 'total': len(steps),
            'all_done': bool(steps) and d >= len(steps), 'now': info(d), 'next': info(d + 1),
            'state': (info(d) or {}).get('label') or ('all done' if steps else 'idle'),
            'school_day': is_school_day(now().date()),
            'tomorrow': day_card(now().date() + datetime.timedelta(days=1))}

def save_image(data_url, name):
    m = re.match(r'data:image/(jpeg|png|webp);base64,(.+)', data_url or '', re.S)
    if not m:
        raise ValueError('bad image')
    ext = 'jpg' if m.group(1) == 'jpeg' else m.group(1)
    raw = base64.b64decode(m.group(2))
    if len(raw) > 3_000_000:
        raise ValueError('image too large')
    fn = '%s_%s.%s' % (name, uuid.uuid4().hex[:6], ext)
    with open(os.path.join(IMG_DIR, fn), 'wb') as f:
        f.write(raw)
    return '/img/' + fn

def remove_image(path):
    if path and path.startswith('/img/'):
        p = os.path.join(IMG_DIR, os.path.basename(path))
        if os.path.exists(p):
            os.remove(p)

# Searching the full ARASAAC set needs the internet; the bundled catalogue does not.
ARASAAC_API = 'https://api.arasaac.org/v1/pictograms/en/'
ARASAAC_IMG = 'https://static.arasaac.org/pictograms/%d/%d_300.png'
SYM_CACHE = os.path.join(DATA_DIR, 'symcache')

def fetch_url(url, limit=2_000_000):
    req = urllib.request.Request(url, headers={'User-Agent': 'home-visual-timetable'})
    with urllib.request.urlopen(req, timeout=12) as r:
        return r.read(limit)

def symbol_search(q):
    q = q.strip()[:40]
    if not q:
        return []
    out, seen = [], set()
    tries = [('bestsearch', q), ('search', q)]
    words = [w for w in re.split(r'\W+', q) if len(w) > 2]
    tries += [('search', w) for w in words if w != q]
    tries += [('search', w[:-1]) for w in words if w.endswith('s') and len(w) > 3]
    for kind, term in tries:
        if len(out) >= 12:
            break
        try:
            res = json.loads(fetch_url(ARASAAC_API + kind + '/' + urllib.parse.quote(term)))
        except Exception as e:
            if getattr(e, 'code', 0) == 404:
                continue
            raise
        for x in res:
            if x.get('_id') in seen or x.get('sex') or x.get('violence'):
                continue
            seen.add(x['_id'])
            kw = [k.get('keyword') for k in x.get('keywords', []) if k.get('keyword')]
            out.append({'sym': x['_id'], 'label': kw[0] if kw else q})
    return out[:40]

def symbol_png(sid):
    """Bundled picture, else a cached download."""
    p = os.path.join(STATIC, 'sym', '%d.png' % sid)
    if os.path.isfile(p):
        return p
    os.makedirs(SYM_CACHE, exist_ok=True)
    p = os.path.join(SYM_CACHE, '%d.png' % sid)
    if not os.path.isfile(p):
        raw = fetch_url(ARASAAC_IMG % (sid, sid))
        if not raw.startswith(b'\x89PNG'):
            raise ValueError('not a picture')
        with open(p + '.tmp', 'wb') as f:
            f.write(raw)
        os.replace(p + '.tmp', p)
    return p

def use_symbol(sid):
    """The img value for a chosen picture: bundled ones by number, others copied into the data folder."""
    if os.path.isfile(os.path.join(STATIC, 'sym', '%d.png' % sid)):
        return 'sym:%d' % sid
    src = symbol_png(sid); fn = 'arasaac_%d_%s.png' % (sid, uuid.uuid4().hex[:6])
    with open(src, 'rb') as a, open(os.path.join(IMG_DIR, fn), 'wb') as b:
        b.write(a.read())
    return '/img/' + fn

MIME = {'.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
        '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json'}


def app_version():
    """Version installed by the updater: commit id and install time."""
    info = {'commit': None, 'installed': None}
    try:
        with open(os.path.join(APP_DIR, 'VERSION')) as f:
            for line in f:
                k, _, v = line.strip().partition('=')
                if k in info: info[k] = v
    except OSError:
        pass
    return info

class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, code, body, ctype='application/json', cache=False):
        if isinstance(body, (dict, list)):
            body = json.dumps(body).encode()
        elif isinstance(body, str):
            body = body.encode()
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'max-age=86400' if cache else 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def file(self, path, cache=False):
        if not os.path.isfile(path):
            return self.send(404, {'error': 'not found'})
        with open(path, 'rb') as f:
            self.send(200, f.read(), MIME.get(os.path.splitext(path)[1], 'application/octet-stream'), cache)

    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        return json.loads(self.rfile.read(n) or b'{}') if n else {}

    def do_GET(self):
        u = urlparse(self.path); p = u.path
        if p in ('/', '/edit'):
            return self.file(os.path.join(STATIC, 'edit.html'))
        if p == '/wall':
            return self.file(os.path.join(STATIC, 'wall.html'))
        if p.startswith('/static/'):
            return self.file(os.path.join(STATIC, os.path.basename(p)))
        if p.startswith('/img/'):
            return self.file(os.path.join(IMG_DIR, os.path.basename(p)), cache=True)
        m = re.fullmatch(r'/sym/(\d{1,7})\.png', p)
        if m:
            try:
                return self.file(symbol_png(int(m.group(1))), cache=True)
            except Exception:
                return self.send(502, {'error': 'picture not available offline'})
        if p == '/api/catalog':
            return self.send(200, CATALOG, cache=True)
        if p == '/api/symbols/search':
            try:
                return self.send(200, {'results': symbol_search(parse_qs(u.query).get('q', [''])[0])})
            except Exception:
                return self.send(502, {'error': 'Could not reach ARASAAC. Is the internet working?'})
        if p == '/api/data':
            since = parse_qs(u.query).get('since', [''])[0]
            with LOCK:
                if since and since == str(DATA['version']):
                    return self.send(200, {'version': DATA['version'], 'same': True, 'server_time': time.time()})
                return self.send(200, dict(DATA, cats=CATS, server_time=time.time()))
        if p == '/api/current':
            with LOCK:
                return self.send(200, current())
        if p == '/health':
            return self.send(200, {'ok': True})
        if p == '/api/version':
            return self.send(200, app_version())
        self.send(404, {'error': 'not found'})

    def do_POST(self):
        p = urlparse(self.path).path
        if p == '/api/admin/update':
            # Asks the updater (timetable-update.service) to check GitHub now.
            try:
                subprocess.Popen(['systemctl', 'start', '--no-block', 'timetable-update.service'])
                return self.send(200, {'ok': True, 'started': True})
            except Exception as e:
                return self.send(500, {'error': str(e)})
        try:
            b = self.body()
        except Exception:
            return self.send(400, {'error': 'bad json'})
        with LOCK:
            try:
                res = self.route(p, b)
            except ValueError as e:
                return self.send(400, {'error': str(e)})
            if res is None:
                return self.send(404, {'error': 'not found'})
            save()
            return self.send(200, dict(res, version=DATA['version']))

    def route(self, p, b):
        t = DATA['today']; L = DATA['library']; R = DATA['routines']
        if p == '/api/today/finish':
            if t['done'] < len(t['steps']):
                t['done'] += 1; t['stepStarted'] = time.time()
            return {'ok': True}
        if p == '/api/today/back':
            t['done'] = max(0, t['done'] - 1); t['stepStarted'] = time.time(); return {'ok': True}
        if p == '/api/today/goto':
            t['done'] = max(0, min(int(b.get('index', 0)), len(t['steps']))); t['stepStarted'] = time.time(); return {'ok': True}
        if p == '/api/today/load':
            if not load_routine(b.get('routine')):
                raise ValueError('unknown routine')
            return {'ok': True}
        if p == '/api/today/clear':
            t.update({'routine': '', 'steps': [], 'done': 0}); return {'ok': True}
        if p == '/api/today/steps':
            steps = [s for s in b.get('steps', []) if isinstance(s, dict) and s.get('lib') in L]
            t['steps'] = [{'lib': s['lib'], **({'label': str(s['label'])[:40]} if s.get('label') else {})} for s in steps]
            nd = max(0, min(int(b.get('done', t['done'])), len(t['steps'])))
            if nd != t['done'] or not t.get('stepStarted'):
                t['stepStarted'] = time.time()
            t['done'] = nd
            return {'ok': True}
        if p == '/api/library/save':
            aid = b.get('id') or new_id('a')
            item = L.get(aid, {'img': 'icon:star'})
            item['label'] = (b.get('label') or item.get('label') or 'activity').strip()[:40]
            item['cat'] = b.get('cat') if b.get('cat') in CATS else item.get('cat', 'Play')
            item['min'] = max(0, min(int(b.get('min', item.get('min', 10)) or 0), 240))
            if b.get('image'):
                old = item.get('img'); item['img'] = save_image(b['image'], re.sub(r'\W', '', aid)); remove_image(old)
            elif b.get('sym'):
                old = item.get('img'); item['img'] = use_symbol(int(b['sym'])); remove_image(old)
            elif b.get('icon'):
                old = item.get('img'); item['img'] = 'icon:' + re.sub(r'[^a-z_]', '', b['icon']); remove_image(old)
            L[aid] = item
            return {'ok': True, 'id': aid}
        if p == '/api/library/delete':
            aid = b.get('id')
            if aid not in L:
                raise ValueError('unknown activity')
            if aid == 'change':
                raise ValueError('the change card cannot be deleted')
            remove_image(L[aid].get('img')); del L[aid]
            for r in R.values():
                r['steps'] = [s for s in r['steps'] if s != aid]
            t['steps'] = [s for s in t['steps'] if s['lib'] != aid]
            t['done'] = min(t['done'], len(t['steps']))
            return {'ok': True}
        if p == '/api/routine/save':
            rid = b.get('id') or new_id('r')
            r = R.get(rid, {})
            r['name'] = (b.get('name') or r.get('name') or 'Routine').strip()[:40]
            st = b.get('start', r.get('start', ''))
            r['start'] = st if re.match(r'^([01]\d|2[0-3]):[0-5]\d$', st or '') else ''
            r['days'] = sorted({int(d) for d in b.get('days', r.get('days', [])) if 0 <= int(d) <= 6})
            r['steps'] = [s for s in b.get('steps', r.get('steps', [])) if s in L]
            w = b.get('when', r.get('when', 'always'))
            r['when'] = w if w in ('always', 'school', 'holiday') else 'always'
            r['tomorrow'] = bool(b.get('tomorrow', r.get('tomorrow', False)))
            R[rid] = r
            return {'ok': True, 'id': rid}
        if p == '/api/settings':
            m = b.get('mode')
            if m not in ('full', 'firstthen'):
                raise ValueError('mode must be full or firstthen')
            DATA.setdefault('settings', {})['mode'] = m
            return {'ok': True}
        if p == '/api/daycard':
            # {date, lib, label?} chooses the card for a day; {date, clear: true} goes back to automatic.
            d = parse_day(b.get('date') or (now().date() + datetime.timedelta(days=1)).isoformat()).isoformat()
            cards = DATA.setdefault('dayCards', {})
            if b.get('clear'):
                cards.pop(d, None)
            else:
                if b.get('lib') not in L:
                    raise ValueError('unknown activity')
                cards[d] = {'lib': b['lib'], 'label': (b.get('label') or '').strip()[:40]}
            today = now().date().isoformat()
            for k in [k for k in cards if k < today]:
                del cards[k]
            return {'ok': True}
        if p == '/api/holidays/save':
            out = []
            for h in b.get('holidays', []):
                a, z = parse_day(h.get('start', '')), parse_day(h.get('end') or h.get('start', ''))
                if z < a:
                    a, z = z, a
                out.append({'name': (h.get('name') or 'Holiday').strip()[:40],
                            'start': a.isoformat(), 'end': z.isoformat()})
            DATA['holidays'] = sorted(out, key=lambda h: h['start'])
            return {'ok': True}
        if p == '/api/routine/delete':
            if b.get('id') not in R:
                raise ValueError('unknown routine')
            del R[b['id']]; return {'ok': True}
        return None

if __name__ == '__main__':
    load()
    threading.Thread(target=scheduler, daemon=True).start()
    print('Timetable running on port %d, data in %s' % (PORT, DATA_DIR), flush=True)
    ThreadingHTTPServer(('0.0.0.0', PORT), H).serve_forever()
