#!/usr/bin/env python3
"""Home visual timetable: wall view + phone editor. Python standard library only."""
import base64, datetime, json, os, re, subprocess, threading, time, uuid
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

APP_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(APP_DIR, 'static')
DATA_DIR = os.environ.get('TIMETABLE_DATA', os.path.join(APP_DIR, 'data'))
IMG_DIR = os.path.join(DATA_DIR, 'img')
DATA_FILE = os.path.join(DATA_DIR, 'data.json')
PORT = int(os.environ.get('TIMETABLE_PORT', '8080'))
os.makedirs(IMG_DIR, exist_ok=True)
BUILD = int(max(os.path.getmtime(os.path.join(STATIC, f)) for f in os.listdir(STATIC)))     # the wall reloads itself after an update

try:
    from zoneinfo import ZoneInfo
    TZ = ZoneInfo(os.environ.get('TIMETABLE_TZ', 'Europe/London'))
except Exception:
    TZ = None

def now():
    return datetime.datetime.now(TZ) if TZ else datetime.datetime.now()

CATS = ['Morning', 'Self care', 'Food', 'School', 'Play', 'Places', 'Bedtime', 'Feelings', 'People', 'Special', 'Support']


def lib(label, cat, minutes, icon):
    return {'label': label, 'cat': cat, 'min': minutes, 'img': 'icon:' + icon}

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
        'ice_cream': lib('ice cream', 'Food', 10, 'ice_cream'),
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
        'playground': lib('playground', 'Places', 45, 'playground'),
        'trampoline_park': lib('trampoline park', 'Places', 60, 'trampoline_park'),
        'scooter_park': lib('scooter park', 'Places', 45, 'scooter_park'),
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
                         'steps': ['snack', 'play', 'tidy', 'tv']},
        'bedtime': {'name': 'Bedtime', 'start': '18:00', 'days': [0, 1, 2, 3, 4, 5, 6], 'tomorrow': True,
                    'steps': ['dinner', 'bath', 'pyjamas', 'teeth', 'story', 'sleep']},
        'weekend_morning': {'name': 'Weekend morning', 'start': '07:30', 'days': [5, 6],
                            'steps': ['toilet', 'breakfast', 'dressed', 'teeth', 'park', 'snack']},
        'holiday_morning': HOLIDAY_MORNING,
    },
    # School holidays: no school routines on these days (holidays,
    # staff training and bank holidays, 2026-27). Edit in Routines > School holidays.
    'holidays': SCHOOL_2026_27,
    # Wall layout: 'full' (today strip, now, next) or 'firstthen' (two big cards).
    'settings': {'mode': 'full'},
    # Cards chosen for particular days, e.g. {'2026-12-24': {'lib': 'home', 'label': "Grandma's"}}.
    'dayCards': {},
    # Plans for particular days, made ahead: {'2026-12-24': {'routines': {rid: {'steps': [...]} | {'skip': True}},
    #   'extra': {xid: {'name', 'start', 'steps'}}}}. Anything not planned uses the usual routines.
    'plans': {},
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
        migrate()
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
    if not any(m.endswith('-2026-27') for m in done):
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
    if 'drawings-back' not in done:
        # A short-lived version swapped the drawings for ARASAAC pictures. Put the drawings back.
        for aid, item in DATA['library'].items():
            img = item.get('img') or ''
            if img.startswith('sym:'):
                item['img'] = 'icon:' + aid if aid in DEFAULT['library'] else 'icon:star'
        done.append('drawings-back')
        save()
    if 'evening-1800' not in done:
        # The evening starts at 18:00 with dinner, and after school at 15:30. Everything else in them stays as it was.
        R, L = DATA['routines'], DATA['library']
        meal = lambda s: s == 'dinner' or L.get(s, {}).get('label', '').strip().lower() in ('dinner', 'tea')
        if 'bedtime' in R:
            old = R.get('after_school', {}).get('steps', [])
            card = next((s for s in R['bedtime']['steps'] + old if meal(s) and s in L), 'dinner')
            L.setdefault(card, json.loads(json.dumps(DEFAULT['library']['dinner'])))
            R['bedtime']['start'] = '18:00'
            R['bedtime']['steps'] = [card] + [s for s in R['bedtime']['steps'] if not meal(s)]
            if 'after_school' in R:
                R['after_school']['steps'] = [s for s in old if not meal(s)]
        if 'after_school' in R:
            R['after_school']['start'] = '15:30'
        done.append('evening-1800')
        save()

    if 'templates' not in done:
        for rid, r in TEMPLATES.items():
            steps = [s for s in r['steps'] if s in DATA['library']]
            if steps:
                DATA['routines'].setdefault(rid, dict(r, steps=steps, days=[], when='always', tomorrow=False))
        done.append('templates')
        save()
    if 'ice-cream' not in done:
        L = DATA['library']
        if not any(x.get('img') == 'icon:ice_cream' for x in L.values()):
            L.setdefault('ice_cream', json.loads(json.dumps(DEFAULT['library']['ice_cream'])))
        done.append('ice-cream')
        save()
    for name, cards in (('playground', ('playground', 'trampoline_park')), ('scooter-park', ('scooter_park',))):
        if name in done:
            continue
        L = DATA['library']
        for card in cards:
            if not any(x.get('img') == 'icon:' + card for x in L.values()):
                L.setdefault(card, json.loads(json.dumps(DEFAULT['library'][card])))
        done.append(name)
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

