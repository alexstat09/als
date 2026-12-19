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

const PAGE = rd('mera.html');
const SYNC = rd('sync.js');
const scripts = [...PAGE.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter((m) => !/\bsrc=/.test(m[1] || ''));
const MAIN = scripts.map((m) => m[2]).sort((a, b) => b.length - a.length)[0];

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
ok('no direct cloud write at all (upsert/insert/update)', !/\.(upsert|insert|update)\(/.test(MAIN));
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
const UID = 'chrissie-uuid';
const TODAY = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();

function el() {
  const t = { classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, dataset: {}, style: {}, value: '', innerHTML: '', textContent: '', children: [], files: null, content: '' };
  return new Proxy(t, {
    get(o, p) {
      if (p in o) return o[p];
      if (typeof p === 'symbol') return undefined;
      if (p === 'querySelectorAll' || p === 'getElementsByTagName') return () => [];
      if (p === 'closest' || p === 'querySelector' || p === 'appendChild' || p === 'cloneNode') return () => el();
      if (p === 'getBoundingClientRect') return () => ({ top: 0, left: 0, width: 0, height: 0, right: 0, bottom: 0 });
      return () => {};
    },
    set(o, p, v) { o[p] = v; return true; },
  });
}

function makeEnv(rows, query) {
  const store = {};
  const localStorage = {
    get length() { return Object.keys(store).length; },
    key(i) { return Object.keys(store)[i]; },
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; },
  };
  const cloud = { rows: JSON.parse(JSON.stringify(rows || {})), upserts: [], reads: [] };
  function builder() {
    const f = {};
    const b = {
      select() { return b; },
      eq(c, v) { f[c] = v; return b; },
      limit() { return Promise.resolve({ data: [], error: null }); },
      maybeSingle() {
        cloud.reads.push(f.key);
        const r = cloud.rows[f.key];
        return Promise.resolve({ data: r ? { data: r, updated_at: '2026-12-19T08:00:00.000Z' } : null, error: null });
      },
      upsert(row) { cloud.upserts.push(JSON.parse(JSON.stringify(row))); cloud.rows[row.key] = JSON.parse(JSON.stringify(row.data)); return Promise.resolve({ error: null }); },
    };
    return b;
  }
  const supa = {
    from() { return builder(); },
    auth: { getSession() { return Promise.resolve({ data: { session: { user: { id: UID }, access_token: 'jwt' } } }); }, onAuthStateChange() {} },
    channel() { const c = { on() { return c; }, subscribe() { return c; } }; return c; },
  };
  const errors = [];
  const doc = el();
  Object.assign(doc, { documentElement: el(), body: el(), activeElement: null, hidden: false, addEventListener() {}, createElement: () => el(), querySelector: () => el(), getElementById: () => el(), fonts: { ready: Promise.resolve() } });
  const g = {
    localStorage, document: doc, navigator: { userAgent: 'node', platform: 'node', maxTouchPoints: 0, onLine: true },
    location: { search: query || '', hash: '', href: 'https://x/mera.html' + (query || ''), pathname: '/mera.html' },
    history: { replaceState() {} }, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    addEventListener() {}, removeEventListener() {}, scrollTo() {}, requestAnimationFrame: (f) => setTimeout(f, 0), cancelAnimationFrame() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval,
    console: { log() {}, warn() {}, error: (...a) => errors.push(a.join(' ')) },
    confirm: () => true, alert() {}, URL, URLSearchParams, Blob: function () {}, Intl, crypto: { randomUUID: () => Math.random().toString(36).slice(2) },
    JSON, Date, Object, Array, String, Number, Math, Promise, RegExp, isNaN, Set, Map, Symbol, Error, parseInt, parseFloat,
  };
  g.supabase = { createClient: () => supa };
  g.__alsAuthClient = supa;
  const ctx = vm.createContext(g);
  ctx.window = ctx; ctx.self = ctx;
  vm.runInContext(SYNC, ctx, { filename: 'sync.js' });
  return { ctx, store, cloud, errors, run() { vm.runInContext(MAIN, ctx, { filename: 'mera.html' }); }, ev: (s) => vm.runInContext(s, ctx) };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wrap = (s, ts) => ({ _ts: ts, v: 3, s: JSON.stringify(s) });
const realState = (extra) => Object.assign({ v: 3, name: 'Χρυσούλα', theme: 'pearl', waterGoal: 9, wake: 390, bed: 1350, coffeeAt: 400, setupDone: true, people: [{ id: 'p1', name: 'Νίκος', rel: '', bday: '12-05' }], races: [], history: {}, events: [], journal: {}, notes: { shop: [{ id: 'n1', t: 'Φακές', d: false }], home: [], ideas: [] } }, extra || {});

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
  }

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
