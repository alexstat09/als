// ════════════════════════════════════════════════════════════════
// Daily smart reminders — the cron brain.
// Hit once an hour by a QStash schedule. Reads the user's prefs + synced
// data straight from Supabase, works out the LOCAL hour (DST-safe via the
// stored IANA timezone), and fires only the reminders that are (a) scheduled
// for this hour, (b) not already sent today, and (c) actually RELEVANT
// (weigh-in only if not logged, training only if 3+ days off, etc.).
// Pushes go out via web-push to every stored subscription; the rest-timer
// path is untouched. Safe to hit repeatedly — everything is deduped per day.
// ════════════════════════════════════════════════════════════════
'use strict';
var webpush = require('web-push');
var supa = require('./_supa');
var auth = require('./_auth');
var vault = require('./_vault');
var movies = require('./_movies');
var yt = require('./_youtube');
var tt = require('./_tiktok');
var prices = require('./_prices');
var garmin = require('./_garmin');
// The Εργασίες page (ergasies.html) asks for a ROLE, never a model — _model.js
// picks the strongest one still alive behind the free 'text' chain.
var model = require('./_model');
// «Η μέρα μου» (Chrissie): her phone reminders. The page plans, _mera.js only sends.
var mera = require('./_mera');

function pad(n) { return n < 10 ? '0' + n : '' + n; }

// Local YYYY-MM-DD + 0–23 hour in the given timezone (handles DST + midnight).
function localParts(tz) {
  try {
    var parts = {};
    new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    return { dateKey: parts.year + '-' + parts.month + '-' + parts.day, hour: parseInt(parts.hour, 10) % 24 };
  } catch (e) {
    var d = new Date();
    return { dateKey: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), hour: d.getHours() };
  }
}

function tsToDateKey(ts, tz) {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts)); }
  catch (e) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
}

function daysBetween(aKey, bKey) {
  var a = aKey.split('-').map(Number), b = bKey.split('-').map(Number);
  return Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(b[0], b[1] - 1, b[2])) / 86400000);
}

// Day-of-week (0=Sun..6=Sat) and the Monday-of-this-week key, from a YYYY-MM-DD.
function dowOf(dk) { var p = dk.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay(); }
function mondayOf(dk) {
  var p = dk.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  var back = (d.getUTCDay() + 6) % 7; // Mon→0, Sun→6
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}

// Proactive intelligence: is recovery clearly slipping AND now low? Returns
// { n, drop, latest } only when it's worth a heads-up — never on a single dip
// or while recovery is still high. Mirrors the in-app rec-down insight.
function recoveryDipFrom(sleepLogs) {
  var rec = (sleepLogs || []).filter(function (e) { return e && e.dateKey && typeof e.recovery === 'number'; })
    .sort(function (a, b) { return a.dateKey.localeCompare(b.dateKey); }).slice(-7).map(function (e) { return e.recovery; });
  if (rec.length < 4) return null;
  var first = rec[0], latest = rec[rec.length - 1], prev = rec[rec.length - 2];
  if ((first - latest) >= 10 && latest < 62 && latest <= prev) return { n: rec.length, drop: Math.round(first - latest), latest: Math.round(latest) };
  return null;
}

// ⚠️ ΤΡΙΤΟ ΑΝΤΙΓΡΑΦΟ ΤΟΥ ΙΔΙΟΥ ΔΥΟ-ΓΡΑΜΜΩΝ ΚΑΝΟΝΑ, ΚΑΙ ΓΡΑΜΜΕΝΟ ΩΣΤΕ ΝΑ
// ΒΡΙΣΚΕΤΑΙ ΜΕ grep: το `_deletes` γράφεται από το sync.js και διαβάζεται από
// το `liveOnly()` του api/mcp.js. Ένα σβησμένο στοιχείο ΜΕΝΕΙ στον
// αποθηκευμένο χάρτη με την ταφόπλακά του δίπλα, και κάθε αναγνώστης το
// φιλτράρει — εκτός από όποιον δεν συμμετέχει στο πρωτόκολλο (σταθερή αρχή 23:
// έτσι το MCP έλεγε 4.671 kcal ενώ η εφαρμογή έλεγε 1.461).
// ⭐ ΑΝΤΙΓΡΑΦΕΤΑΙ ΚΑΤΑ ΛΕΞΗ, ΠΟΤΕ «ΒΕΛΤΙΩΜΕΝΟ»: μια ταφόπλακα T καταπίνει ένα
// στοιχείο ΕΚΤΟΣ αν ξαναμπήκε ΜΕΤΑ το T. Δεν αντιγράφεται ολόκληρο το
// αναδρομικό `liveOnly` επειδή εδώ διαβάζεται ΑΚΡΙΒΩΣ ΕΝΑ δηλωμένο μονοπάτι
// (`_deletes['hw:v1'].tasks`) — δύο αντίγραφα ενός αναδρομικού περιπάτου θα
// ήταν δύο πρωτόκολλα με καθυστέρηση (σταθερή αρχή 15/25).
function addedAt(v) { if (typeof v === 'number') return v; if (v && typeof v === 'object') return (+v.ts || +v._ts || 0); return 0; }
function tombed(tnode, key, val) { if (!tnode) return false; var t = tnode[key]; if (typeof t !== 'number') return false; return addedAt(val) <= t; }

// Names the still-due supplements in a window into one push line.
function suppBody(list) {
  if (!list || !list.length) return '';
  var names = list.length <= 3 ? list.join(', ') : (list.slice(0, 2).join(', ') + ' +' + (list.length - 2) + ' more');
  return names + '. Tap to take ' + (list.length > 1 ? 'them' : 'it') + ' — 10 seconds and it’s logged.';
}