def tidy_plans():
    """Drop plans for days that have gone, and empty ones."""
    today = now().date().isoformat(); plans = DATA.setdefault('plans', {})
    for k in list(plans):
        pl = plans[k]
        for part in ('routines', 'extra'):
            if part in pl and not pl[part]:
                del pl[part]
        if k < today or not (pl.get('routines') or pl.get('extra')):
            del plans[k]

def save(bump=True):
    if bump:
        DATA['version'] = DATA.get('version', 0) + 1
    tmp = DATA_FILE + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(DATA, f, indent=1)
    os.replace(tmp, DATA_FILE)

# ---- Christmas, Halloween and Easter
def easter(y):
    """Easter Sunday (Gregorian calendar)."""
    a, b, c = y % 19, y // 100, y % 100
    h = (19 * a + b - b // 4 - (b - (b + 8) // 25 + 1) // 3 + 15) % 30
    l = (32 + 2 * (b % 4) + 2 * (c // 4) - h - c % 4) % 7
    m = (a + 11 * h + 22 * l) // 451
    return datetime.date(y, (h + l - 7 * m + 114) // 31, (h + l - 7 * m + 114) % 31 + 1)

# morning: cards slotted into that day's usual morning, as (card, before these cards). They never replace his usual steps.
SPECIAL_DAYS = {
    'christmas': {'day': lambda y: datetime.date(y, 12, 25), 'card': ('christmas', 'Christmas Day'),
                  'morning': [('stocking', ['breakfast', 'dressed']), ('presents', ['play', 'park', 'go_out', 'snack'])],
                  'extra': {'name': 'Christmas Day', 'start': '13:00', 'steps': ['christmas_dinner', 'crackers', 'play', 'tv']},
                  'also': ['santa_snack']},
    'halloween': {'day': lambda y: datetime.date(y, 10, 31), 'card': ('pumpkin', 'Halloween'), 'morning': [],
                  'extra': {'name': 'Halloween', 'start': '16:30', 'steps': ['costume', 'pumpkin', 'trick_or_treat']}, 'also': []},
    'easter': {'day': easter, 'card': ('easter', 'Easter Sunday'),
               'morning': [('egg_hunt', ['play', 'park', 'go_out', 'snack'])], 'extra': None, 'also': []},
}
SPECIAL_CARDS = {
    'christmas': ('Christmas', 'Special'), 'stocking': ('stockings', 'Special'), 'presents': ('presents', 'Special'),
    'christmas_dinner': ('Christmas dinner', 'Food'), 'crackers': ('crackers', 'Special'), 'santa_snack': ("Santa's snack", 'Special'),
    'costume': ('dress up', 'Special'), 'pumpkin': ('pumpkin', 'Special'), 'trick_or_treat': ('trick or treat', 'Special'),
    'easter': ('Easter', 'Special'), 'egg_hunt': ('egg hunt', 'Special'),
}

def special_card(k):
    """The library id for one of these cards: one already there with the same picture, else a new one."""
    L = DATA['library']
    if k in L:
        return k
    if k not in SPECIAL_CARDS:
        return None
    found = next((a for a, it in L.items() if it.get('img') == 'icon:' + k), None)
    if not found:
        L[k] = lib(SPECIAL_CARDS[k][0], SPECIAL_CARDS[k][1], 10, k)
    return found or k

def plan_special_days():
    """Two weeks ahead, makes a plan for a special day. Once only, and never over a plan already made, so it can be changed or removed."""
    today = now().date(); made = DATA.setdefault('specialDays', []); did = False
    for name, s in SPECIAL_DAYS.items():
        for y in (today.year, today.year + 1):
            d = s['day'](y); key = '%s-%d' % (name, y); iso = d.isoformat()
            if key in made or not 0 <= (d - today).days <= 14:
                continue
            made.append(key); did = True
            for k in s['also']:
                special_card(k)
            if iso not in DATA.setdefault('dayCards', {}) and not is_school_day(d):
                DATA['dayCards'][iso] = {'lib': special_card(s['card'][0]), 'label': s['card'][1]}
            if DATA.get('plans', {}).get(iso):
                continue
            plan = {}
            am = next((rid for st, rid in routines_for_day(d) if st < '12:00'), None)
            if am and s['morning'] and not is_school_day(d):
                steps = list(DATA['routines'][am]['steps'])
                for k, before in s['morning']:
                    c = special_card(k)
                    if c not in steps:
                        steps.insert(next((i for i, x in enumerate(steps) if x in before), len(steps)), c)
                plan['routines'] = {am: {'steps': steps}}
            if s['extra']:
                plan['extra'] = {'x_' + name: dict(s['extra'], steps=[c for c in map(special_card, s['extra']['steps']) if c], tomorrow=False)}
            if plan:
                DATA.setdefault('plans', {})[iso] = plan
    return did

def new_id(prefix='a'):
    return prefix + '_' + uuid.uuid4().hex[:8]

def plan_for(d):
    return DATA.get('plans', {}).get(d.isoformat() if hasattr(d, 'isoformat') else d, {})

def routine_on(rid, d):
    """The routine as it will run on day d: its plan for that day if one was made, else the usual one."""
    pl = plan_for(d)
    x = pl.get('extra', {}).get(rid)
    if x:
        return {'name': x['name'], 'start': x.get('start', ''), 'steps': x.get('steps', []), 'tomorrow': bool(x.get('tomorrow')), 'extra': True}
    r = DATA['routines'].get(rid)
    if not r:
        return None
    o = pl.get('routines', {}).get(rid, {})
    if o.get('skip'):
        return None
    return dict(r, steps=o['steps']) if 'steps' in o else r

def routines_for_day(d):
    """[(start, rid)] that run on day d: the usual ones that apply (unless skipped) and that day's specials."""
    pl = plan_for(d); out = []
    for rid, r in DATA['routines'].items():
        if routine_applies(r, d) and not pl.get('routines', {}).get(rid, {}).get('skip') and r.get('start'):
            out.append((r['start'], rid))
    for xid, x in pl.get('extra', {}).items():
        if x.get('start'):
            out.append((x['start'], xid))
    return sorted(out)

MORNING = 5       # sleep can be ticked off from this hour

def is_sleep(step):
    lab = step.get('label') or DATA['library'].get(step.get('lib'), {}).get('label', '')
    return step.get('lib') == 'sleep' or re.search(r'\bsleep\b', lab, re.I) is not None

def ends_with_sleep(t):
    """Bedtime-like: the last step is sleep and the routine shows the next day. Sleep is not finished until morning."""
    if not t.get('steps') or not t.get('date') or not is_sleep(t['steps'][-1]):
        return False
    r = DATA['routines'].get(t.get('routine')) or (DATA.get('plans', {}).get(t['date'], {}).get('extra') or {}).get(t.get('routine')) or {}
    return bool(r.get('tomorrow'))

def star_due(t):
    """The star comes when everything is done, or when only sleep is left."""
    n = len(t['steps'])
    return n > 0 and (t['done'] >= n or n > 1 and t['done'] == n - 1 and ends_with_sleep(t))

def sleep_waiting(t, today):
    return bool(t.get('steps')) and t['done'] == len(t['steps']) - 1 and ends_with_sleep(t) and t['date'] < today

# ---- The week planner: a template (any routine) chosen for the morning, afternoon or evening of a day
PARTS = {'morning': ('00:00', '12:00', '07:30'), 'afternoon': ('12:00', '17:00', '13:00'), 'evening': ('17:00', '24:00', '18:00')}

TEMPLATES = {      # to choose from in the planner; they have no days of their own, so nothing changes until one is chosen
    't_out_morning': {'name': 'Going-out morning', 'start': '07:30', 'steps': ['toilet', 'breakfast', 'dressed', 'teeth', 'shoes', 'car']},
    't_home_afternoon': {'name': 'Afternoon at home', 'start': '13:00', 'steps': ['play', 'drawing', 'snack', 'tv']},
    't_park_afternoon': {'name': 'Park afternoon', 'start': '13:00', 'steps': ['shoes', 'park', 'home', 'snack']},
    't_swim_afternoon': {'name': 'Swimming afternoon', 'start': '13:00', 'steps': ['car', 'swimming', 'home', 'snack']},
    't_shop_afternoon': {'name': 'Shopping afternoon', 'start': '13:00', 'steps': ['shoes', 'shop', 'home', 'play']},
}

def part_of(start):
    return next((p for p, (a, z, _) in PARTS.items() if start and a <= start < z), None)

def usual_in(d, part):
    return [rid for rid, r in DATA['routines'].items() if routine_applies(r, d) and part_of(r.get('start')) == part]

def set_part(d, part, choice, start=''):
    """choice: a routine id, 'usual' or 'none'. Takes the place of everything in that part of day d; other parts stay as they are."""
    r = DATA['routines'].get(choice)
    if choice not in ('usual', 'none') and not r:
        raise ValueError('unknown template')
    if r:
        own = r.get('start') or ''
        start = start or (own if part_of(own) == part else PARTS[part][2])
        if part_of(start) != part:
            raise ValueError('%s is not in the %s' % (start, part))
    pl = DATA.setdefault('plans', {}).setdefault(d.isoformat(), {})
    ex, rs, usual = pl.setdefault('extra', {}), pl.setdefault('routines', {}), usual_in(d, part)
    for x in [x for x, v in ex.items() if part_of(v.get('start')) == part]:
        del ex[x]
    same = r and choice in usual and start == r.get('start')
    for u in usual:
        if choice == 'usual' or same and u == choice:
            rs.pop(u, None)
        else:
            rs[u] = {'skip': True}
    if r and not same:
        # The template is part of the id, so changing today's plan starts the new one even if the old one had begun.
        ex['x_%s_%s' % (part, choice)] = {'name': r['name'], 'start': start, 'steps': list(r['steps']), 'tomorrow': bool(r.get('tomorrow')), 'tpl': choice}

def special_dates():
    y = now().year
    return {s['day'](n) for s in SPECIAL_DAYS.values() for n in (y, y + 1)}

def copy_week(src, dst):
    """Makes the week starting dst look like the one starting src. Leaves alone the past, Christmas Day and the like, and any
    day where one is a school day and the other is not. Returns the days left alone."""
    left, today, special = [], now().date(), special_dates()
    for i in range(7):
        a, b = src + datetime.timedelta(days=i), dst + datetime.timedelta(days=i)
        if b < today or a < today and not plan_for(a) or a in special or b in special or is_school_day(a) != is_school_day(b):
            left.append(b.isoformat()); continue
        # The two days are the same kind, so the same usual routines apply and the plan can be copied as it is.
        pl = json.loads(json.dumps(plan_for(a)))
        if pl:
            DATA.setdefault('plans', {})[b.isoformat()] = pl
        else:
            DATA.get('plans', {}).pop(b.isoformat(), None)
    return left

def load_routine(rid):
    r = routine_on(rid, now().date())
    if not r:
        r = DATA['routines'].get(rid)
    if not r:
        return False
    t = DATA['today']
    t.update({'date': now().date().isoformat(), 'routine': rid, 'routineName': r['name'],
              'steps': [{'lib': s} for s in r['steps'] if s in DATA['library']],
              'done': 0, 'stepStarted': time.time(), 'star': False})
    return True

def start_routine(rid):
    """Start a routine now, by the clock or by hand. A sleep still waiting from last night goes in front of a morning one.
    One started early by hand is not started again at its usual time, so nothing he has ticked is lost."""
    n = now(); t = DATA['today']; today = n.date().isoformat()
    slept = sleep_waiting(t, today) and n.hour < 12 and dict(t['steps'][-1])
    if not load_routine(rid):
        return False
    if slept and not any(is_sleep(x) for x in t['steps']):
        t['steps'].insert(0, slept)
    if t.get('autoDate') != today:
        t['autoDate'] = today; t['autoLoaded'] = []
    for start, r in routines_for_day(n.date()):
        early = int(start[:2]) * 60 + int(start[3:5]) - (n.hour * 60 + n.minute)
        if r == rid and 0 < early <= 300 and rid not in t['autoLoaded']:
            t['autoLoaded'].append(rid)
    return True

def scheduler():
    """Loads each routine automatically at its start time on its days."""
    checked = ''
    while True:
        try:
            with LOCK:
                n = now(); today = n.date().isoformat(); hm = n.strftime('%H:%M')
                t = DATA['today']
                if t.get('autoDate') != today:
                    t['autoDate'] = today; t['autoLoaded'] = []
                if today != checked:
                    checked = today
                    if plan_special_days():
                        save()
                due = [(st, rid) for st, rid in routines_for_day(n.date()) if st <= hm and rid not in t['autoLoaded']]
                if due:
                    due.sort()
                    for _, rid in due:
                        t['autoLoaded'].append(rid)
                    # only start the latest routine that is due, and only within 3 hours of its start
                    start, rid = due[-1]
                    sh, sm = map(int, start.split(':'))
                    if (n.hour * 60 + n.minute) - (sh * 60 + sm) <= 180:
                        start_routine(rid)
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
    return {'routine': t.get('routineName') or r.get('name', ''), 'step': d, 'total': len(steps),
            'all_done': bool(steps) and d >= len(steps), 'now': info(d), 'next': info(d + 1),
            'state': (info(d) or {}).get('label') or ('all done' if steps else 'idle'),
            'school_day': is_school_day(now().date()),
            'tomorrow': day_card(now().date() + datetime.timedelta(days=1)), 'next_routine': next_routine()}

def next_routine():
    """The next routine to start by itself, within a week."""
    n = now()
    for add in range(7):
        d = n.date() + datetime.timedelta(days=add)
        for start, rid in routines_for_day(d):
            if add or start > n.strftime('%H:%M'):
                r = routine_on(rid, d)
                if r:
                    return {'name': r['name'], 'start': start, 'date': d.isoformat()}
    return None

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

MIME = {'.woff2': 'font/woff2', '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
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
            return self.file(os.path.join(STATIC, os.path.basename(p)), cache=p.endswith('.woff2'))
        if p.startswith('/img/'):
            return self.file(os.path.join(IMG_DIR, os.path.basename(p)), cache=True)
        if p == '/api/data':
            since = parse_qs(u.query).get('since', [''])[0]
            with LOCK:
                if since and since == str(DATA['version']):
                    return self.send(200, {'version': DATA['version'], 'same': True, 'server_time': time.time(), 'build': BUILD})
                return self.send(200, dict(DATA, cats=CATS, server_time=time.time(), build=BUILD))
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
            # The wall says which step it was finishing, so a press sent twice over a poor connection only counts once.
            if 'from' in b:
                if b.get('from') != t['done'] or b.get('routine', t.get('routine')) != t.get('routine') or (b.get('star') and not t.get('star')):
                    return {'ok': True, 'late': True}
                if not b.get('star'):
                    t['star'] = False                         # the star was not on the board any more (last night's, say), so the press is for the step
            if t.get('star'):
                t['star'] = False                             # the star has been seen: on to the next day's card
            elif t['done'] < len(t['steps']):
                t['done'] += 1; t['stepStarted'] = time.time(); t['star'] = star_due(t)
            else:
                t['star'] = False
            return {'ok': True}
        if p == '/api/today/back':
            t['done'] = max(0, t['done'] - 1); t['stepStarted'] = time.time(); t['star'] = False; return {'ok': True}
        if p == '/api/today/goto':
            t['done'] = max(0, min(int(b.get('index', 0)), len(t['steps']))); t['stepStarted'] = time.time(); t['star'] = star_due(t); return {'ok': True}
        if p == '/api/today/load':
            if not start_routine(b.get('routine')):
                raise ValueError('unknown routine')
            return {'ok': True}
        if p == '/api/today/clear':
            t.update({'routine': '', 'steps': [], 'done': 0}); return {'ok': True}
        if p == '/api/today/steps':
            steps = [s for s in b.get('steps', []) if isinstance(s, dict) and s.get('lib') in L]
            t['steps'] = [{'lib': s['lib'], **({'label': str(s['label'])[:40]} if s.get('label') else {})} for s in steps]
            nd = max(0, min(int(b.get('done', t['done'])), len(t['steps'])))
            if nd != t['done'] or not t.get('stepStarted'):
                t['stepStarted'] = time.time(); t['star'] = None
            t['done'] = nd
            if t.get('star') is None:
                t['star'] = star_due(t)
            return {'ok': True}
        if p == '/api/library/save':
            aid = b.get('id') or new_id('a')
            item = L.get(aid, {'img': 'icon:star'})
            item['label'] = (b.get('label') or item.get('label') or 'activity').strip()[:40]
            item['cat'] = b.get('cat') if b.get('cat') in CATS else item.get('cat', 'Play')
            item['min'] = max(0, min(int(b.get('min', item.get('min', 10)) or 0), 240))
            if b.get('image'):
                old = item.get('img'); item['img'] = save_image(b['image'], re.sub(r'\W', '', aid)); remove_image(old)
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
            # Days already planned with this template follow its new steps, unless that day was changed by hand.
            for d, pl in DATA.get('plans', {}).items():
                for x in pl.get('extra', {}).values():
                    if x.get('tpl') == rid and d > now().date().isoformat():
                        x.update(name=r['name'], steps=list(r['steps']), tomorrow=r['tomorrow'])
            return {'ok': True, 'id': rid}
        if p == '/api/settings':
            if b.get('theme') in ('auto', 'off'):
                DATA.setdefault('settings', {})['theme'] = b['theme']
                return {'ok': True}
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
        if p == '/api/plan/routine':
            # {date, id, steps} changes a usual routine for that day; {skip: true} leaves it out; {reset: true} goes back.
            d = parse_day(b.get('date', '')).isoformat(); rid = b.get('id')
            if rid not in R:
                raise ValueError('unknown routine')
            pl = DATA.setdefault('plans', {}).setdefault(d, {})
            rs = pl.setdefault('routines', {})
            if b.get('reset'):
                rs.pop(rid, None)
            elif b.get('skip'):
                rs[rid] = {'skip': True}
            else:
                rs[rid] = {'steps': [x for x in b.get('steps', []) if x in L]}
            tidy_plans()
            return {'ok': True}
        if p == '/api/plan/part':
            # {dates: [...], part, choice: routine id | 'usual' | 'none', start?} fills one part of one or more days.
            if b.get('part') not in PARTS:
                raise ValueError('unknown part of the day')
            days = [parse_day(x) for x in b.get('dates', [])][:14]
            for d in days:
                if d < now().date():
                    raise ValueError('that day has gone')
            for d in days:
                st = b.get('start') or ''
                set_part(d, b['part'], b.get('choice'), st if re.match(r'^([01]\d|2[0-3]):[0-5]\d$', st) else '')
            tidy_plans()
            return {'ok': True}
        if p == '/api/plan/copyweek':
            a, z = parse_day(b.get('from', '')), parse_day(b.get('to', ''))
            if a.weekday() or z.weekday() or a == z:
                raise ValueError('weeks start on a Monday')
            left = copy_week(a, z); tidy_plans()
            return {'ok': True, 'left': left}
        if p == '/api/plan/extra':
            # {date, id?, name, start, steps, tomorrow?} adds or changes something special for that day.
            d = parse_day(b.get('date', '')).isoformat()
            pl = DATA.setdefault('plans', {}).setdefault(d, {})
            ex = pl.setdefault('extra', {})
            xid = b.get('id') or new_id('x')
            st = b.get('start', '')
            ex[xid] = {'name': (b.get('name') or 'Special day').strip()[:40],
                       'start': st if re.match(r'^([01]\d|2[0-3]):[0-5]\d$', st or '') else '',
                       'steps': [x for x in b.get('steps', []) if x in L], 'tomorrow': bool(b.get('tomorrow'))}
            tidy_plans()
            return {'ok': True, 'id': xid}
        if p == '/api/plan/extra/delete':
            d = parse_day(b.get('date', '')).isoformat()
            DATA.get('plans', {}).get(d, {}).get('extra', {}).pop(b.get('id'), None)
            tidy_plans()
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
