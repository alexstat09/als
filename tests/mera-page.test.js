/* mera.html — «Η μέρα μου», Chrissie's planner, inside MÉTRON (als-v825).
 *
 * What must never happen, and is checked here against the REAL page script and
 * the REAL sync.js (never copies — a copy agrees with every bug):
 *   A · a fresh phone overwriting the day she already has in the cloud
 *       (the nut:streak bug: a seed with a fresh _ts beats the real thing)
 *   B · the cycle or her weights leaving the phone (the screen promises they don't)
 *   C · this page writing the running rows (run.html is their only writer)
 *   D · the state growing a tombstone list (her day is rebuilt every morning)
 *   E · the watch overwriting a number she set herself
 * plus the static wiring: bare shell, keys known to the Vault, SW, manifest.
 * The page is driven in a vm with a stub DOM and a fake Supabase (σταθ. 8, 57).
 */
'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ALS = path.resolve(__dirname, '..');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  cond ? pass++ : fail++;
  console.log((cond ? '  ✓ ' : '  ✗ FAIL ') + name + (cond || extra === undefined ? '' : '\n      ' + extra));
}
function section(s) { console.log('\n' + s); }
const rd = (f) => fs.readFileSync(path.join(ALS, f), 'utf8');

const { PAGE, SYNC, MAIN, UID, TODAY, el, makeEnv, sleep, wrap, realState } = require('./mera-env');