// Each reminder: when it fires by default, whether it's relevant today, and
// the line Nova sends. Mirrors the conditions in nova-coach.js so the push
// matches what the in-app coach would say.
var REMINDERS = [
  { id: 'weighin', defHour: 12, title: 'Weigh-in ⚖️',
    cond: function (c) { return !c.weighedToday; },
    body: function () { return 'Step on the scale — 10 seconds keeps your recomp trend honest.'; } },

  { id: 'training', defHour: 14, title: 'Time to move 💪',
    cond: function (c) { return c.daysSinceTraining != null && c.daysSinceTraining >= 3; },
    body: function (c) { return "It's been " + c.daysSinceTraining + ' days since your last session. Even a short one keeps momentum.'; } },

  { id: 'recovery', defHour: 9, title: 'Recovery check 🪫',
    cond: function (c) { return !!c.recoveryDip; },
    body: function (c) { var d = c.recoveryDip || {}; return 'Your recovery has slipped about ' + d.drop + ' points over your last ' + d.n + ' mornings (now ' + d.latest + '). Today’s a day to go lighter or rest — and protect tonight’s sleep.'; } },

  { id: 'protein', defHour: 19, title: 'Protein check 🍗',
    cond: function (c) { return c.proteinTarget > 0 && c.protein < c.proteinTarget * 0.7; },
    body: function (c) { return Math.round(c.protein) + 'g so far — aim for ~' + c.proteinTarget + 'g. Get a hit in to grow while you lean out.'; } },

  { id: 'caffeine', defHour: 14, title: 'Caffeine cutoff ☕️',
    cond: function (c) { return c.cafToday > 0; },
    body: function (c) { return "You're at " + Math.round(c.cafToday) + "mg today — cut it off now and tonight's sleep (and tomorrow's lifts) will thank you."; } },

  // Supplement windows — fire at Alex's real timing (morning ~10, afternoon ~17,
  // night ~23) and only when that window still has UNTAKEN daily supps. The body
  // names exactly what's left, so the push doubles as the checklist.
  { id: 'supp-morning', defHour: 10, title: 'Morning stack 🌅',
    cond: function (c) { return c.suppMorning && c.suppMorning.length > 0; },
    body: function (c) { return suppBody(c.suppMorning); } },

  { id: 'supp-lunch', defHour: 17, title: 'Afternoon stack 🍽️',
    cond: function (c) { return c.suppLunch && c.suppLunch.length > 0; },
    body: function (c) { return suppBody(c.suppLunch); } },

  { id: 'supp-evening', defHour: 23, title: 'Night stack 🌙',
    cond: function (c) { return c.suppEvening && c.suppEvening.length > 0; },
    body: function (c) { return suppBody(c.suppEvening); } },

  // ⭐ Η ΣΥΛΛΗΨΗ — 18:00, ΤΗ ΣΤΙΓΜΗ ΠΟΥ ΒΓΑΙΝΕΙ ΑΠΟ ΤΟ ΦΡΟΝΤΙΣΤΗΡΙΟ.
  // Η μόνη υπενθύμιση με ΠΡΟΟΡΙΣΜΟ: ανοίγει κατευθείαν στο πεδίο σύλληψης, όχι
  // στη σελίδα. Αν η εργασία δεν μπαίνει, το μισό homework.html είναι για πάντα
  // άδειο — γι' αυτό η σύλληψη είναι υπαρξιακή και όχι ευκολία.
  // ⚠️ ΤΟ `url` ΕΙΝΑΙ ΔΗΛΩΜΕΝΟ ΒΑΘΥ LINK, ΟΧΙ ΕΠΙΝΟΗΜΕΝΟ: το `#capture` υπάρχει
  // στον πίνακα DOORS της homework.html και το κλειδώνει το
  // tests/homework-plan.test.js και από τις δύο μεριές. Ένα hash που καμία
  // σελίδα δεν διαβάζει είναι αδιέξοδο που φοράει κουμπί.
  // ⚠️ Δεν χτυπάει αν έχει ΗΔΗ γράψει κάτι σήμερα, και δεν χτυπάει Σαββατοκύριακο
  // — το φροντιστήριο είναι Δευτέρα–Παρασκευή, όπως το δηλώνει το `PLAN.schoolDays`
  // της ίδιας της σελίδας. Μια υπενθύμιση που χτυπάει όταν δεν ισχύει είναι μια
  // υπενθύμιση που κλείνει.
  { id: 'homework', defHour: 18, title: 'Τι σου έδωσαν σήμερα; 📓',
    url: 'homework.html#capture',
    cond: function (c) { return c.schoolDay && !c.capturedToday; },
    body: function (c) {
      return c.openTasks > 0
        ? ('Γράψε τη γραμμή πριν τη ξεχάσεις — μία πρόταση αρκεί. Έχεις ήδη ' + c.openTasks + ' ανοιχτ' + (c.openTasks === 1 ? 'ή' : 'ές') + '.')
        : 'Γράψε τη γραμμή πριν τη ξεχάσεις — μάθημα, ενότητα, προθεσμία. Δέκα δευτερόλεπτα.';
    } },

  { id: 'journal', defHour: 22, title: 'Close out your day 🧭',
    cond: function (c) { return c.habitsLeft > 0 || !c.journaledToday; },
    body: function (c) {
      if (c.habitsLeft > 0 && !c.journaledToday) return c.habitsLeft + ' habit' + (c.habitsLeft > 1 ? 's' : '') + ' left and no journal yet — finish strong.';
      if (c.habitsLeft > 0) return c.habitsLeft + ' habit' + (c.habitsLeft > 1 ? 's' : '') + ' left to close out today.';
      return 'Two honest lines on today before bed — what you did, what you’re grateful for.';
    } },

  // Opt-in. Fires ~1h before the bedtime derived from the sleep profile.
  { id: 'winddown', defHour: 22, title: 'Wind down 🌙',
    cond: function () { return true; },
    body: function (c) { return c.bedtimeTarget
      ? ('Aim to be in bed by ' + c.bedtimeTarget + ' for ' + c.sleepNeed + 'h — wind down now: screens off, lights low.')
      : 'Start winding down — screens off, lights low. Sleep is your #1 lever.'; } },

  // Weekly — Monday morning. Pushes the #1 cross-domain insight the app
  // computed (stored client-side in the 'insight' row). Deduped per week.
  { id: 'weekly', defHour: 9, weekly: true, dow: 1, title: 'Your week in focus 🧠',
    cond: function (c) { return !!c.topInsight; },
    body: function (c) { var t = c.topInsight; return (t.text || '') + (t.action ? '  → ' + t.action : ''); } }
];

// Pull the user's data rows and reduce to the few facts the reminders need.
async function buildContext(tz, today) {
  var poc = await supa.readRow('po-coach');   // po_workouts, po_coach_weights
  var nut = await supa.readRow('nutrition');  // nut:logs
  var caf = await supa.readRow('caffeine');   // caf:logs
  var idn = await supa.readRow('identity');   // habits:list, habits:log, journal:entries
  var hlt = await supa.readRow('health');     // po_water_v1 (for body weight → protein target)

  var weights = poc['po_coach_weights'] || [];
  var weighedToday = weights.some(function (e) { return e && e.dateKey === today; });

  var lastDate = null;
  (poc['po_workouts'] || []).forEach(function (w) { if (w && w.date && (!lastDate || w.date > lastDate)) lastDate = w.date; });
  var daysSinceTraining = lastDate ? daysBetween(today, lastDate) : null;

  var weightKg = (((hlt['po_water_v1'] || {}).profile) || {}).weightKg || 75;
  var proteinTarget = Math.round(weightKg * 2);
  var protein = 0;
  (nut['nut:logs'] || []).forEach(function (l) { if (l && (l.dateKey ? l.dateKey === today : (l.ts && tsToDateKey(l.ts, tz) === today))) protein += (l.p || 0); });

  var cafToday = 0;
  (caf['caf:logs'] || []).forEach(function (l) { if (l && l.ts && tsToDateKey(l.ts, tz) === today) cafToday += (l.mg || 0); });

  var hbList = idn['habits:list'] || [], hbToday = (idn['habits:log'] || {})[today] || {};
  var habitsDone = hbList.filter(function (h) { return h && hbToday[h.id]; }).length;
  var habitsLeft = Math.max(0, hbList.length - habitsDone);

  var jToday = (idn['journal:entries'] || []).find(function (e) { return e && e.dateKey === today; });
  var journaledToday = !!(jToday && (((jToday.reflection || '').trim()) || ((jToday.gratitude || '').trim())));

  // Supplement stack — items + today's taken map live in the 'health' row
  // (supps.html syncs them under appKey 'health'). The window reminders fire at
  // hours >= 6, where the 6 AM-rollover taken key == the plain local date, so
  // 'stack:taken:'+today is the right bucket. List the still-UNTAKEN daily items
  // per window; "anytime" (creatine) rides along with morning so it surfaces early.
  var stackItems = hlt['stack:items'] || [];
  var stackTaken = hlt['stack:taken:' + today] || {};
  function suppDue(windows) {
    return stackItems.filter(function (i) {
      return i && i.id && i.name && windows.indexOf(i.window || 'anytime') !== -1 && !stackTaken[i.id];
    }).map(function (i) { return i.name + (i.dose ? ' (' + i.dose + ')' : ''); });
  }
  var suppMorning = suppDue(['morning', 'anytime']);
  var suppLunch = suppDue(['lunch']);
  var suppEvening = suppDue(['evening']);

  // ⭐ ΤΟ ΧΡΕΟΣ — ό,τι χρειάζεται η υπενθύμιση της ΣΥΛΛΗΨΗΣ, και τίποτε άλλο.
  // Ο ΜΟΝΟΣ λόγος που ο server διαβάζει το `hw:v1` είναι για να ΜΗΝ χτυπήσει
  // όταν έχει ήδη γράψει σήμερα. Δεν παίρνει καμία απόφαση για τη σελίδα.
  var hwRow = await supa.readRow('homework');
  var hwTasks = ((hwRow || {})['hw:v1'] || {}).tasks || {};
  var hwTomb = (((hwRow || {})._deletes || {})['hw:v1'] || {}).tasks || null;
  var capturedToday = false, openTasks = 0;
  Object.keys(hwTasks).forEach(function (id) {
    var t = hwTasks[id];
    if (!t || typeof t !== 'object' || !t.id) return;
    if (tombed(hwTomb, id, t)) return;
    if (t.ts && tsToDateKey(t.ts, tz) === today) capturedToday = true;
    if (!t.done) openTasks++;
  });
  // Δευτέρα–Παρασκευή, ΑΚΡΙΒΩΣ όπως το δηλώνει το `PLAN.schoolDays` της
  // homework.html. ⚠️ ΑΛΛΑΖΕΙ ΟΤΑΝ ΑΝΟΙΞΕΙ ΤΟ ΣΧΟΛΕΙΟ, ΜΕΣΑ ΣΕΠΤΕΜΒΡΙΟΥ 2026 —
  // και τότε αλλάζει ΚΑΙ ΕΔΩ ΚΑΙ ΕΚΕΙ, στο ίδιο commit.
  var schoolDow = dowOf(today);
  var schoolDay = schoolDow >= 1 && schoolDow <= 5;

  var recoveryDip = recoveryDipFrom((await supa.readRow('sleep'))['sleep:logs']);

  // Weekly insight (computed in-app, stored in the 'insight' row). Ignore if
  // stale (>14d) so we never push a pattern that no longer reflects the data.
  var insRow = await supa.readRow('insight');
  var topInsight = (insRow && insRow['insight:top']) ? insRow['insight:top'] : null;
  if (topInsight && topInsight.ts && (Date.now() - topInsight.ts > 14 * 86400000)) topInsight = null;
  if (topInsight && !((topInsight.text || '').trim())) topInsight = null;

  return { weighedToday: weighedToday, daysSinceTraining: daysSinceTraining,
    protein: protein, proteinTarget: proteinTarget, cafToday: cafToday,
    habitsLeft: habitsLeft, journaledToday: journaledToday, recoveryDip: recoveryDip,
    topInsight: topInsight,
    capturedToday: capturedToday, openTasks: openTasks, schoolDay: schoolDay,
    suppMorning: suppMorning, suppLunch: suppLunch, suppEvening: suppEvening };
}

