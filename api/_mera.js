// ════════════════════════════════════════════════════════════════
// «Η μέρα μου» — Chrissie's phone reminders (Φάση 3). Not routed: a helper
// that api/run-reminders.js calls on its hourly QStash tick (12 functions is
// the ceiling, so this never becomes a 13th).
//
// ⭐ IT DECIDES NOTHING. mera.html works out the reminders where her day
// lives and keeps them in her own state as `st.push = {tz, days:{date:[item]}}`,
// item = {id, at, from, until, body}. This file only:
//   1. reads HER rows, all with RUNNER_ID — 'mera' (the state), 'mera:push'
//      (her phones), 'mera:pushlog' (what was sent today) — never the owner's,
//   2. sends every item whose window [from, until) holds the current local
//      minute and that was not sent today, at most MAX a day,
//   3. writes ONLY 'mera:pushlog' (and prunes a dead phone out of 'mera:push').
// It never writes 'mera' (the page owns it, σταθ. 16) and never touches a row
// of Alex's, so his reminders and his Vault are exactly as they were.
// A failed read is never treated as empty: no subscriptions read → nothing is
// sent; a re-read that fails → no prune is written.
// ════════════════════════════════════════════════════════════════
'use strict';

var MAX = 6;

// Local date + minute of day in her timezone (DST-safe).
function localNow(tz, at) {
  var d = at ? new Date(at) : new Date();
  try {
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return { date: p.year + '-' + p.month + '-' + p.day, min: (parseInt(p.hour, 10) % 24) * 60 + parseInt(p.minute, 10) };
  } catch (e) {
    var z = function (n) { return n < 10 ? '0' + n : '' + n; };
    return { date: d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()), min: d.getHours() * 60 + d.getMinutes() };
  }
}

// Her state out of the synced row. sync.js stores mera:v1 = {_ts, v, s:"<json>"};
// a raw string is accepted too. null = unreadable (never "nothing to do" by guess).
function stateOf(row) {
  try {
    var w = row && row['mera:v1'];
    if (typeof w === 'string') w = JSON.parse(w);
    if (!w || typeof w.s !== 'string') return null;
    var s = JSON.parse(w.s);
    return (s && typeof s === 'object') ? s : null;
  } catch (e) { return null; }
}

function validItem(it) {
  return it && typeof it.id === 'string' && typeof it.body === 'string' && it.body &&
    typeof it.from === 'number' && typeof it.until === 'number' && it.until > it.from;
}

// What is due at this minute. Pure — the tests drive it tick by tick.
function due(plan, date, min, sent, n) {
  var items = (plan && plan.days && Array.isArray(plan.days[date])) ? plan.days[date] : [];
  var room = Math.max(0, MAX - (n | 0));
  return items.filter(function (it) {
    return validItem(it) && !sent[it.id] && min >= it.from && min < it.until;
  }).slice(0, room);
}

// One hourly tick. deps = {supa, webpush, now?}. Returns a small report with
// ids and counts only — never her reminder texts.
async function tick(deps) {
  var supa = deps.supa, webpush = deps.webpush, who = supa.RUNNER_ID;
  if (!who) return { skipped: 'no RUNNER_ID' };
  var st = stateOf(await supa.readRow('mera', who));
  if (!st) return { skipped: 'no state' };
  var plan = st.push;
  if (!plan || !plan.days) return { skipped: 'no plan' };
  var L = localNow(plan.tz || 'Europe/Athens', deps.now);

  var subsRow = await supa.readRow('mera:push', who);
  var subs = (subsRow && subsRow.subs && typeof subsRow.subs === 'object') ? subsRow.subs : {};
  var eps = Object.keys(subs);
  if (!eps.length) return { skipped: 'no subscriptions', date: L.date, min: L.min };

  var log = await supa.readRow('mera:pushlog', who);
  if (!log || log.date !== L.date) log = { date: L.date, sent: {}, n: 0 };
  if (!log.sent || typeof log.sent !== 'object') log.sent = {};

  var items = due(plan, L.date, L.min, log.sent, log.n);
  if (!items.length) return { checked: true, date: L.date, min: L.min, due: 0, sentToday: log.n | 0 };

  var fired = [], dead = {};
  for (var i = 0; i < items.length; i++) {
    var it = items[i], delivered = 0;
    var payload = JSON.stringify({ title: 'Η μέρα μου', body: it.body, tag: 'mera-' + it.id, url: '/mera.html', icon: 'mera-icon-192.png' });
    for (var j = 0; j < eps.length; j++) {
      try { await webpush.sendNotification(subs[eps[j]], payload); delivered++; }
      catch (err) { var sc = err && err.statusCode; if (sc === 404 || sc === 410) dead[eps[j]] = 1; }
    }
    // A transient failure on every phone leaves it unsent, so the next tick in
    // its window tries again. Only a delivery counts against the 6.
    if (delivered) { log.sent[it.id] = 1; log.n = (log.n | 0) + 1; fired.push(it.id); }
  }
  if (fired.length) await supa.writeRow('mera:pushlog', log, who);

  var pruned = 0;
  if (Object.keys(dead).length) {
    var fresh = await supa.readRow('mera:push', who);          // re-read: a phone may have joined meanwhile
    if (fresh && fresh.subs && typeof fresh.subs === 'object' && Object.keys(fresh.subs).length) {
      Object.keys(dead).forEach(function (ep) { if (fresh.subs[ep]) { delete fresh.subs[ep]; pruned++; } });
      if (pruned) await supa.writeRow('mera:push', fresh, who);
    }
  }
  return { ok: true, date: L.date, min: L.min, fired: fired, pruned: pruned, sentToday: log.n };
}

// ?mera=diag — what the server sees, ids and windows only (no texts).
async function diag(deps) {
  var supa = deps.supa, who = supa.RUNNER_ID;
  if (!who) return { error: 'no RUNNER_ID' };
  var st = stateOf(await supa.readRow('mera', who));
  var plan = st && st.push;
  var L = localNow((plan && plan.tz) || 'Europe/Athens', deps.now);
  var subsRow = await supa.readRow('mera:push', who);
  var log = await supa.readRow('mera:pushlog', who);
  var today = (plan && plan.days && plan.days[L.date]) || [];
  return {
    state: !!st, plan: !!plan, tz: plan && plan.tz, date: L.date, min: L.min,
    days: plan && plan.days ? Object.keys(plan.days).length : 0,
    today: today.map(function (it) { return { id: it.id, from: it.from, until: it.until }; }),
    phones: subsRow && subsRow.subs ? Object.keys(subsRow.subs).length : 0,
    sentToday: log && log.date === L.date ? (log.n | 0) : 0
  };
}

module.exports = { MAX: MAX, localNow: localNow, stateOf: stateOf, due: due, tick: tick, diag: diag };