/* ═══════════════════ 1 · static wiring ═══════════════════ */
section('1 · wiring');
const bareAt = PAGE.indexOf('window.ALS_BARE=true'), topAt = PAGE.indexOf('src="topbar.js"');
ok('ALS_BARE is set before topbar.js loads', bareAt > 0 && topAt > bareAt);
ok('the vendored client, then sync.js, load at the end (no CDN)', /src="vendor\/supabase\.min\.js"><\/script>\s*<script src="sync\.js" defer>/.test(PAGE));
const inits = [...MAIN.matchAll(/initCloudSync\(\{([^}]*)\}/g)].map((m) => m[1]);
ok('exactly two engines on the page', inits.length === 2, inits.length);
const mine = inits.find((s) => /appKey:'mera'/.test(s)) || '';
ok("the writable one is appKey 'mera' with ONE key, mera:v1", /syncedKeys:\['mera:v1'\]/.test(mine) && !/readOnly/.test(mine));
const runE = inits.find((s) => /appKey:'run'/.test(s)) || '';
ok('the running engine is readOnly:true, and says so first (smoke-test reads the first 300 chars)', /^\s*readOnly:true/.test(runE));
ok('no write to a run: key anywhere in the page', !/setItem\(\s*['"`]run:|removeItem\(\s*['"`]run:/.test(MAIN));
const ups = [...MAIN.matchAll(/\.(upsert|insert|update)\(/g)];
ok('ONE direct cloud write in the page, and it is her phone row mera:push (Φάση 3)', ups.length === 1 && /\.upsert\(\{user_id:me,key:'mera:push'/.test(MAIN), ups.length);
ok("…with on_conflict user_id,key (σταθ. 3)", /key:'mera:push'[^\n]*\{onConflict:'user_id,key'\}/.test(MAIN));
const ps = MAIN.slice(MAIN.indexOf('async function pushSave'), MAIN.indexOf('function pushSub'));
ok('pushSave reads BEFORE it writes, refuses on a failed read, and reads back before «έτοιμο»', ps.indexOf('await read()') < ps.indexOf('.upsert(') && /if\(!r\|\|r\.error\) throw/.test(ps) && ps.lastIndexOf('await read()') > ps.indexOf('.upsert(') && /subs\[sub\.endpoint\]\) throw/.test(ps));
ok('push.js loads (it is in SW CORE)', /<script src="push\.js"><\/script>/.test(PAGE));
ok('the private key is never a synced key', !/syncedKeys:[^\]]*mera:private/.test(MAIN) && /PRIV_KEY = DEMO \? 'mera:demo:private' : 'mera:private'/.test(MAIN));
ok('?reset never wipes the real app', /QS\.has\('reset'\)&&DEMO/.test(MAIN));
const bk = rd('backup.html');
ok("the Vault knows the 'mera' row (else unrestorable)", /'mera':\s*\{ keys:\['mera:v1'\], prefixes:\[\] \}/.test(bk));
const sw = rd('sw.js');
['mera.html', 'mera.webmanifest', 'mera-icon-192.png', 'mera-icon-512.png', 'mera-apple-touch.png'].forEach((f) => {
  ok('SW CORE precaches ' + f, sw.includes("'" + f + "'"));
  ok(f + ' exists', fs.existsSync(path.join(ALS, f)));
});
const man = JSON.parse(rd('mera.webmanifest'));
ok('manifest: «Η μέρα μου», start_url /mera.html, scope /', man.name === 'Η μέρα μου' && man.start_url === '/mera.html' && man.scope === '/');
function pngSize(f) { const b = fs.readFileSync(path.join(ALS, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }
ok('icons are the sizes they claim', String(pngSize('mera-icon-192.png')) === '192,192' && String(pngSize('mera-icon-512.png')) === '512,512' && String(pngSize('mera-apple-touch.png')) === '180,180');
const tb = rd('topbar.js');
const boot = tb.slice(tb.indexOf('function boot()'), tb.indexOf('function boot()') + 400);
ok('topbar bare mode stops boot BEFORE any chrome is injected', /if \(BARE\) return;[\s\S]*injectStyleAndHTML\(\)/.test(boot) && boot.indexOf('loadSyncStatus()') < boot.indexOf('if (BARE) return;'));
ok('topbar bare mode keeps the login gate (authGate is not gated)', !/function authGate\(\)\{\s*if \(BARE\)/.test(tb));
ok('mera.html is in NO_VT', /\|mera\)\\\.html\//.test(tb));

/* ═══════════════════ 2 · the page, driven ═══════════════════ */
(async function main() {
  section('2 · fresh phone, her day already in the cloud (A)');
  {
    const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) } });
    let threw = null; try { env.run(); } catch (e) { threw = e; }
    ok('the page script runs without throwing', !threw, threw && threw.stack);
    ok('a fresh phone starts FRESH (nothing of hers outranks the cloud)', env.ev('FRESH') === true);
    ok('the seed on disk carries _ts 0', JSON.parse(env.store['mera:v1'])._ts === 0);
    await sleep(2500);
    ok('her name came down from the cloud', env.ev('st.name') === 'Χρυσούλα', env.ev('st.name'));
    ok('her shopping note survived', env.ev("st.notes.shop.map(x=>x.t).join()") === 'Φακές');
    ok('the cloud copy was not replaced by a seed', JSON.parse(env.cloud.rows.mera['mera:v1'].s).name === 'Χρυσούλα');
    ok('the gate opened (FRESH is over)', env.ev('FRESH') === false);
    ok('setup did NOT open over a set-up app', env.ev('setupOn') === false);
    ok('console stayed clean', env.errors.length === 0, env.errors.join(' | '));
  }

  section('3 · fresh phone, genuinely new account');
  {
    const env = makeEnv({});
    env.run(); await sleep(1500);
    ok('no cloud row → the gate opens', env.ev('FRESH') === false);
    ok('…and the setup opens', env.ev('setupOn') === true);
  }

  section('4 · her actions win, a whole-state LWW, and no tombstones (D)');
  {
    const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) } });
    env.run(); await sleep(2500);
    const before = env.ev('TS');
    env.ev("st.notes.shop.push({id:'n2',t:'Ψωμί',d:false}); save();");
    ok('an action of hers moves _ts past the cloud', env.ev('TS') > before && env.ev('TS') > 5000);
    // she rebuilds her day, deletes a note: the kind of change that stamps tombstones on objects
    env.ev("st.notes.shop=st.notes.shop.filter(x=>x.id!=='n1'); st.day.tasks=st.day.tasks.slice(1); save();");
    await sleep(1200);
    const last = env.cloud.upserts.filter((u) => u.key === 'mera').pop();
    ok('the push reached the cloud, scoped to her account', last && last.user_id === UID);
    const pushed = last && JSON.parse(last.data['mera:v1'].s);
    ok('the cloud has her change (Ψωμί in, Φακές out)', pushed && pushed.notes.shop.map((x) => x.t).join() === 'Ψωμί');
    const tomb = env.store['__synctomb__mera'];
    ok('no tombstone list grows for her state', !tomb || tomb === '{}' || !JSON.parse(tomb)['mera:v1'], tomb);
    ok('no _deletes travel with the row', last && !last.data._deletes);
  }

  section('5 · cycle and weights never leave the phone (B)');
  {
    const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) } });
    env.run(); await sleep(2500);
    env.ev("st.cycle.on=true; st.cycle.start='2026-12-10'; st.weights.push({date:'" + TODAY + "',kg:61.2}); save();");
    await sleep(1200);
    const bodies = env.cloud.upserts.filter((u) => u.key === 'mera').map((u) => JSON.stringify(u.data));
    ok('pushes happened', bodies.length > 0);
    ok('no push ever carries the cycle', bodies.every((b) => !b.includes('2026-12-10') && !b.includes('cycle')));
    ok('no push ever carries a weight', bodies.every((b) => !b.includes('61.2') && !b.includes('weights')));
    const priv = JSON.parse(env.store['mera:private']);
    ok('they are on the phone, in mera:private', priv.cycle.start === '2026-12-10' && priv.weights[0].kg === 61.2);
    // and a reload puts them back together
    env.ev('load()');
    ok('a reload rejoins them with the state', env.ev('st.cycle.start') === '2026-12-10' && env.ev('st.weights.length') === 1);
  }

  section('6 · the watch: runs read, never written (C), sleep fills only an empty dial (E)');
  {
    const runRow = {
      'run:logs': [{ id: 'g1', date: TODAY, startTs: Date.now(), distanceKm: 10.2, timeSec: 3080, type: 'Tempo' }],
      'run:plan': [{ id: 'pl1', date: TODAY, type: 'Tempo', km: 10, struct: '' }],
    };
    const inbox = { items: [{ dateKey: TODAY, asleepMeasured: 7.4 }] };
    const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) }, run: runRow, 'sleep:inbox': inbox });
    env.run(); await sleep(3000);
    ok('the running row was read', env.cloud.reads.includes('run'));
    ok('…and NEVER written', !env.cloud.upserts.some((u) => u.key === 'run'));
    ok("her plan's run is today's task", env.ev("!!st.day.tasks.find(t=>t.link==='run')"));
    ok('the Garmin run ticked it', env.ev("st.day.tasks.find(t=>t.link==='run').done") === true && env.ev("st.day.tasks.find(t=>t.link==='run').garmin") === true);
    ok('with its distance and time', env.ev("st.day.tasks.find(t=>t.link==='run').gRun.km") === 10.2);
    ok('last night came from the watch (7.4 → 7.5 on the dial)', env.ev('st.day.sleep') === 7.5 && env.ev('st.day.sleepFrom') === 'garmin');
    // she un-ticks it: the watch must not tick it again
    env.ev("setDone(st.day.tasks.find(t=>t.link==='run'),false); save();");
    env.ev('autoTickRun()');
    ok('an un-tick of hers stays un-ticked', env.ev("st.day.tasks.find(t=>t.link==='run').done") === false);
    // she sets the sleep herself: the watch never overwrites it
    env.ev('st.day.sleep=6; st.day.sleepFrom=null; fillSleep();');
    ok('a sleep she set is never overwritten', env.ev('st.day.sleep') === 6);
    // a light day never drops the coach's session
    env.ev("setDone(st.day.tasks.find(t=>t.link==='run'),false); st.day.light=true;");
    ok('a light day keeps the planned run', env.ev("lightPlan().keep.has(st.day.tasks.find(t=>t.link==='run').id)"));
    ok("a run she says out loud on a Garmin day doesn't count twice", env.ev("st.myRuns.push({id:'m',date:'" + TODAY + "',distanceKm:10,timeSec:3000}); runLogs().filter(r=>r.date==='" + TODAY + "').length") === 1);
    ok('console stayed clean', env.errors.length === 0, env.errors.join(' | '));
  }

  section('7 · the sample never touches her data');
  {
    const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) } }, '?demo=1');
    env.run(); await sleep(800);
    ok('demo starts no engine and reads nothing', env.cloud.reads.length === 0 && env.cloud.upserts.length === 0);
    ok('demo writes only its own key', !env.store['mera:v1'] && !!env.store['mera:demo']);
    // a session that lands AFTER load (als:auth) must not start the cloud on the sample either
    env.ev("cloudBoot('late-user')"); await sleep(600);
    ok('a late sign-in never boots the cloud on the sample', env.ev('cloudOn') === false && env.cloud.reads.length === 0 && env.cloud.upserts.length === 0);
    ok('the als:auth listener stops on the sample', /addEventListener\('als:auth',e=>\{ if\(DEMO\) return;/.test(MAIN));
  }

  section('8 · the phone plan (Φάση 3): what the hourly server will send');
  {
    const M = require(path.join(ALS, 'api/_mera.js'));
    const runRow = { 'run:plan': [{ id: 'pl1', date: TODAY, type: 'Tempo', km: 10, struct: '' }] };
    const env = makeEnv({ mera: { 'mera:v1': wrap(realState({ rems: { water: true, am: true, run: true, pm: true, wind: true, close: true } }), 5000) }, run: runRow });
    env.run(); await sleep(3000);
    const plan = () => env.ev('JSON.parse(JSON.stringify(st.push))');
    let P = plan();
    ok('st.push exists with a timezone and 7 days from today', P && P.tz && Object.keys(P.days).length === 7 && Object.keys(P.days)[0] === TODAY);
    ok('an old state gets the new switches ON (coffee, appointments)', env.ev('st.rems.coffee===true&&st.rems.appt===true'));
    ok('firstDay is set (the ask waits for day 2)', env.ev('typeof st.firstDay') === 'string');
    const W = env.ev('st.wake'), B = env.ev('st.bed');
    let shape = true, once = true, hours = true, cap = true, msg = '';
    for (const [k, items] of Object.entries(P.days)) {
      if (items.length > 6) { cap = false; msg += k + ' has ' + items.length + '; '; }
      if (new Set(items.map((i) => i.id)).size !== items.length) shape = false;
      for (const it of items) if (!(it.until - it.from >= 60 && it.until <= B + 1 && it.body)) { shape = false; msg += k + ':' + it.id + ' ' + it.from + '-' + it.until + '; '; }
      // drive the real server rule over 24 ticks at :00 and :07 (QStash is never exactly on time)
      for (const off of [0, 7]) {
        const sent = {}; let n = 0; const fired = {};
        for (let h = 0; h < 24; h++) { const m = h * 60 + off; for (const it of M.due(P, k, m, sent, n)) { sent[it.id] = 1; n++; fired[it.id] = m; } }
        for (const it of items) {
          if (fired[it.id] == null) { once = false; msg += k + ':' + it.id + ' never fires (+' + off + '); '; }
          else if (!/^ap:/.test(it.id) && (fired[it.id] < W - 10 || fired[it.id] > B)) { hours = false; msg += it.id + '@' + fired[it.id] + '; '; }
        }
      }
    }
    ok('never more than 6 a day', cap, msg);
    ok('every item is well-formed: window ≥ 60′, ends by bedtime, has words', shape, msg);
    ok('every item fires on exactly one hourly tick (on time or 7′ late)', once, msg);
    ok('nothing fires before she wakes or after bed', hours, msg);
    const today = () => plan().days[TODAY];
    const run = env.ev("(st.day.tasks.find(t=>t.link==='run')||{}).time");
    const rIt = today().find((i) => i.id === 'run');
    ok("the coach's run gets its reminder", typeof run === 'number' && !!rIt);
    const rf = rIt && [0, 7].map((off) => { for (let h = 0; h < 24; h++) { const m = h * 60 + off; if (m >= rIt.from && m < rIt.until) return m; } return null; });
    ok('…which lands 10–75′ BEFORE the run, never after it starts', rf && rf.every((m) => m != null && run - m >= 10 && run - m <= 75), JSON.stringify({ run, rf }));
    const cof = today().find((i) => i.id === 'coffee'), cl = cof ? cof.body.split('\n') : [];
    ok('the coffee card goes out: her name, the quote, then one line per thing that matters', cl[0] === 'Καλημέρα, Χρυσούλα ☕' && cl.length >= 3 && env.ev('QUOTES.some(q=>q.t===' + JSON.stringify(cl[1] || '') + ')') && cl.slice(2).every((l) => /^(\d\d:\d\d|·) \S/.test(l)), cof && cof.body);
    ok('morning supplements are reminded while untaken', today().some((i) => i.id === 'am'));
    env.ev("for(const s of supps('am')) st.day.supps[s.id]=420; save();");
    ok('…and the reminder disappears the moment she ticks them', !today().some((i) => i.id === 'am'));
    env.ev('st.day.coffeeDone=true; save();');
    ok('coffee done → no coffee ping', !today().some((i) => i.id === 'coffee'));
    env.ev("st.events.push({id:'e1',title:'Οδοντίατρος',date:'" + TODAY + "',time:1020,dur:60,repeat:false}); save();");
    const ap = today().find((i) => i.id === 'ap:e1');
    ok('an appointment at 17:00 is reminded about an hour before', ap && ap.body.includes('Οδοντίατρος') && ap.body.includes('17:00') && M.due(plan(), TODAY, 960, {}, 0).some((i) => i.id === 'ap:e1') && !M.due(plan(), TODAY, 1020, {}, 0).some((i) => i.id === 'ap:e1'));
    env.ev("st.rems.water=false; st.rems.run=false; save();");
    ok('a switch she turns off silences it (water, run)', !today().some((i) => /^w\d/.test(i.id) || i.id === 'run'));
    env.ev("st.cycle.on=true; st.cycle.start='2026-12-10'; st.weights.push({date:'" + TODAY + "',kg:61.2}); save();");
    const txt = JSON.stringify(plan());
    ok('the plan never carries the cycle or a weight', !/κύκλ|cycle|61[.,]2|weights|περίοδ/i.test(txt));
    ok('console stayed clean', env.errors.length === 0, env.errors.join(' | '));
    const dm = makeEnv({}, '?demo=1'); dm.run(); await sleep(300);
    ok('the sample computes no push plan', dm.ev('st.push===undefined'));
  }

  section('9 · the daily loop (Φάση 4)');
  {
    const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) } });
    const L = {};
    env.ctx.document.addEventListener = (t, f) => { (L[t] = L[t] || []).push(f); };
    env.ctx.FormData = function (f) { return { get: (k) => (f._fd[k] == null ? null : f._fd[k]) }; };
    env.run(); await sleep(2500);
    const click = (ds, extra) => { const b = Object.assign({ dataset: ds, textContent: '', classList: { add() {}, remove() {} }, closest: () => null, setAttribute() {} }, extra || {}); for (const f of L.click || []) f({ target: { closest: () => b, id: '' } }); return b; };
    const send = (form, fd) => { const f = { dataset: { form }, _fd: fd, querySelector: () => null }; for (const fn of L.submit || []) fn({ target: { closest: () => f }, preventDefault() {} }); };
    const E = (x) => env.ev(x);
    ok('the page wired its click and submit listeners', (L.click || []).length >= 1 && (L.submit || []).length >= 1);

    // name days
    const eas = [2024, 2025, 2026, 2027, 2028].map((y) => E(`dkey(orthoEaster(${y}))`));
    ok('Orthodox Easter 2024–2028 = 05/05, 20/04, 12/04, 02/05, 16/04', eas.join() === '2024-05-05,2025-04-20,2026-04-12,2027-05-02,2028-04-16', eas.join());
    ok('Γιώργος: 23/04 in 2026, moves to Easter Monday (03/05) in 2027', E("namedayOf('Γιώργος',2026)") === '04-23' && E("namedayOf('Γιώργος',2027)") === '05-03' && E("namedayOf('Γιωργος',2027)") === '05-03');
    ok('Μάρκος moves to Easter Tuesday in 2027; Λάμπρος = Easter; Θωμάς = Easter +7', E("namedayOf('Μάρκος',2027)") === '05-04' && E("namedayOf('Λάμπρος',2026)") === '04-12' && E("namedayOf('Θωμάς',2026)") === '04-19');
    ok('isNd reads a date; the fixed ones still work (Νίκος 06/12)', E("isNd('Γιώργος',new Date(2027,4,3))") === true && E("isNd('Γιώργος',new Date(2027,3,23))") === false && E("namedayOf('Νίκος')") === '12-06');

    // quotes
    const Q = E('QUOTES.map(q=>q.t)');
    ok('100 quotes, all different, one line each, none about the cycle', Q.length === 100 && new Set(Q).size === 100 && Q.every((t) => t && !/\n/.test(t) && !/κύκλ|περίοδ/i.test(t)));
    ok('every quote has a theme the picker knows', E("QUOTES.every(q=>['joy','peace','strength'].includes(q.th))"));

    // glance + first screen
    const gl = E('glanceHtml()');
    ok('the glance strip opens water, pills, meals, mood', ['water', 'food', 'mood'].every((k) => gl.includes('data-jump="' + k + '"')) && (E('supps().length') === 0 || gl.includes('data-jump="supp"')));

    // leftovers
    E("st.day.tasks.push({id:'x1',title:'Τηλέφωνο θεία',cat:'family',time:null,dur:15,flex:true,prio:2,done:false},{id:'x2',title:'Ράψιμο',cat:'me',time:null,dur:15,flex:true,prio:2,done:false},{id:'x3',title:'Email',cat:'work',time:null,dur:15,flex:true,prio:2,done:false}); save();");
    const ll = E('leftList().map(t=>t.id)');
    ok('the close lists what is left — her own tasks, never routine (coffee, dinner, bed)', ['x1', 'x2', 'x3'].every((i) => ll.includes(i)) && !ll.some((i) => ['coffee', 'dinner', 'bed', 'wind', 'mg'].includes(i)), ll.join());
    click({ left: 'tmr:x1' }); click({ left: 'drop:x2' }); click({ left: 'done:x3' });
    ok('«Αύριο» carries it, «Άφησέ το» lets it go, «Έγινε» ticks it', E("st.day.tasks.find(t=>t.id==='x1').tomorrow===true && !st.day.tasks.some(t=>t.id==='x2') && st.day.tasks.find(t=>t.id==='x3').done===true && st.day.gone.includes('x2')"));
    E('undo()');
    ok('…and Undo brings the last one back', E("st.day.tasks.find(t=>t.id==='x3').done===false"));
    const hadShop = E("st.day.tasks.some(t=>t.id==='shop')");
    if (hadShop) { click({ left: 'drop:shop' }); E('reseedToday()'); }
    ok('a dropped routine task does not grow back on a reseed', !hadShop || E("!st.day.tasks.some(t=>t.id==='shop')"));

    // repeating appointments
    E('lastSnap=null'); const nEv = E('st.events.length');
    E("submit('Κομμώτρια κάθε μήνα στις 5 στις 11πμ')");
    const em = E('JSON.parse(JSON.stringify(st.events[st.events.length-1]||{}))');
    ok('«κάθε μήνα στις 5 στις 11πμ» = monthly on the 5th at 11:00, not 17:00', E('st.events.length') === nEv + 1 && em.rep === 'm' && em.dom === 5 && em.time === 660 && /Κομμώτρια/.test(em.title), JSON.stringify(em));
    E("submit('Λογαριασμός ρεύματος κάθε μήνα στις 20')");
    const e20 = E('JSON.parse(JSON.stringify(st.events[st.events.length-1]||{}))');
    ok('«κάθε μήνα στις 20» with no hour = the 20th at 09:00, never 20:00', e20.rep === 'm' && e20.dom === 20 && e20.time === 540, JSON.stringify(e20));
    const y = new Date().getFullYear(), m0 = new Date().getMonth();
    const k5 = (mm) => { const d = new Date(y, mm, 5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-05'; };
    ok('…it is on the 5th of next month and the month after, and not on the 6th', E(`evRaw('${k5(m0 + 1)}').some(e=>e.id==='${em.id}') && evRaw('${k5(m0 + 2)}').some(e=>e.id==='${em.id}') && !evRaw('${k5(m0 + 1).slice(0, 8)}06').some(e=>e.id==='${em.id}')`));
    E("submit('Καρδιολόγος κάθε χρόνο 3 Μαρτίου στις 10πμ')");
    const ey = E('JSON.parse(JSON.stringify(st.events[st.events.length-1]||{}))');
    ok('«κάθε χρόνο 3 Μαρτίου στις 10πμ» = yearly on 03-03 at 10:00', ey.rep === 'y' && ey.md === '03-03' && ey.time === 600 && /Καρδιολόγος/.test(ey.title), JSON.stringify(ey));
    E("st.events.push({id:'m31',title:'Ενοίκιο',cat:'me',rep:'m',dom:31,from:'2000-01-01',time:540,dur:60}); save();");
    ok('the 31st falls on the last day of a short month', E("evRaw('2027-02-28').some(e=>e.id==='m31') && !evRaw('2027-02-27').some(e=>e.id==='m31')"));
    const tm = E('dkey(addDays(now(),1))'), dom = +tm.slice(8);
    E(`st.events.push({id:'mt',title:'Φυσιοθεραπεία',cat:'me',rep:'m',dom:${dom},from:'${TODAY}',time:600,dur:60}); save();`);
    ok('the push plan reminds her of a monthly appointment too', E(`(st.push.days['${tm}']||[]).some(i=>i.id==='ap:mt')`));
    click({ evdel: 'mt' });
    ok('✕ deletes it, and Undo can bring it back', E("!st.events.some(e=>e.id==='mt')") && (E('undo()'), E("st.events.some(e=>e.id==='mt')")));

    // voice undo
    E('lastSnap=null'); const w0 = E('st.day.water');
    E("submit('ήπια 2 ποτήρια νερό')"); const w1 = E('st.day.water');
    E("submit('Αναίρεση.')");
    ok('saying «αναίρεση» takes back the last sentence', w1 === w0 + 2 && E('st.day.water') === w0, w0 + '→' + w1 + '→' + E('st.day.water'));
    E("submit('αναίρεση')");
    ok('…and with nothing to take back it says so, changes nothing', E('st.day.water') === w0);
    await E("submit('αναίρεση συνδρομής στο γυμναστήριο')");
    ok('«αναίρεση» inside a longer sentence is NOT an undo', E('st.day.water') === w0 && !!E('lastSnap||pendingAsk'));

    // Sunday
    click({ wq: 'sl:5' }); click({ wq: 'me:2' });
    const wk = E('dkey(mondayOf(now()))');
    ok('the five Sunday taps are kept per week', E(`st.weekly['${wk}'].sl===5 && st.weekly['${wk}'].me===2`));
    E(`st.weekly={}; st.weekly['${wk}']={en:3,str:2,sl:4,mo:4,me:2}; save();`);
    ok('one week → no insight yet, and it says how many it has', E('insights().lines===null') && /1 από 2/.test(E('insightsHtml()')));
    E(`st.weekly[dkey(addDays(fromKey('${wk}'),-7))]={en:2,str:5,sl:2,mo:2,me:0}; save();`);
    const ins = E('insights().lines.map(l=>l[0])');
    ok('two weeks → «time for you» and «stress vs sleep» lines, with the gap in words', ins.some((l) => /χρόνο για σένα/.test(l) && /πιο φωτεινή/.test(l)) && ins.some((l) => /άγχος/.test(l) && /χειρότερος/.test(l)), ins.join(' | '));
    E(`st.weekly['${wk}'].me=0; save();`);
    ok('no gap → no invented insight', !E('insights().lines').some((l) => /χρόνο για σένα/.test(l[0])));

    // goals
    const g0 = E('st.goals.length');
    send('goal:new', { word: 'Δύναμη', who: 'Είμαι δυνατή', w12: '30′ χωρίς στάση', ifw: 'Όταν είμαι κουρασμένη', thenw: 'τότε βγαίνω 20′' });
    const gN = E('JSON.parse(JSON.stringify(st.goals[st.goals.length-1]))');
    ok('a new goal is kept, with its «Όταν… τότε…» without the doubled words', E('st.goals.length') === g0 + 1 && gN.word === 'Δύναμη' && gN.ifw === 'είμαι κουρασμένη' && gN.thenw === 'βγαίνω 20′' && gN.w12 === '30′ χωρίς στάση', JSON.stringify(gN));
    send('goal:new', { word: 'Τέταρτος' }); send('goal:new', { word: 'Πέμπτος' });
    ok('never more than 3 goals', E('st.goals.length') === 3);
    send('goal:' + gN.id, { word: '' });
    ok('a goal without its word is not saved', E(`st.goals.find(g=>g.id==='${gN.id}').word`) === 'Δύναμη');
    send('goal:g1', { word: 'Ρυθμός', year: '4:50 στα 10χλμ' });
    ok('editing keeps the auto progress of the running goal', E("st.goals.find(g=>g.id==='g1').word==='Ρυθμός' && st.goals.find(g=>g.id==='g1').auto==='pace'"));
    const b1 = click({ gdel: gN.id });
    ok('delete asks once more before it deletes', E(`st.goals.some(g=>g.id==='${gN.id}')`) && b1.dataset.armed === '1');
    click({ gdel: gN.id, armed: '1' });
    ok('…and the second tap deletes it', !E(`st.goals.some(g=>g.id==='${gN.id}')`));

    // cards
    click({ card: 'hide:quote' }); click({ card: 'up:run' });
    const cb = E('colBHtml({mood:"M",run:"R",quote:"Q",widgets:"W",breath:"B",party:"P",streak:"S"})');
    ok('she can hide a card and move one up', !cb.includes('data-slot="quote"') && E('cardOrder()[0]') === 'run' && cb.indexOf('data-slot="run"') < cb.indexOf('data-slot="mood"'));
    click({ card: 'show:quote' });
    ok('…and bring it back', E("!cardHidden('quote')"));
    ok('an unknown card key in storage is ignored, a missing one comes back', (E("st.cards={order:['zzz','run'],hide:['zzz']}"), E('cardOrder().length') === 7 && E("cardOrder()[0]") === 'run'));

    // swipe
    E("st.day.tasks.push({id:'sw1',title:'Σκούπισμα',cat:'me',time:null,dur:15,flex:true,prio:2,done:false},{id:'sw2',title:'Βάψιμο',cat:'me',time:null,dur:15,flex:true,prio:2,done:false}); save();");
    const R = "({classList:{remove(){}},style:{},dataset:{}})";
    E(`swS={r:${R},id:'sw1',dx:100,on:true}; swEnd(); swS={r:${R},id:'sw2',dx:-100,on:true}; swEnd(); swS={r:${R},id:'x1',dx:40,on:true}; swEnd();`);
    ok('swipe right = done, swipe left = tomorrow, a short drag does nothing', E("st.day.tasks.find(t=>t.id==='sw1').done && st.day.tasks.find(t=>t.id==='sw2').tomorrow && st.seen.swipe===1"));

    // brain dump + first picks
    E('lastSnap=null'); const n0 = E('st.day.tasks.length');
    send('dump', { t: 'Να πάρω τηλέφωνο τον Κώστα\n\nΠλυντήριο ρούχων\nήπια 1 ποτήρι νερό' }); await sleep(50);
    ok('the dump puts every line somewhere, in one go', E('st.day.tasks.length') >= n0 + 2 && E("st.day.tasks.some(t=>/Κώστα/.test(t.title))"));
    E('undo()');
    ok('…and one Undo takes all of it back', E('st.day.tasks.length') === n0);
    const fp = E('JSON.parse(JSON.stringify(firstPicks()))');
    ok('«Τι κάνω πρώτα;» gives at most 3 open things, each with a reason', fp.length <= 3 && fp.every((p) => !p.t.done && !p.t.tomorrow && p.why));

    // medals
    E(`st.closeLog={'2026-01-01':1,'2026-01-02':1}; st.journal={'2026-01-02':{}, '2026-01-03':{}}; st.day.closed=false;`);
    ok('medals COUNT (closed evenings = log ∪ journal), they never reset', E('tierCounts().close') === 3 && /3 από 7/.test(E('tiersHtml()')));
    E('rollDay && 0');

    // cycle — private
    E(`st.cycle={on:true,start:'${TODAY}',len:28}; st.day.light=false; save();`);
    ok('cycle day 1 offers a lighter day', /Μέρα 1/.test(E('cycCard()')));
    click({ act: 'cycOff' });
    ok('«Όχι, είμαι καλά» hides it for today', E('cycCard()') === '' && E('st.cycle.offDay') === TODAY);
    await sleep(900);
    const pub = JSON.stringify(env.cloud.rows.mera || {});
    ok('…and that answer stays on the phone, never in the cloud row', !/offDay|cycle/.test(pub) && /offDay/.test(env.store['mera:private'] || ''));
    ok('Phase 4 kept the push contract: only mera:push is ever upserted by the page', env.cloud.upserts.every((u) => u.key === 'mera' || u.key === 'mera:push'));
    ok('console stayed clean through the whole daily loop', env.errors.length === 0, env.errors.join(' | '));

    const dm = makeEnv({}, '?demo=1'); dm.run(); await sleep(600);
    ok('the sample shows the Sunday insight (3 seeded weeks) and never reads the cloud', dm.ev('Object.keys(st.weekly).length') === 3 && dm.ev('insights().lines!==null') && dm.cloud.reads.length === 0 && dm.cloud.upserts.length === 0);
  }

  section('10 · it understands (Φάση 6): the page side, with a fake server');
  {
    const BRAIN = rd('mera-brain.js');
    const mk = (query) => {
      const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) } }, query);
      const L = {}; env.ctx.document.addEventListener = (t, f) => { (L[t] = L[t] || []).push(f); };
      env.ctx.FormData = function (f) { return { get: (k) => (f._fd[k] == null ? null : f._fd[k]) }; };
      env.ctx.AbortController = AbortController;
      vm.runInContext(BRAIN, env.ctx, { filename: 'mera-brain.js' });
      env.calls = []; env.reply = () => ({ ok: true, items: [] }); env.http = 200;
      env.ctx.fetch = async (url, o) => { const b = JSON.parse(o.body); env.calls.push({ url, headers: o.headers, body: b }); if (env.http === 'throw') throw new Error('net');
        return { ok: env.http === 200, status: env.http, json: async () => env.reply(b) }; };
      const SAY = { value: '', placeholder: '', readOnly: false, dataset: {}, style: {}, classList: { toggle() {}, add() {}, remove() {}, contains: () => false }, focus() {}, blur() {}, addEventListener() {} };
      const q0 = env.ctx.document.querySelector; env.ctx.document.querySelector = (sel) => (sel === '#say' ? SAY : q0(sel)); env.SAY = SAY;
      env.L = L; return env;
    };
    const env = mk(); env.run(); await sleep(2000);
    const E = (x) => env.ev(x);
    ok('the page has MeraBrain (the shared rules) loaded', E('typeof window.MeraBrain') === 'object');

    E('lastSnap=null'); await E("submit('ήπια 2 ποτήρια νερό')");
    ok('a sentence the rules understand never calls the server', env.calls.length === 0);

    env.reply = (b) => ({ ok: true, items: b.items.map(() => ({ acts: [{ t: 'todo', title: 'Πλύσιμο κουρτινών', time: null }] })) });
    const n0 = E('st.day.tasks.length'), w0 = E('st.day.water');
    await E("submit('ήπια ένα ποτήρι νερό και να πλύνω τις κουρτίνες')");
    const c = env.calls[0] || { body: { items: [] }, headers: {} };
    ok('only the part the rules missed is sent, with the whole sentence as context', env.calls.length === 1 && c.body.items.length === 1 && /κουρτ/.test(c.body.items[0].text) && !/νερ/.test(c.body.items[0].text) && /νερό/.test(c.body.items[0].sentence), JSON.stringify(c.body.items));
    ok('…to her own origin, with her session token, and today\'s date', c.url === '/api/nova-chat?mera=understand' && c.headers.Authorization === 'Bearer jwt' && c.body.today === TODAY && /^\d\d:\d\d$/.test(c.body.now));
    ok('both halves land: the water (rules) and the new task (model)', E('st.day.water') === w0 + 1 && E('st.day.tasks.length') === n0 + 1 && E("st.day.tasks.some(t=>t.title==='Πλύσιμο κουρτινών'&&t.time==null)"));
    E('undo()');
    ok('…and ONE Undo takes back the whole sentence', E('st.day.water') === w0 && E('st.day.tasks.length') === n0);

    env.calls.length = 0;
    const pr = await E("askBrain([{text:'πήρα δυο κιλά αυτές τις γιορτές',sentence:'πήρα δυο κιλά αυτές τις γιορτές'}])");
    ok('a weight sentence is never sent; she is asked, and told why', env.calls.length === 0 && pr.why === 'private' && pr.left.length === 1);
    const mixed = await E("askBrain([{text:'αύριο γιατρός',sentence:'ζυγίστηκα και αύριο γιατρός'}])");
    ok('…not even a harmless part of a sentence that mentions it', env.calls.length === 0 && mixed.why === 'private');

    env.ctx.navigator.onLine = false; E('pendingAsk=null');
    await E("submit('να πλύνω τις κουρτίνες')");
    ok('offline: no call, nothing lost — it waits in «πού να το βάλω;»', env.calls.length === 0 && E('pendingAsk&&pendingAsk.texts.length') === 1);
    ok('…and the reason is «offline»', (await E("askBrain([{text:'να πλυνω',sentence:'να πλυνω'}])")).why === 'offline');
    env.ctx.navigator.onLine = true;

    for (const [h, label] of [[500, 'a 500'], ['throw', 'a network error']]) {
      env.http = h; env.calls.length = 0; E('pendingAsk=null');
      const r = await E("askBrain([{text:'να πλυνω τις κουρτινες',sentence:'να πλυνω τις κουρτινες'}])");
      ok(label + ' → «fail», and the sentence is kept to ask about', env.calls.length === 1 && r.why === 'fail' && r.left.length === 1 && r.acts.length === 0);
    }
    env.http = 200; env.reply = () => ({ error: 'rate' });
    ok('a server that says error → «fail», never a silent nothing', (await E("askBrain([{text:'x y',sentence:'x y'}])")).why === 'fail');

    env.reply = () => ({ ok: true, items: [{ acts: [{ t: 'weight', kg: 61 }, { t: 'cycle' }, { t: 'event', title: 'Γιατρός', date: E('dkey(addDays(now(),1))'), time: '18:00' }] }] });
    const ev0 = E('st.events.length'), wt0 = E('JSON.stringify(st.weights)');
    await E("submit('ο Νίκος με πήρε τηλέφωνο για εκείνο το θέμα')");
    ok('whatever the server says, the page itself drops weight/cycle and keeps the appointment', E('st.events.length') === ev0 + 1 && E('JSON.stringify(st.weights)') === wt0 && E('st.events[st.events.length-1].time') === 1080);

    env.reply = () => ({ ok: true, items: [{ acts: [{ t: 'done', what: 'λαϊκή' }] }] });
    E("st.day.tasks.find(t=>t.id==='shop').done=false");
    await E("submit('ξεμπέρδεψα με αυτό που λέγαμε στην αγορά')");
    ok('«done» by name ticks HER task, found on the phone (the model never sees her list)', E("st.day.tasks.find(t=>t.id==='shop').done") === true && !JSON.stringify(env.calls[env.calls.length - 1].body).includes('Λαϊκή'));
    env.reply = () => ({ ok: true, items: [{ acts: [{ t: 'move', what: 'κάτι που δεν υπάρχει', time: '20:00' }] }] });
    E('pendingAsk=null'); await E("submit('πάνε το άλλο για αργότερα')");
    ok('a task the model names but she does not have → asked, not invented', E('pendingAsk&&pendingAsk.texts.length') === 1);

    env.calls.length = 0;
    env.reply = (b) => ({ ok: true, items: b.items.map((it, i) => ({ acts: i < 2 ? [{ t: 'note', list: 'shop', items: ['Είδος ' + i] }] : [] })) });
    const nt = E('st.day.tasks.length'), ns = E('st.notes.shop.length');
    E('lastSnap=null');
    for (const f of env.L.submit) f({ target: { closest: () => ({ dataset: { form: 'dump' }, _fd: { t: 'λείπουν αυγά\nκάτι για το σπίτι\nτο άλλο εκείνο\nήπια 1 ποτήρι νερό' }, querySelector: () => null }) }, preventDefault() {} });
    await sleep(80);
    ok('the dump asks about all its unknown lines in ONE call', env.calls.length === 1 && env.calls[0].body.items.length === 3, env.calls.map((x) => x.body.items.length).join());
    ok('…what the model understood goes in its place, the rest still becomes a task', E('st.notes.shop.length') === ns + 2 && E('st.day.tasks.length') === nt + 1);
    E('undo()');
    ok('…and one Undo takes all of it back', E('st.notes.shop.length') === ns && E('st.day.tasks.length') === nt);

    let release; env.ctx.fetch = (u, o) => { env.calls.push(1); return new Promise((r) => { release = () => r({ ok: true, status: 200, json: async () => ({ ok: true, items: [{ acts: [] }] }) }); }); };
    env.calls.length = 0;
    env.SAY.value = 'αυτό με τον λογιστή το κανονίσαμε';
    const p1 = E("submit($('#say').value)"); await sleep(30);
    ok('while it thinks, the field shows «Το σκέφτομαι…» — her words cleared, not hiding it — and is read-only', env.SAY.value === '' && env.SAY.placeholder === E('S.p6.thinking') && env.SAY.readOnly === true);
    ok('while it thinks, she sees it thinking and a second sentence is not sent twice', E('brainBusy') === true && (await E("submit('μπλα μπλα ξέρεις εσύ')"), env.calls.length === 1));
    release(); await p1;
    ok('…and it is free again afterwards, the field writable with its usual hint', E('brainBusy') === false && env.SAY.readOnly === false && env.SAY.placeholder === E('S.placeholder'));

    const dm = mk('?demo=1'); dm.reply = () => ({ ok: true, items: [{ acts: [{ t: 'calm' }] }] }); dm.run(); await sleep(600);
    await dm.ev("submit('μου την έδωσε η προϊσταμένη')");
    ok('the sample can try the brain (it is not her data) — and still never reads or writes the cloud', dm.calls.length === 1 && dm.cloud.reads.length === 0 && dm.cloud.upserts.length === 0 && dm.ev('st.day.calm') === true);

    const P = (x) => JSON.stringify(E('parse(' + JSON.stringify(x) + ')'));
    ok('rules: «κοιμήθηκα από τις 12 μέχρι τις 7» = 7 hours, not 12', /"hours":7\}/.test(P('κοιμήθηκα από τις 12 μέχρι τις 7')) && /"hours":7.5/.test(P('κοιμήθηκα από τις 11 έως τις 6 και μισή')));
    ok('rules: «μετάφερε τον ύπνο στις 11» moves bedtime to 23:00 — not 11 hours of sleep', /"t":"move","id":"bed".*"time":1380/.test(P('μετάφερε τον ύπνο στις 11')));
    ok('rules: «το μαγείρεμα πάνε το στις 8» = 20:00; «στις 10 το πρωί» stays morning', /"time":1200/.test(P('το μαγείρεμα πάνε το στις 8')) && /"time":600/.test(P('μετάφερε το μαγείρεμα στις 10 το πρωί')));
    ok('rules: «7 και μισή» = 19:30, «9 παρά τέταρτο» = 08:45, «6 και τέταρτο» stays one clause', /"time":1170/.test(P('βάλε το μαγείρεμα για τις 7 και μισή')) && /"time":525/.test(P('γιατρός αύριο στις 9 παρά τέταρτο')) && !/unknown/.test(P('πιλάτες στις 6 και τέταρτο')));
    ok('rules: «στις 9 Σεπτεμβρίου» is a date — never a to-do at 09:00 today', /^\[\{"t":"unknown"/.test(P('η επέτειός μας είναι στις 9 Σεπτεμβρίου')) && /^\[\{"t":"unknown"/.test(P('η μαμά μου γιορτάζει στις 15 Αυγούστου')));
    ok('console stayed clean', env.errors.length === 0 && dm.errors.length === 0, env.errors.concat(dm.errors).join(' | '));
  }

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