// ── Garmin → intervals.icu courier ─────────────────────────────────
// Chrissie links Garmin→intervals.icu once (OAuth). This dumb courier polls
// intervals for new RUN activities, downloads each ORIGINAL watch file as a FIT,
// and drops the raw bytes (base64) into an app_state 'run:inbox' row. The APP
// drains that inbox through its own tested FIT pipeline (parse + dupe-safe heal),
// so the server never parses or touches her actual run data — no clobber risk.
// Idempotent: 'doneIds' stops re-downloads; the client acks consumed ids in
// 'run:inbox-ack' so the server prunes delivered items. No 13th function: folded
// into the hourly reminder cron, and the app can trigger an instant check (?icu=1).
function icuLooksLikeActivity(b) {
  if (!b || b.length < 12) return false;
  if (b[0] === 0x1f && b[1] === 0x8b) return true;                                   // gzip (.gz)
  if (b[0] === 0x50 && b[1] === 0x4b) return true;                                   // zip (PK)
  if (b[8] === 0x2e && b[9] === 0x46 && b[10] === 0x49 && b[11] === 0x54) return true; // ".FIT"
  var head = Buffer.from(b.slice(0, 96)).toString('utf8');
  return /<\?xml|<TrainingCenterDatabase|<gpx/i.test(head);                          // tcx / gpx
}
// ── WELLNESS courier — intervals.icu leg (the FALLBACK) ────────────────────
// Chrissie wanted everything her watch measures to arrive on its own, like her
// runs do. This leg comes down the same wire as her runs: intervals keeps one
// wellness record per day that Garmin fills. Verified against her real account
// 2026-07-16 — what it actually carries is:
//     sleepSecs (6h16m) · sleepScore (66) · restingHR (51) · hrv rMSSD (44) · steps
// and, importantly, NOT bed/wake times, NOT stages, NOT continuity. intervals is
// a training platform: it distils Garmin's night into a duration, so there is no
// timeline to import. Confirmed twice over — intervals' own forum says sleep
// onset/offset must be typed in by hand, because Garmin's partner API never
// sends it.
//
// That gap is why _garmin.js exists and goes to the source. This leg STAYS as
// the fallback: it needs no credentials and cannot be broken by Garmin retiring
// OAuth1 on 2026-12-31, so on the day the rich leg dies her nights keep landing.
//
// TWO RULES, and they bind both legs:
//  1. MEASUREMENTS only. Garmin's own sleepScore is a VERDICT from a black box.
//     It is carried as `garminScore` for comparison and must NEVER feed her
//     score, or there are two scores disagreeing and the circularity that got
//     sleep.html rebuilt on 2026-07-14 is back.
//  2. Delivered to the RUNNER's account, never the owner's. Alex has no watch;
//     nothing here can reach his rows or change his dashboard.
//
// Returns items; it does NOT write. publishSleepInbox() below is the single
// writer, so the two legs can never race each other over one row.
async function icuWellnessItems() {
  var ATH = (process.env.ICU_ATHLETE_ID || '').trim(), KEY = (process.env.ICU_API_KEY || '').trim();
  if (!ATH || !KEY) return [];
  var authHeader = 'Basic ' + Buffer.from('API_KEY:' + KEY).toString('base64');
  function ymd(d) { return d.toISOString().slice(0, 10); }
  var now = Date.now();
  // 21 days: enough to backfill her sleep-debt window after a break, cheap enough
  // to re-pull hourly.
  var url = 'https://intervals.icu/api/v1/athlete/' + encodeURIComponent(ATH) +
    '/wellness?oldest=' + ymd(new Date(now - 21 * 86400000)) + '&newest=' + ymd(new Date(now + 86400000));
  var r;
  try { r = await fetch(url, { headers: { Authorization: authHeader } }); }
  catch (e) { throw new Error('wellness fetch failed'); }
  if (!r.ok) throw new Error('wellness ' + r.status);
  var rows; try { rows = await r.json(); } catch (e) { throw new Error('wellness not json'); }
  if (!Array.isArray(rows)) throw new Error('wellness not array');

  var items = [];
  rows.forEach(function (w) {
    if (!w || !w.id) return;
    var it = { dateKey: String(w.id).slice(0, 10) }, any = false;
    if (w.sleepSecs > 0)  { it.asleepMeasured = Math.round((w.sleepSecs / 3600) * 100) / 100; any = true; }
    if (w.restingHR > 0)  { it.restingHR = w.restingHR; any = true; }
    if (w.hrv > 0)        { it.hrv = w.hrv; any = true; }
    if (w.sleepScore > 0) { it.garminScore = w.sleepScore; any = true; }   // comparison ONLY
    if (any) items.push(it);
  });
  return items;
}

// ── THE SINGLE WRITER of sleep:inbox ───────────────────────────────────────
// Two legs feed her sleep and exactly one function writes it, because two
// writers on one row is a clobber waiting to happen.
//
// PRECEDENCE, field by field: Garmin > intervals > what was already delivered.
// Never wholesale — a null from the rich leg (her watch reports no SpO2) must
// not erase a real value the poor leg had. Only non-null wins.
//
// CARRY-FORWARD: the Garmin leg fetches only TODAY plus any gap, so previously
// delivered nights would vanish from a rolling snapshot if we rebuilt it from
// scratch each tick. Past Garmin nights are carried over from the previous row;
// past intervals nights are not, because that leg re-pulls its whole 21 days
// anyway and stale copies would only fight the fresh ones.
//
// Idempotent by date: a rolling snapshot keyed by dateKey, NOT a queue. Nothing
// to ack, nothing to prune, re-running is free — unlike the activity courier,
// which must track doneIds because FIT downloads are expensive and one-shot.
var INBOX_DAYS = 30;

function mergeInto(map, items, tag) {
  (items || []).forEach(function (it) {
    if (!it || !it.dateKey) return;
    var cur = map[it.dateKey] || (map[it.dateKey] = { dateKey: it.dateKey });
    Object.keys(it).forEach(function (k) {
      if (it[k] === null || it[k] === undefined) return;   // never let a gap erase a reading
      cur[k] = it[k];
    });
    if (tag) cur.measuredBy = tag;
  });
}

async function publishSleepInbox() {
  var runner = supa.RUNNER_ID || undefined;
  var prev = await supa.readRow('sleep:inbox', runner);
  var prevItems = (prev && Array.isArray(prev.items)) ? prev.items : [];

  // Which nights has the rich leg already delivered? Those need no re-fetch.
  var have = {}, carried = [];
  prevItems.forEach(function (it) {
    if (it && it.dateKey && it.measuredBy === 'garmin') { have[it.dateKey] = 1; carried.push(it); }
  });

  // Each leg in its OWN try. They are independent deliveries: a Garmin outage
  // must not cost her the intervals duration, and vice versa.
  var icuItems = [], icuErr = null;
  try { icuItems = await icuWellnessItems(); }
  catch (e) { icuErr = String((e && e.message) || e); }

  var gItems = [], gErr = null, gConf = garmin.configured();
  if (gConf) {
    try {
      var got = await garmin.recentNights({ have: have });
      gItems = got.items;
      if (got.errors && got.errors.length) gErr = got.errors.join(' | ');
    } catch (e) { gErr = String((e && e.message) || e); }
  }

  var map = {};
  mergeInto(map, icuItems, null);        // fallback leg first…
  mergeInto(map, carried, 'garmin');     // …then what the watch already told us…
  mergeInto(map, gItems, 'garmin');      // …then tonight's fresh reading, which wins.

  var cutoff = new Date(Date.now() - INBOX_DAYS * 86400000).toISOString().slice(0, 10);
  var items = Object.keys(map).filter(function (k) { return k >= cutoff; })
    .sort().map(function (k) { return map[k]; });

  // A read that failed must NEVER be published as an empty snapshot — that is
  // how this project once "lost" a device's worth of data. If both legs came
  // back with nothing and we previously had something, keep what we had.
  if (!items.length) {
    return { wellness: 0, garmin: gConf ? (gErr || 'no nights') : 'not configured', icu: icuErr || 'no rows',
      kept: prevItems.length, skippedWrite: true };
  }

  var sig = JSON.stringify(items);
  var rich = items.filter(function (it) { return it.measuredBy === 'garmin'; }).length;
  if (prev && prev.sig === sig) {
    return { wellness: items.length, rich: rich, unchanged: true, garminError: gErr, icuError: icuErr };
  }
  await supa.writeRow('sleep:inbox', { items: items, sig: sig, at: new Date().toISOString() }, runner);
  return { wellness: items.length, rich: rich, wrote: true, garminError: gErr, icuError: icuErr };
}

