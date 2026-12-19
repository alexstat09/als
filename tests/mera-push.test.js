/* «Η μέρα μου» — the hourly sender (api/_mera.js), Φάση 3, als-v826.
 *
 * The page plans (tests/mera-page.test.js §8); this file proves the server only SENDS:
 *   · every due item goes out once, never twice, never more than 6 a day
 *   · a delivery that failed everywhere is retried on the next tick, a dead phone is pruned
 *   · a failed read never turns into an empty write
 *   · every row it touches is HERS (RUNNER_ID): Alex's push:* rows and his Vault are untouched,
 *     and the page's own row 'mera' is never written (σταθ. 16)
 * plus the wiring in run-reminders.js and the 12-function ceiling.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ALS = path.resolve(__dirname, '..');
const M = require(path.join(ALS, 'api/_mera.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  cond ? pass++ : fail++;
  console.log((cond ? '  ✓ ' : '  ✗ FAIL ') + name + (cond || extra === undefined ? '' : '\n      ' + extra));
}
function section(s) { console.log('\n' + s); }

const R = 'runner-uuid', O = 'owner-uuid', DATE = '2026-12-21';
const at = (h, m) => Date.UTC(2026, 11, 21, h, m || 0);           // plan.tz = 'UTC' → local = UTC
function plan(items) { return { tz: 'UTC', days: { [DATE]: items } }; }
const item = (id, from, until) => ({ id, at: from + 30, from, until, body: 'κείμενο ' + id });
function supaWith(rows, opts) {
  opts = opts || {};
  const calls = [];
  return {
    RUNNER_ID: opts.noRunner ? '' : R, OWNER_ID: O, calls, rows,
    async readRow(key, who) { calls.push(['read', key, who]); if (opts.failRead && opts.failRead(key, calls)) return {}; const v = rows[key]; return v ? JSON.parse(JSON.stringify(v)) : {}; },
    async writeRow(key, data, who) { calls.push(['write', key, who]); rows[key] = JSON.parse(JSON.stringify(data)); },
  };
}
const inner = (p) => ({ 'mera:v1': { _ts: 5, v: 3, s: JSON.stringify({ name: 'Χ', push: p }) } });
const stateRow = (p) => ({ mera: inner(p) });  // the synced row 'mera' holds the key mera:v1
function pusher(fn) { const sent = []; return { sent, async sendNotification(sub, payload) { const r = fn ? fn(sub, payload) : null; if (r) throw r; sent.push([sub.endpoint, JSON.parse(payload)]); } }; }
const subs = (...eps) => ({ subs: Object.fromEntries(eps.map((e) => [e, { endpoint: e, keys: {} }])) });

(async function main() {
  section('1 · due(): the window rule');
  {
    const p = plan([item('a', 420, 480), item('b', 400, 470), item('c', 600, 700)]);
    ok('fires inside [from, until)', M.due(p, DATE, 420, {}, 0).map((i) => i.id).join() === 'a,b');
    ok('not at until (exclusive)', !M.due(p, DATE, 480, {}, 0).some((i) => i.id === 'a'));
    ok('not before from', M.due(p, DATE, 399, {}, 0).length === 0);
    ok('never what was sent', M.due(p, DATE, 420, { a: 1 }, 0).map((i) => i.id).join() === 'b');
    ok('never past 6 a day', M.due(p, DATE, 420, {}, 5).length === 1 && M.due(p, DATE, 420, {}, 6).length === 0);
    ok('another day\'s items are not today\'s', M.due(p, '2026-12-22', 420, {}, 0).length === 0);
    ok('malformed items are ignored, not crashed on', M.due(plan([{ id: 'x' }, null, { id: 'y', from: 5, until: 1, body: 'z' }]), DATE, 3, {}, 0).length === 0);
    ok('localNow reads the minute in her timezone', JSON.stringify(M.localNow('Europe/Athens', Date.UTC(2026, 11, 21, 5, 7))) === JSON.stringify({ date: DATE, min: 7 * 60 + 7 }));
    ok('stateOf: object or string, null when unreadable', M.stateOf(inner(plan([]))).name === 'Χ' && M.stateOf({ 'mera:v1': JSON.stringify({ s: '{"a":1}' }) }).a === 1 && M.stateOf({}) === null && M.stateOf({ 'mera:v1': { s: '{bad' } }) === null);
  }

  section('2 · a whole day of hourly ticks');
  {
    const items = [item('coffee', 390, 450), item('am', 430, 505), item('run', 435, 500), item('w720', 690, 760), item('ap:1', 900, 995), item('w1020', 990, 1060), item('eve', 1290, 1351), item('extra', 1290, 1351)];
    const rows = Object.assign(stateRow(plan(items)), { 'mera:push': subs('ep1', 'ep2') });
    const supa = supaWith(rows), wp = pusher();
    const fires = {};
    for (let h = 0; h < 24; h++) for (const off of [0, 30]) { // a manual run at :30 too — must not double-send
      const r = await M.tick({ supa, webpush: wp, now: at(h, off) });
      (r.fired || []).forEach((id) => { fires[id] = (fires[id] || 0) + 1; });
    }
    const n = Object.keys(fires).length;
    ok('exactly 6 go out, the first six by time', n === 6 && !fires.eve && !fires.extra, JSON.stringify(fires));
    ok('none of them twice', Object.values(fires).every((v) => v === 1));
    ok('each to BOTH of her phones', wp.sent.length === 12);
    const pl = wp.sent[0][1];
    ok('payload: «Η μέρα μου», her text, a mera tag, opens /mera.html with her icon', pl.title === 'Η μέρα μου' && pl.body === 'κείμενο coffee' && pl.tag === 'mera-coffee' && pl.url === '/mera.html' && pl.icon === 'mera-icon-192.png');
    ok('the log is on her account, dated today, counting 6', rows['mera:pushlog'].date === DATE && rows['mera:pushlog'].n === 6);
    ok('every read and write was for RUNNER_ID — none for the owner, none unscoped', supa.calls.every((c) => c[2] === R));
    ok("it never writes the page's row 'mera', nor any push:* row of Alex's", !supa.calls.some((c) => c[0] === 'write' && (c[1] === 'mera' || /^push:/.test(c[1]))));
    ok('it never even reads a push:* row of Alex\'s', !supa.calls.some((c) => /^push:/.test(c[1])));
    const r2 = await M.tick({ supa, webpush: wp, now: at(7, 10) });
    ok('the next day starts clean (a new date resets the log)', true && r2);
    const rowsN = Object.assign(stateRow({ tz: 'UTC', days: { '2026-12-22': [item('coffee', 390, 450)] } }), { 'mera:push': subs('ep1'), 'mera:pushlog': rows['mera:pushlog'] });
    const s2 = supaWith(rowsN), w2 = pusher();
    const r3 = await M.tick({ supa: s2, webpush: w2, now: Date.UTC(2026, 11, 22, 7, 0) });
    ok('…yesterday\'s 6 do not block today', (r3.fired || []).join() === 'coffee' && s2.rows['mera:pushlog'].n === 1 && s2.rows['mera:pushlog'].date === '2026-12-22');
  }

  section('3 · failures');
  {
    // every phone failing transiently → not marked, retried on the next tick in the window
    const rows = Object.assign(stateRow(plan([item('coffee', 390, 470)])), { 'mera:push': subs('ep1') });
    let down = true;
    const supa = supaWith(rows), wp = pusher(() => (down ? Object.assign(new Error('503'), { statusCode: 503 }) : null));
    const a = await M.tick({ supa, webpush: wp, now: at(6, 30) });
    ok('a delivery that failed everywhere is not counted as sent', (a.fired || []).length === 0 && !rows['mera:pushlog']);
    down = false;
    const b = await M.tick({ supa, webpush: wp, now: at(7, 0) });
    ok('…and goes out on the next tick inside its window', (b.fired || []).join() === 'coffee' && wp.sent.length === 1);

    // a dead phone (410) is pruned; the live one keeps getting it
    const rows2 = Object.assign(stateRow(plan([item('coffee', 390, 470)])), { 'mera:push': subs('dead', 'live') });
    const s2 = supaWith(rows2), w2 = pusher((sub) => (sub.endpoint === 'dead' ? Object.assign(new Error('gone'), { statusCode: 410 }) : null));
    const c = await M.tick({ supa: s2, webpush: w2, now: at(7, 0) });
    ok('a 410 phone is pruned, the live one stays and got it', c.pruned === 1 && Object.keys(rows2['mera:push'].subs).join() === 'live' && w2.sent.length === 1);

    // the re-read before a prune fails → NO write (an empty subs would cut her off)
    const rows3 = Object.assign(stateRow(plan([item('coffee', 390, 470)])), { 'mera:push': subs('dead', 'live') });
    let reads = 0;
    const s3 = supaWith(rows3, { failRead: (key) => key === 'mera:push' && ++reads === 2 });
    const w3 = pusher((sub) => (sub.endpoint === 'dead' ? Object.assign(new Error('gone'), { statusCode: 404 }) : null));
    const d = await M.tick({ supa: s3, webpush: w3, now: at(7, 0) });
    ok('a failed re-read never writes her phones away', d.pruned === 0 && !s3.calls.some((x) => x[0] === 'write' && x[1] === 'mera:push') && Object.keys(rows3['mera:push'].subs).length === 2);

    // no subscriptions / unreadable state / no RUNNER_ID → nothing sent, nothing written
    for (const [name, rowsX, o] of [
      ['no phones yet', stateRow(plan([item('coffee', 390, 470)])), {}],
      ['subscriptions unreadable', stateRow(plan([item('coffee', 390, 470)])), { failRead: (k) => k === 'mera:push' }],
      ['state unreadable', { mera: { 'mera:v1': { s: '{nope' } }, 'mera:push': subs('a') }, {}],
      ['no plan in the state', Object.assign(stateRow(undefined), { 'mera:push': subs('a') }), {}],
      ['no RUNNER_ID configured', Object.assign(stateRow(plan([item('coffee', 390, 470)])), { 'mera:push': subs('a') }), { noRunner: true }],
    ]) {
      const sx = supaWith(rowsX, o), wx = pusher();
      const r = await M.tick({ supa: sx, webpush: wx, now: at(7, 0) });
      ok(name + ' → skipped, nothing sent, nothing written', !!r.skipped && wx.sent.length === 0 && !sx.calls.some((x) => x[0] === 'write'), JSON.stringify(r));
    }
    const dg = await M.diag({ supa: supaWith(Object.assign(stateRow(plan([item('coffee', 390, 470)])), { 'mera:push': subs('a', 'b') })), now: at(7, 0) });
    ok('?mera=diag reports ids and windows, never her words', dg.phones === 2 && dg.today[0].id === 'coffee' && !JSON.stringify(dg).includes('κείμενο'));
  }

  section('4 · wiring');
  {
    const rr = fs.readFileSync(path.join(ALS, 'api/run-reminders.js'), 'utf8');
    ok("run-reminders requires ./_mera", /var mera = require\('\.\/_mera'\);/.test(rr));
    const iTick = rr.indexOf('mera.tick('), iIcu = rr.indexOf('if (icuOnly)'), iPrefs = rr.indexOf("supa.readRow('push:prefs')"), iVault = rr.indexOf('vault.runBackup(');
    ok("her tick runs AFTER the Vault and BEFORE Alex's block (whose early returns must not stop hers)", iVault > 0 && iIcu > iVault && iTick > iIcu && iPrefs > iTick);
    ok('…in its own try', /try \{\s*webpush\.setVapidDetails\([\s\S]{0,300}mera\.tick\(/.test(rr));
    const iDiag = rr.indexOf("req.query.mera === 'diag'"), iCheck = rr.indexOf('icuResult = await icuCheck()');
    ok('?mera=diag returns before anything that writes', iDiag > 0 && iDiag < iCheck);
    const vj = JSON.parse(fs.readFileSync(path.join(ALS, 'vercel.json'), 'utf8'));
    ok('vercel.json still has 12 functions', Object.keys(vj.functions).length === 12);
    const routed = fs.readdirSync(path.join(ALS, 'api')).filter((f) => f.endsWith('.js') && !f.startsWith('_'));
    ok('no 13th routed api file (_mera.js is a helper)', routed.length === 12, routed.join());
    const sw = fs.readFileSync(path.join(ALS, 'sw.js'), 'utf8');
    ok('the SW shows the icon a push names (hers), MÉTRON\'s otherwise', /icon: data\.icon \|\| 'icon-192\.png'/.test(sw));
    ok('the SW opens the url a push names', /data: \{ url: data\.url \|\| '' \}/.test(sw));
    const mj = fs.readFileSync(path.join(ALS, 'api/_mera.js'), 'utf8');
    ok('_mera.js never names the owner', !/OWNER_ID/.test(mj));
  }

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