async function icuCheck() {
  var ATH = (process.env.ICU_ATHLETE_ID || '').trim(), KEY = (process.env.ICU_API_KEY || '').trim();
  if (!ATH || !KEY) return { skipped: 'icu env not set' };
  var authHeader = 'Basic ' + Buffer.from('API_KEY:' + KEY).toString('base64');
  var now = Date.now();
  function ymd(d) { return d.toISOString().slice(0, 10); }
  var listUrl = 'https://intervals.icu/api/v1/athlete/' + encodeURIComponent(ATH) +
    '/activities?oldest=' + ymd(new Date(now - 30 * 86400000)) + '&newest=' + ymd(new Date(now + 86400000));
  var lr;
  try { lr = await fetch(listUrl, { headers: { Authorization: authHeader } }); }
  catch (e) { return { error: 'list fetch failed' }; }
  if (!lr.ok) return { error: 'list ' + lr.status };
  var acts; try { acts = await lr.json(); } catch (e) { return { error: 'list not json' }; }
  if (!Array.isArray(acts)) return { error: 'list not array' };

  // The courier delivers to the RUNNER's account (Chrissie), not the owner's —
  // run.html is her app and her rows are hers. Falls back to the owner while
  // she has no account yet, which is the single-account status quo.
  var runner = supa.RUNNER_ID || undefined;
  var inbox = await supa.readRow('run:inbox', runner);
  var ack = await supa.readRow('run:inbox-ack', runner);
  var doneIds = Array.isArray(inbox.doneIds) ? inbox.doneIds.slice() : [];
  var items = Array.isArray(inbox.items) ? inbox.items.slice() : [];
  var seenIds = Array.isArray(ack.seenIds) ? ack.seenIds : [];
  var doneSet = {}; doneIds.forEach(function (id) { doneSet[id] = 1; });
  var seenSet = {}; seenIds.forEach(function (id) { seenSet[id] = 1; });
  items = items.filter(function (it) { return it && it.id && !seenSet[it.id]; }); // drop what the app already drained

  /* ── Her cloud row is the only proof of delivery. ──────────────────────────
     `doneIds` is what this courier downloaded and `seenIds` is what an app said
     it took — and "said it took" used to mean a localStorage write that sync.js
     might never have pushed. When that push failed, the run existed on exactly
     one phone while the inbox had already thrown away the only other copy: her
     25 Jul 16.3 km long run was acked, pruned, and invisible from every other
     device, with nothing left to recover it from.
     So read what her account ACTUALLY holds and re-offer anything the courier
     delivered that is not in there. Once per activity, ever (`redelivered`), so
     a run she deletes on purpose comes back at most once rather than hourly. */
  var runRow = await supa.readRow('run', runner);
  var herLogs = Array.isArray(runRow['run:logs']) ? runRow['run:logs'] : null;
  var redone = Array.isArray(inbox.redelivered) ? inbox.redelivered.slice() : [];
  var redoneSet = {}; redone.forEach(function (id) { redoneSet[id] = 1; });
  var itemSet = {}; items.forEach(function (it) { itemSet[it.id] = 1; });
  // ⚠️ A failed read and an empty history are the same value here. Treat a
  // null/empty row as "I cannot tell" and re-deliver NOTHING — reading it as
  // "she has no runs" would re-download her entire month.
  function missingFromHerApp(a) {
    if (!herLogs || !herLogs.length) return false;
    var d = String(a.start_date_local || '').slice(0, 10);
    if (!d) return false;
    var km = a.distance > 0 ? a.distance / 1000 : 0;
    for (var i = 0; i < herLogs.length; i++) {                       // mirrors the client's own findMatch()
      var l = herLogs[i];
      if (!l || l.date !== d) continue;
      if (km > 0 && Math.abs((+l.distanceKm || 0) - km) >= 0.25) continue;
      return false;
    }
    return true;
  }
  var redos = 0;

  // Strava-sourced activities are blocked by intervals' API ("not available") — skip them.
  // Setup requires GARMIN connected DIRECTLY to intervals so runs arrive as source=GARMIN.
  var strava = 0, cands = [];
  acts.forEach(function (a) { if (!a || !a.id) return; if (a.source === 'STRAVA') { strava++; return; } cands.push(a); });
  cands.sort(function (a, b) { return (a.start_date_local || '') < (b.start_date_local || '') ? -1 : 1; });

  var added = 0, errs = 0, nonRun = 0;
  for (var i = 0; i < cands.length; i++) {
    var a = cands[i];
    var redeliver = false;
    if (doneSet[a.id] || seenSet[a.id]) {
      // Already handled, UNLESS her account does not actually have it.
      if (itemSet[a.id] || redoneSet[a.id] || redos >= 3 || !missingFromHerApp(a)) {
        if (seenSet[a.id] && !doneSet[a.id]) { doneSet[a.id] = 1; doneIds.push(a.id); }
        continue;
      }
      redeliver = true;                                              // delivered once, never landed
    }
    if (added + nonRun + errs >= 12) break;                          // bound one invocation under maxDuration
    var mark = true;
    try {
      // the list omits type; the FULL activity object carries it (available for non-Strava sources)
      var fr = await fetch('https://intervals.icu/api/v1/activity/' + encodeURIComponent(a.id), { headers: { Authorization: authHeader } });
      if (!fr.ok) { errs++; }
      else {
        var fj = await fr.json();
        if (!/run/i.test(fj.type || '')) { nonRun++; }               // ride / swim / strength → skip (still mark done)
        else {
          var ff = await fetch('https://intervals.icu/api/v1/activity/' + encodeURIComponent(a.id) + '/fit-file', { headers: { Authorization: authHeader } });
          if (!ff.ok) { errs++; }
          else {
            var buf = Buffer.from(await ff.arrayBuffer());
            if (buf.length && buf.length <= 4 * 1024 * 1024 && icuLooksLikeActivity(buf)) {
              items.push({ id: a.id, name: (fj.name || 'Run'), date: (a.start_date_local || fj.start_date_local || ''), fit: buf.toString('base64') });
              added++;
              // Spend the one re-delivery only when the bytes are really in hand.
              if (redeliver) {
                redone.push(a.id); redoneSet[a.id] = 1; redos++;
                // And "un-see" it, or the next tick's seen-filter would prune
                // the re-delivered item before her phone ever opened the app.
                delete seenSet[a.id];
                seenIds = seenIds.filter(function (x) { return x !== a.id; });
              }
            } else { errs++; }
          }
        }
      }
    } catch (e) { mark = false; errs++; }                            // network blip → retry next time
    if (mark) { doneSet[a.id] = 1; doneIds.push(a.id); }
  }

  if (items.length > 20) items = items.slice(items.length - 20);     // generous buffer; ack-pruning keeps it near-empty
  if (doneIds.length > 500) doneIds = doneIds.slice(doneIds.length - 500);
  if (redone.length > 200) redone = redone.slice(redone.length - 200);
  await supa.writeRow('run:inbox', { doneIds: doneIds, items: items, redelivered: redone }, runner);
  if (redos) await supa.writeRow('run:inbox-ack', { seenIds: seenIds }, runner);

  var newest = acts.map(function (a) { return a && a.start_date_local; }).filter(Boolean).sort().slice(-1)[0] || null;
  return { total: acts.length, strava: strava, garmin: cands.length, added: added, nonRun: nonRun, errs: errs, pending: items.length, redelivered: redos, newest: newest };
}

// ── ?icu=diag — WHY is a run not arriving? ─────────────────────────────────
// icuCheck() reports counts; counts cannot tell "she has not run" from "every
// run she does is being silently dropped". This lists what intervals actually
// holds (id, date, name, source, type) and PROBES the two endpoints the
// courier depends on, so the reason is readable instead of inferred.
// READ-ONLY: it never writes a row and never marks anything done.
async function icuDiag() {
  var ATH = (process.env.ICU_ATHLETE_ID || '').trim(), KEY = (process.env.ICU_API_KEY || '').trim();
  if (!ATH || !KEY) return { skipped: 'icu env not set', athlete: !!ATH, key: !!KEY };
  var authHeader = 'Basic ' + Buffer.from('API_KEY:' + KEY).toString('base64');
  var now = Date.now();
  function ymd(d) { return d.toISOString().slice(0, 10); }
  var listUrl = 'https://intervals.icu/api/v1/athlete/' + encodeURIComponent(ATH) +
    '/activities?oldest=' + ymd(new Date(now - 30 * 86400000)) + '&newest=' + ymd(new Date(now + 86400000));
  var lr; try { lr = await fetch(listUrl, { headers: { Authorization: authHeader } }); }
  catch (e) { return { error: 'list fetch failed: ' + String((e && e.message) || e) }; }
  if (!lr.ok) return { error: 'list ' + lr.status, body: (await lr.text()).slice(0, 300) };
  var acts; try { acts = await lr.json(); } catch (e) { return { error: 'list not json' }; }
  if (!Array.isArray(acts)) return { error: 'list not array' };

  acts.sort(function (a, b) { return (a.start_date_local || '') < (b.start_date_local || '') ? 1 : -1; });
  var list = acts.slice(0, 25).map(function (a) {
    return { id: a.id, date: a.start_date_local || null, name: (a.name || '').slice(0, 40),
      source: a.source || null, type: a.type || null,
      km: a.distance ? Math.round(a.distance / 10) / 100 : null, sec: a.moving_time || a.elapsed_time || null };
  });

  // Probe the newest of each source: can we read the full object? the FIT?
  var probes = {};
  var seenSrc = {};
  for (var i = 0; i < acts.length && Object.keys(seenSrc).length < 3; i++) {
    var a = acts[i], src = a.source || 'NONE';
    if (seenSrc[src]) continue;
    seenSrc[src] = 1;
    var p = { id: a.id, date: a.start_date_local || null };
    try {
      var fr = await fetch('https://intervals.icu/api/v1/activity/' + encodeURIComponent(a.id), { headers: { Authorization: authHeader } });
      p.full = fr.status;
      if (fr.ok) { var fj = await fr.json(); p.fullType = fj.type || null; p.fullKm = fj.distance ? Math.round(fj.distance / 10) / 100 : null; p.fullSec = fj.moving_time || null; }
      else p.fullBody = (await fr.text()).slice(0, 160);
    } catch (e) { p.full = 'throw: ' + String((e && e.message) || e); }
    try {
      var ff = await fetch('https://intervals.icu/api/v1/activity/' + encodeURIComponent(a.id) + '/fit-file', { headers: { Authorization: authHeader } });
      p.fit = ff.status;
      if (ff.ok) { var buf = Buffer.from(await ff.arrayBuffer()); p.fitBytes = buf.length; p.fitLooksReal = icuLooksLikeActivity(buf); }
      else p.fitBody = (await ff.text()).slice(0, 160);
    } catch (e) { p.fit = 'throw: ' + String((e && e.message) || e); }
    probes[src] = p;
  }

  var runner = supa.RUNNER_ID || undefined;
  var inbox = await supa.readRow('run:inbox', runner);
  var ack = await supa.readRow('run:inbox-ack', runner);
  // The question the counts above could never answer: of the runs intervals
  // holds, which ones are actually IN her account? A run marked delivered but
  // absent from `run:logs` is the whole failure mode this pipeline had — it is
  // what the courier now reconciles, and it should be readable here first.
  var dRow = await supa.readRow('run', runner);
  var dLogs = Array.isArray(dRow['run:logs']) ? dRow['run:logs'] : null;
  var absent = !dLogs ? null : acts.filter(function (a) {
    if (a.source === 'STRAVA') return false;                          // unimportable by design
    var d = String(a.start_date_local || '').slice(0, 10); if (!d) return false;
    var km = a.distance > 0 ? a.distance / 1000 : 0;
    return !dLogs.some(function (l) {
      return l && l.date === d && (!(km > 0) || Math.abs((+l.distanceKm || 0) - km) < 0.25);
    });
  }).map(function (a) { return { id: a.id, date: a.start_date_local, km: a.distance ? Math.round(a.distance / 10) / 100 : null }; });
  return {
    athleteId: ATH, total: acts.length, activities: list, probes: probes,
    herApp: {
      runs: dLogs ? dLogs.length : null,          // null = row unreadable, NOT "she has none"
      newest: dLogs && dLogs.length ? dLogs.map(function (l) { return l && l.date; }).filter(Boolean).sort().slice(-1)[0] : null,
      missingFromApp: absent                      // intervals has it, her account does not
    },
    inbox: {
      pending: (inbox.items || []).map(function (it) { return { id: it.id, date: it.date, name: it.name, fitKb: it.fit ? Math.round(it.fit.length / 1365) : 0 }; }),
      doneIds: (inbox.doneIds || []).length,
      acked: (ack.seenIds || []).length,
      redelivered: (inbox.redelivered || []).length,
      runnerRow: !!supa.RUNNER_ID
    }
  };
}

module.exports = async function (req, res) {
  if (!auth.guardCron(req, res)) return; // QStash hourly cron (cron secret) or same-origin manual run

  // ── OWNER READ-THROUGH ("view as her") ───────────────────────────
  // Let the OWNER (Alex) view the runner's (Chrissie's) running app read-only,
  // so he can develop it without her phone. Deliberately the ONLY cross-account
  // read in the app, and it is tightly gated: verified server-side that the
  // caller's token IS the owner, returns ONLY the 'run' bundle, read-only. Any
  // other caller gets 403 — this must never become a general data leak.
  if (req.query && req.query.peek) {
    var caller = await supa.uidFromRequest(req);
    if (!caller || !supa.OWNER_ID || caller !== supa.OWNER_ID) { res.status(403).json({ error: 'owner only' }); return; }
    if (!supa.RUNNER_ID) { res.status(400).json({ error: 'no runner configured' }); return; }

    if (req.query.peek !== 'run') { res.status(400).json({ error: 'unknown peek target' }); return; }
    var runRow = await supa.readRow('run', supa.RUNNER_ID);
    // What the courier has parked but her phone has not taken yet. Without this,
    // "she has not run since Tuesday" and "her run is sitting in the inbox
    // waiting for her to open the app" look identical from here — and that
    // ambiguity is exactly what read as "the running page lost a run". Auto-
    // import is pull-on-open, so a wait is normal; not being able to SEE the
    // wait is not.
    var pInbox = await supa.readRow('run:inbox', supa.RUNNER_ID);
    var pAck = await supa.readRow('run:inbox-ack', supa.RUNNER_ID);
    var pSeen = {};
    (Array.isArray(pAck.seenIds) ? pAck.seenIds : []).forEach(function (id) { pSeen[id] = 1; });
    var waiting = (Array.isArray(pInbox.items) ? pInbox.items : [])
      .filter(function (it) { return it && it.id && !pSeen[it.id]; })
      .map(function (it) { return { id: it.id, name: it.name || 'Run', date: it.date || '' }; });
    res.setHeader('Cache-Control', 'no-store');
    // `keys` survives the 2026-07-16 debugging as the one number worth keeping:
    // readRow() returns {} for a missing row, a wrong RUNNER_ID and an error
    // alike, so without it "she has no runs" and "this is broken" look identical
    // from the client. That ambiguity cost a day. Owner-gated; leaks nothing.
    res.status(200).json({
      appKey: 'run',
      data: runRow || {},
      keys: Object.keys(runRow || {}).filter(function (k) { return k.indexOf('run:') === 0; }).length,
      waiting: waiting
    });
    return;
  }

  // ── AGENDA: turn his messy one-liner into clean tasks ────────────
  // ergasies.html POSTs {prompt} and gets back {ok, obj} — the JSON the page's
  // own composer preview renders BEFORE anything is saved. Stateless, writes
  // nothing, early-returns before the backup/cron logic below.
  // It lives here because vercel.json's `functions` map is FULL at 12 entries:
  // a 13th routed api/*.js breaks the deploy. This is the courier pattern.
  // ⚠️ `response_format: json_object` is a VALIDATOR, not a hint — a truncated
  // reply makes Groq reject the WHOLE call with a 400. json() already retries
  // once with it stripped, and `reasoning: 'low'` + a generous max_tokens keep
  // gpt-oss's hidden reasoning from eating the budget and returning EMPTY.
  // A failure here is never silent: the page falls back to its own parser and
  // says on screen that it read the line plainly.
  if (req.query && req.query.agenda !== undefined) {
    res.setHeader('Cache-Control', 'no-store');
    var agb = req.body; if (typeof agb === 'string') { try { agb = JSON.parse(agb || '{}'); } catch (e) { agb = {}; } }
    var agp = (agb && typeof agb.prompt === 'string') ? agb.prompt : '';
    if (!agp || agp.length > 8000) { res.status(400).json({ ok: false, error: 'no prompt' }); return; }
    try {
      var agr = await model.json('text', {
        messages: [{ role: 'user', content: agp }],
        temperature: 0.1, max_tokens: 1600, reasoning: 'low',
        response_format: { type: 'json_object' }
      });
      if (!agr || !agr.ok || !agr.obj) { res.status(502).json({ ok: false, error: (agr && agr.kind) || 'model' }); return; }
      res.status(200).json({ ok: true, obj: agr.obj, model: agr.model });
    } catch (e) {
      res.status(502).json({ ok: false, error: String((e && e.message) || e) });
    }
    return;
  }

  // ── MOVIES: Letterboxd → TMDB sync (same-origin, stateless) ──────
  // The app calls ?movies=<letterboxd-username> when the films page opens.
  // Fetches that public diary + enriches via TMDB server-side, returns the
  // films; writes NOTHING (the page reconciles into movies:seen itself). Its
  // own early return keeps it fully clear of the backup/cron logic below.
  // Username is stripped to [A-Za-z0-9_] — Letterboxd's own charset — which
  // also closes the door on any URL/SSRF injection through the path.
  if (req.query && req.query.movies) {
    var uname = String(req.query.movies).replace(/[^A-Za-z0-9_]/g, '').slice(0, 40);
    if (!uname) { res.status(400).json({ error: 'no username' }); return; }
    res.setHeader('Cache-Control', 'no-store');
    try {
      var out = await movies.sync(uname, (process.env.TMDB_API_KEY || '').trim());
      var films = (out && out.films) || [];
      res.status(200).json({ films: films, recs: (out && out.recs) || [], count: films.length, tmdb: !!(process.env.TMDB_API_KEY || '').trim() });
    } catch (e) {
      res.status(502).json({ error: String((e && e.message) || e) });
    }
    return;
  }

  // The Improve page calls ?youtube=<playlistId> to mirror a playlist, and
  // POST ?ytdistill to turn notes/transcript into durable key points. Both are
  // stateless and early-return before the backup/cron logic below.
  if (req.query && req.query.ytdistill !== undefined) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      var db = req.body; if (typeof db === 'string') { try { db = JSON.parse(db || '{}'); } catch (e) { db = {}; } }
      var dtext = (db && db.text) || '', dtitle = (db && db.title) || '', dvid = (db && db.videoId) || '';
      var dout = await yt.distill(dtext, dtitle, dvid, (process.env.YOUTUBE_API_KEY || '').trim());
      // ⚠️ This used to be `json({ text: dout.text })`. distill() has always
      // computed whether it had real material to work from, and the handler
      // dropped it on the floor — so the page could not tell a reading grounded
      // in a real description from one generalised out of a bare title, and
      // rendered both as a confident LESSON. Everything honest the reader knows
      // now reaches the card: the grade, whether it is a lesson at all, which
      // shelf, and any point removed for citing something never said.
      if (!dout.ok) { res.status(dout.unreadable ? 422 : 502).json(dout); return; }
      res.status(200).json({
        text: dout.text, grade: dout.grade, kind: dout.kind, shelf: dout.shelf,
        dropped: dout.dropped, suspect: dout.suspect, sourced: dout.sourced
      });
    } catch (e) {
      res.status(502).json({ error: String((e && e.message) || e) });
    }
    return;
  }
  /* ── ?ytrecap — the only call in the app that WATCHES a video ──────
     Everything else on the Library's YouTube side reads the creator's
     description, because no transcript exists. This hands the URL to Gemini,
     which ingests the real audio and frames.

     ⚠️ It is deliberately ON DEMAND, never part of the background sweep. An
     hour of video is a real slice of the free tier's 8-hours-a-day, and this
     fires only when Alex presses the button on a video he has just watched.
     ⚠️ Every failure here has to name itself. "Public videos only" and "the
     daily quota is spent" need different actions from him, and rendering
     either as a blank recap is the silent-empty disease this page keeps
     catching itself doing. */
  if (req.query && req.query.ytrecap !== undefined) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      var rb = req.body; if (typeof rb === 'string') { try { rb = JSON.parse(rb || '{}'); } catch (e) { rb = {}; } }
      var rvid = (rb && rb.videoId) || '', rtitle = (rb && rb.title) || '', rnotes = (rb && rb.notes) || '';
      if (!rvid) { res.status(400).json({ error: 'no video id' }); return; }
      if (!(process.env.GEMINI_API_KEY || '').trim()) {
        // ⚠️ 501, not 503. 503 now means "Google is busy", which is a Tuesday;
        // a missing key is a one-time setup problem. Two very different fixes
        // must not share a status code.
        res.status(501).json({ error: 'no-key', message: 'Watching a video needs GEMINI_API_KEY on the server — it is free from Google AI Studio.' });
        return;
      }
      /* ⭐ THREE SHAPES, ONE BRANCH — because a long video is several ordinary
         requests rather than one impossible one (see _youtube.js):
           {videoId}                  → the whole thing, or a PLAN of slices
           {videoId, seg:{start,end}} → notes for one slice
           {merge:true, notes:[...]}  → the slices composed into the page
         The PAGE walks the plan. Looping here would put every slice back
         inside one 60-second invocation and rebuild the wall we are climbing
         over. */
      if (rb && rb.merge) {
        var mout = await yt.recapMerge(rtitle, (rb.notes || []));
        if (!mout.ok) {
          res.status(mout.error === 'overloaded' ? 503 : (mout.error === 'timeout' ? 504 : 502))
             .json({ error: mout.error || 'merge failed',
                     message: mout.message || 'The parts could not be put together. Press it again — the parts you already have are kept.' });
          return;
        }
        res.status(200).json({
          ok: true, text: mout.text || '', shelf: mout.shelf || '',
          words: mout.words || 0, sections: mout.sections || 0,
          truncated: !!mout.truncated, model: mout.model || ''
        });
        return;
      }
      if (rb && rb.seg) {
        var sg = rb.seg;
        var sout = await yt.recapSegment(rvid, rtitle, {
          i: (sg.i | 0), start: Math.max(0, sg.start | 0), end: Math.max(0, sg.end | 0)
        }, rb.total | 0);
        if (!sout.ok) {
          var sst = sout.error === 'overloaded' ? 503 : (sout.error === 'timeout' ? 504 : 502);
          res.status(sst).json({
            error: sout.error || 'segment failed', part: (sg.i | 0),
            message: sout.error === 'overloaded'
              ? 'Google’s video models are busy right now. Press it again — the parts already done are kept.'
              : (sout.error === 'timeout'
                  ? 'That part took too long. Press it again — the parts already done are kept.'
                  : (sout.message || 'That part did not go through. Press it again.'))
          });
          return;
        }
        res.status(200).json({ ok: true, part: sout.i, note: sout.note, model: sout.model || '' });
        return;
      }

      var rout = await yt.recap(rvid, rtitle, rnotes, (process.env.YOUTUBE_API_KEY || '').trim());
      // Too long for one window — hand the page a plan instead of an apology.
      if (rout.ok && rout.plan) {
        res.status(200).json({ ok: true, plan: true, secs: rout.secs || 0, segments: rout.segments || [] });
        return;
      }
      if (!rout.ok) {
        var st = rout.error === 'rate' ? 429
               : rout.error === 'overloaded' ? 503
               : rout.error === 'timeout' ? 504 : 502;
        var howLong = rout.secs ? yt._humanMins(rout.secs) : '';
        // Every failure here names itself and says what HE can do about it.
        // Echoing an upstream string, or letting Vercel's own gateway 504
        // through, is how this shipped saying "The server said 504." — a
        // sentence that tells him nothing at all.
        var msg = rout.message || '';
        if (rout.error === 'overloaded') {
          // Google's capacity, not our quota. Every model in the chain was
          // busy — including the least-contended one — so the honest advice is
          // simply to press it again shortly. Nothing is wrong with the video,
          // the key, or the app.
          msg = 'Google’s video models are all busy right now — this is a spike on their side, not a problem with the video or your key. It usually clears within a minute or two. Press it again.';
        } else if (rout.error === 'timeout') {
          msg = 'This one took too long to watch' + (howLong ? ' — it is ' + howLong + ' long' : '') +
                '. Watching happens inside a 60-second budget on the server, and a long video can outrun it. ' +
                'Shorter videos work; this is a limit of where the app runs, not of the video.';
        } else if (rout.status === 400 || /permission|not found|unsupported|invalid/i.test(msg)) {
          msg = 'Gemini could not open this one. It only accepts PUBLIC videos — a private, unlisted, members-only or age-restricted video cannot be watched.';
        } else if (rout.error === 'rate') {
          msg = 'The daily video quota is spent (the free tier allows 8 hours of YouTube a day). It resets tomorrow.';
        } else if (rout.error === 'too-long') {
          msg = rout.message;
        } else if (rout.error === 'truncated') {
          msg = 'It ran out of room before finishing the recap. Try again.';
        }
        res.status(st).json({ error: rout.error || 'recap failed', message: msg, secs: rout.secs || 0 });
        return;
      }
      res.status(200).json({
        ok: true, empty: !!rout.empty, nothing: rout.nothing || '',
        text: rout.text || '', shelf: rout.shelf || '',
        words: rout.words || 0, sections: rout.sections || 0,
        secs: rout.secs || 0,
        truncated: !!rout.truncated, model: rout.model || ''
      });
    } catch (e) {
      res.status(502).json({ error: String((e && e.message) || e) });
    }
    return;
  }
  /* ── ?ttrecap — the SAME page, for a TikTok ────────────────────────
     The twin of ?ytrecap above, and deliberately its twin rather than its
     cousin: same prompt, same parser, same reading view, same `watched` grade
     (hard constraint 15 — a guarantee enforced on one path and not the other is
     a coincidence with a good reputation).

     ⭐ ONE SHAPE, NOT THREE. ?ytrecap carries {videoId} / {seg} / {merge}
     because YouTube's wall is DURATION and a long video is several requests.
     TikTok's wall is SIZE, and clipping cannot shrink an upload, so segmenting
     would be cargo-cult here — there is nothing to orchestrate and the page
     never walks a plan. A TikTok too big to send is refused by name, up front,
     with its real size in the sentence.

     ⚠️ On demand, never swept — same reason as ?ytrecap. Watching costs real
     quota and the background reader must never spend it on a video he has not
     asked about. */
  if (req.query && req.query.ttrecap !== undefined) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      var trb = req.body; if (typeof trb === 'string') { try { trb = JSON.parse(trb || '{}'); } catch (e) { trb = {}; } }
      var turl = (trb && trb.url) || '', ttitle = (trb && trb.title) || '', tnotes = (trb && trb.notes) || '';
      if (!turl) { res.status(400).json({ error: 'no url' }); return; }
      if (!(process.env.GEMINI_API_KEY || '').trim()) {
        // 501, not 503: "Google is busy" is a Tuesday, a missing key is a
        // one-time setup problem, and they need different fixes.
        res.status(501).json({ error: 'no-key', message: 'Watching a video needs GEMINI_API_KEY on the server — it is free from Google AI Studio.' });
        return;
      }
      var trout = await tt.recap(turl, ttitle, tnotes);
      if (!trout.ok) {
        var tst = trout.error === 'rate' ? 429
                : trout.error === 'overloaded' ? 503
                : trout.error === 'timeout' ? 504
                : trout.error === 'too-big' ? 413
                : trout.error === 'gone' ? 404
                : trout.error === 'not-tiktok' ? 400 : 502;
        // Every failure names itself and says what HE can do about it. A status
        // code is not a message — that is constraint 10 wearing a number, and
        // it is exactly how the YouTube recap shipped saying "The server said
        // 504."
        var tmsg = trout.message || '';
        if (trout.error === 'overloaded') {
          tmsg = 'Google’s video models are all busy right now — this is a spike on their side, not a problem with the video or your key. It usually clears within a minute or two. Press it again.';
        } else if (trout.error === 'timeout' && !tmsg) {
          tmsg = 'This one took too long to watch. Watching happens inside a 60-second budget on the server. Press it again.';
        } else if (trout.error === 'rate') {
          tmsg = 'The daily video quota is spent. It resets tomorrow.';
        } else if (trout.error === 'truncated') {
          tmsg = 'It ran out of room before finishing the recap. Try again.';
        } else if (trout.error === 'parse') {
          tmsg = 'It watched the video but did not write a recap. Press it again.';
        } else if (!tmsg) {
          tmsg = 'The recap did not go through. Press it again.';
        }
        res.status(tst).json({ error: trout.error || 'recap failed', message: tmsg, secs: trout.secs || 0 });
        return;
      }
      res.status(200).json({
        ok: true, empty: !!trout.empty, nothing: trout.nothing || '',
        text: trout.text || '', shelf: trout.shelf || '',
        words: trout.words || 0, sections: trout.sections || 0,
        secs: trout.secs || 0,
        truncated: !!trout.truncated, model: trout.model || ''
      });
    } catch (e) {
      res.status(502).json({ error: String((e && e.message) || e) });
    }
    return;
  }
  if (req.query && req.query.ytorganize !== undefined) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      var ob = req.body; if (typeof ob === 'string') { try { ob = JSON.parse(ob || '{}'); } catch (e) { ob = {}; } }
      var oitems = (ob && ob.items) || [];
      if (!oitems.length) { res.status(400).json({ error: 'no items' }); return; }
      var oout = await yt.organize(oitems, (ob && ob.known) || [], !!(ob && ob.strict));
      if (!oout.ok) { res.status(502).json({ error: oout.error || 'organize failed' }); return; }
      res.status(200).json({ concepts: oout.concepts, partial: !!oout.partial });
    } catch (e) {
      res.status(502).json({ error: String((e && e.message) || e) });
    }
    return;
  }
  // ── TikTok, the Improve page's other world ───────────────────────
  // ?tiktok=<url>  → one saved video: caption, hashtags, on-screen text, the
  //                  sound, and TikTok's own auto-captions fetched to TEXT
  //                  (their URL expires within the hour, so it cannot wait).
  //                  Doubles as the refresh call, because the cover URL is
  //                  signed and expires too.
  // ?ttread (POST) → that video → what is worth taking from it, IF anything
  //                  is. _tiktok.grade() decides that in code first.
  // Both stateless, both early-return before the backup/cron logic below.
  if (req.query && req.query.tiktok) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      var tout = await tt.meta(String(req.query.tiktok).slice(0, 300));
      if (!tout.ok) { res.status(tout.gone ? 404 : 502).json(tout); return; }
      res.status(200).json(tout);
    } catch (e) {
      res.status(502).json({ ok: false, error: String((e && e.message) || e) });
    }
    return;
  }
  if (req.query && req.query.ttread !== undefined) {
    res.setHeader('Cache-Control', 'no-store');
    try {
      var tb = req.body; if (typeof tb === 'string') { try { tb = JSON.parse(tb || '{}'); } catch (e) { tb = {}; } }
      if (!tb || typeof tb !== 'object') { res.status(400).json({ error: 'no video' }); return; }
      var tread = await tt.read(tb);
      if (!tread.ok) { res.status(tread.unreadable ? 422 : 502).json(tread); return; }
      res.status(200).json(tread);
    } catch (e) {
      res.status(502).json({ ok: false, error: String((e && e.message) || e) });
    }
    return;
  }

  // The Money page's practice portfolio asks for live EUR prices. Stateless,
  // key-less, and cached briefly at the edge — a fake portfolio does not need
  // second-by-second quotes, and CoinGecko's free tier is rate-limited.
  if (req.query && req.query.prices !== undefined) {
    try {
      var pout = await prices.prices();
      res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600');
      res.status(200).json(pout);
    } catch (e) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({ error: String((e && e.message) || e) });
    }
    return;
  }
  if (req.query && req.query.youtube) {
    var pid = String(req.query.youtube).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 64);
    if (!pid) { res.status(400).json({ error: 'no playlist' }); return; }
    res.setHeader('Cache-Control', 'no-store');
    try {
      var vids = await yt.playlist(pid, (process.env.YOUTUBE_API_KEY || '').trim());
      res.status(200).json({ videos: vids, count: vids.length, full: !!(process.env.YOUTUBE_API_KEY || '').trim() });
    } catch (e) {
      res.status(502).json({ error: String((e && e.message) || e) });
    }
    return;
  }

  // ── THE VAULT — daily backup. Runs FIRST, on purpose. ────────────
  // It must come before the reminder block's early returns ("VAPID not
  // configured", "reminders off", "no subscriptions") — behind those, it would
  // silently never run, which is the worst possible failure for a backup. It is
  // also cheap on the 23 hourly ticks where today is already done (one read),
  // and running it before the courier's FIT downloads means a slow courier can
  // never eat the time budget the backup needs.
  // ?backup=auto  → the app's once-a-day ping on open. Idempotent: a no-op if
  //                 today is already done, so opening the app 10× costs 10 reads.
  // ?backup=1     → "Back up now" in the app. Forces a fresh snapshot.
  var bq = (req.query && req.query.backup) || '';
  var backupOnly = bq === '1' || bq === 'force' || bq === 'auto';
  var backupResult = null;
  try { backupResult = await vault.runBackup({ force: bq === '1' || bq === 'force' }); }
  catch (e) { backupResult = { error: String((e && e.message) || e) }; }
  if (backupOnly) { res.status(200).json({ backup: backupResult }); return; }

  // ?garmin=diag — is the token wrong, or is the IP unwelcome? Returns
  // fingerprints, never the secret itself.
  if (req.query && req.query.garmin === 'diag') {
    var dg; try { dg = await garmin.diag(); } catch (e) { dg = { error: String((e && e.message) || e) }; }
    res.status(200).json({ garmin: dg }); return;
  }

  // ?mera=diag — read-only: what the server sees of her plan (ids + windows, no texts).
  if (req.query && req.query.mera === 'diag') {
    var mdg; try { mdg = await mera.diag({ supa: supa }); } catch (e) { mdg = { error: String((e && e.message) || e) }; }
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ mera: mdg }); return;
  }

  // ?icu=diag — read-only. Must return BEFORE icuCheck(), which writes.
  if (req.query && req.query.icu === 'diag') {
    var idg; try { idg = await icuDiag(); } catch (e) { idg = { error: String((e && e.message) || e) }; }
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ icu: idg }); return;
  }

  // Garmin→intervals courier runs on every hourly cron AND on demand (?icu=1 from the app).
  var icuOnly = !!(req.query && (req.query.icu === '1' || req.query.icu === 'check'));
  var icuResult = null;
  try { icuResult = await icuCheck(); } catch (e) { icuResult = { error: String((e && e.message) || e) }; }
  // Wellness rides the same tick. Kept in its OWN try so a wellness failure can
  // never take her runs down with it — they are independent deliveries and the
  // runs are the ones she'd notice.
  var wellResult = null;
  try { wellResult = await publishSleepInbox(); } catch (e) { wellResult = { error: String((e && e.message) || e) }; }
  if (icuOnly) { res.status(200).json({ icu: icuResult, wellness: wellResult }); return; }

  // ── «Η μέρα μου» — Chrissie's reminders, Φάση 3 ─────────────────
  // Its OWN try, BEFORE Alex's block below: his block early-returns ("reminders
  // off", "no subscriptions", "nothing due") and hers must not depend on any of
  // that. It reads and writes only rows of RUNNER_ID's (see _mera.js), so his
  // push:* rows, his reminders and the Vault above are untouched.
  var meraResult = null;
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    try {
      webpush.setVapidDetails(
        (process.env.VAPID_SUBJECT || 'mailto:nobody@example.com').trim(),
        (process.env.VAPID_PUBLIC_KEY || '').trim(), (process.env.VAPID_PRIVATE_KEY || '').trim()
      );
      meraResult = await mera.tick({ supa: supa, webpush: webpush });
    } catch (e) { meraResult = { error: String((e && e.message) || e) }; }
    if (meraResult && (meraResult.error || (meraResult.fired && meraResult.fired.length))) console.log('[mera]', JSON.stringify(meraResult));
  }

  try {
    if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) { res.status(200).json({ skipped: 'VAPID not configured', backup: backupResult }); return; }
    webpush.setVapidDetails(
      (process.env.VAPID_SUBJECT || 'mailto:nobody@example.com').trim(),
      (process.env.VAPID_PUBLIC_KEY || '').trim(), (process.env.VAPID_PRIVATE_KEY || '').trim()
    );

    var prefs = await supa.readRow('push:prefs');
    if (prefs.enabled === false) { res.status(200).json({ skipped: 'reminders off', backup: backupResult }); return; }
    var tz = prefs.tz || 'Europe/Athens';
    var lp = localParts(tz);

    var subsRow = await supa.readRow('push:subscriptions');
    var subs = (subsRow && subsRow.subs) || {};
    var endpoints = Object.keys(subs);
    if (!endpoints.length) { res.status(200).json({ skipped: 'no subscriptions', backup: backupResult }); return; }

    var state = await supa.readRow('push:state');
    var sent = state.sent || {};
    var prefR = prefs.reminders || {};

    // Wind-down: derive its hour (and the body's bedtime) from the sleep profile.
    var sleepProf = (await supa.readRow('sleep'))['sleep:profile'] || {};
    var bedtimeTarget = null, sleepNeed = sleepProf.need;
    if (sleepProf.wakeTime && typeof sleepProf.need === 'number') {
      var wp = sleepProf.wakeTime.split(':'); var wm = (+wp[0]) * 60 + (+wp[1]);
      var bm = (((wm - Math.round(sleepProf.need * 60)) % 1440) + 1440) % 1440;
      bedtimeTarget = pad(Math.floor(bm / 60)) + ':' + pad(bm % 60);
    }
    function reminderHour(r) {
      var pr = prefR[r.id] || {};
      if (pr.hour != null) return pr.hour;
      if (r.id === 'winddown' && bedtimeTarget != null) { var bh = parseInt(bedtimeTarget.split(':')[0], 10); return ((bh - 1) % 24 + 24) % 24; }
      return r.defHour;
    }

    var weekKey = mondayOf(lp.dateKey);
    var dow = dowOf(lp.dateKey);
    function dedupeKey(r) { return r.weekly ? weekKey : lp.dateKey; }

    // Which reminders are scheduled for this local hour and not yet sent in
    // their window (today for daily, this week for weekly)?
    var due = REMINDERS.filter(function (r) {
      var pr = prefR[r.id] || {};
      if (r.id === 'winddown') { if (pr.on !== true) return false; }   // opt-in
      else if (pr.on === false) return false;
      if (reminderHour(r) !== lp.hour) return false;
      if (r.weekly && dow !== (r.dow != null ? r.dow : 1)) return false; // weekly fires on its weekday only
      return sent[r.id] !== dedupeKey(r);
    });
    if (!due.length) { res.status(200).json({ checked: true, tz: tz, hour: lp.hour, due: 0, backup: backupResult }); return; }

    // Only pay for the data read when something might fire.
    var ctx = await buildContext(tz, lp.dateKey);
    ctx.bedtimeTarget = bedtimeTarget; ctx.sleepNeed = sleepNeed;
    var toSend = due.filter(function (r) { try { return r.cond(ctx); } catch (e) { return false; } });

    var fired = [], dead = {};
    for (var i = 0; i < toSend.length; i++) {
      var r = toSend[i];
      // `url` μπαίνει ΜΟΝΟ όταν η υπενθύμιση το δηλώνει. Χωρίς αυτό, ο service
      // worker κρατάει τη συμπεριφορά που είχε πάντα (εστίασε ό,τι είναι
      // ανοιχτό) — καμία υπάρχουσα υπενθύμιση δεν αλλάζει προορισμό.
      var payload = JSON.stringify({ title: r.title, body: r.body(ctx), tag: 'als-' + r.id, url: r.url || '' });
      for (var j = 0; j < endpoints.length; j++) {
        var ep = endpoints[j];
        try { await webpush.sendNotification(subs[ep], payload); }
        catch (err) { var sc = err && err.statusCode; if (sc === 404 || sc === 410) dead[ep] = 1; }
      }
      sent[r.id] = dedupeKey(r);
      fired.push(r.id);
    }

    if (fired.length) { state.sent = sent; await supa.writeRow('push:state', state); }
    if (Object.keys(dead).length) {
      endpoints.forEach(function (ep) { if (dead[ep]) delete subs[ep]; });
      await supa.writeRow('push:subscriptions', { subs: subs });
    }

    res.status(200).json({ ok: true, tz: tz, hour: lp.hour, fired: fired, pruned: Object.keys(dead).length, backup: backupResult });
  } catch (e) {
    res.status(200).json({ error: String((e && e.message) || e) });
  }
};
